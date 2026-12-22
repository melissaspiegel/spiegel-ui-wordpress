#!/usr/bin/env python3
"""Build MDUI documentation pages and optionally import them with WP-CLI."""
import argparse
import html
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
from urllib.parse import urljoin, urlparse
from urllib.request import Request, urlopen

BASE = "https://www.mdui.org"
DEFAULT_URL = BASE + "/en/docs/2/llms-full.txt"
MARKER = "<!-- spiegel-mdui-docs:v1 -->"
SLUG_OVERRIDES = {"icon-button": "button-icon", "floating-action-button": "fab"}
FENCE = re.compile(r"^ {0,3}(`{3,}|~{3,})(.*)$")
TITLE = re.compile(r"^# (.+?) Component\s*$")
SAFE_TAGS = set("p h2 h3 h4 h5 h6 a code pre span div strong em b i s del ul ol li blockquote table thead tbody tfoot tr th td br hr img dl dt dd sup sub kbd samp caption figure figcaption".split())
DEMO_TAGS = set("mdui-avatar mdui-badge mdui-button mdui-button-icon mdui-card mdui-checkbox mdui-chip mdui-circular-progress mdui-divider mdui-icon mdui-linear-progress mdui-list mdui-list-item mdui-list-subheader mdui-radio mdui-radio-group mdui-slider mdui-range-slider mdui-switch mdui-text-field mdui-segmented-button mdui-segmented-button-group img span div p".split())
DEMO_ATTRS = set("src alt icon name label fit variant disabled checked selected value min max step max-length maxlength placeholder type slot size color indeterminate loading clickable selectable elevated outlined full-width readonly required multiple clearable end-icon selected-icon aria-label title".split())
VOID = {"br", "hr", "img"}

def safe_url(value):
    value = urljoin(BASE + "/", value)
    url = urlparse(value)
    return value if url.scheme in ("http", "https") and url.netloc else None

class SafeHTML(HTMLParser):
    """Allow ordinary documentation HTML, not scripts, styles or event handlers."""
    def __init__(self, demo=False):
        super().__init__(convert_charrefs=False)
        self.demo = demo
        self.parts = []
        self.blocked = []
        self.valid = True
        self.has_component = False

    def handle_starttag(self, tag, attrs):
        allowed = DEMO_TAGS if self.demo else SAFE_TAGS
        if self.blocked:
            if tag in {"script", "style", "iframe", "object", "svg", "template"}:
                self.blocked.append(tag)
            return
        if tag not in allowed:
            self.valid = False
            if tag in {"script", "style", "iframe", "object", "svg", "template"}:
                self.blocked.append(tag)
            return
        if tag.startswith("mdui-"):
            self.has_component = True
        attributes = []
        for name, value in attrs:
            if self.demo:
                permitted = name in DEMO_ATTRS
            else:
                permitted = name in {"id", "class", "title", "alt", "href", "src", "scope", "colspan", "rowspan", "start"}
            if not permitted:
                if self.demo: self.valid = False
                continue
            if name in {"href", "src"}:
                if name == "href" and value and value.startswith("#"):
                    pass
                else:
                    value = safe_url(value or "")
                    if not value:
                        if self.demo: self.valid = False
                        continue
            if value is None:
                attributes.append(f" {name}")
            else:
                attributes.append(f' {name}="{html.escape(value, quote=True)}"')
        if tag == "th" and not any(k == "scope" for k, _ in attrs):
            attributes.append(' scope="col"')
        self.parts.append("<" + tag + "".join(attributes) + ">")

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID:
            self.handle_endtag(tag)

    def handle_endtag(self, tag):
        if self.blocked:
            if tag == self.blocked[-1]: self.blocked.pop()
            return
        if tag in (DEMO_TAGS if self.demo else SAFE_TAGS) and tag not in VOID:
            self.parts.append(f"</{tag}>")

    def handle_data(self, data):
        if not self.blocked:
            self.parts.append(html.escape(data, quote=False))

    def handle_entityref(self, name):
        if not self.blocked: self.parts.append(f"&{name};")

    def handle_charref(self, name):
        if not self.blocked: self.parts.append(f"&#{name};")

    def result(self):
        return "".join(self.parts)

def sanitize(content, demo=False):
    parser = SafeHTML(demo)
    parser.feed(content)
    parser.close()
    if demo and (not parser.valid or not parser.has_component or parser.blocked):
        return ""
    return parser.result()

def download(url):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.hostname not in {"www.mdui.org", "mdui.org"}:
        raise ValueError("Use an HTTPS Markdown URL on mdui.org.")
    request = Request(url, headers={"User-Agent": "SpiegelMDUIDocs/1.0"})
    with urlopen(request, timeout=45) as response:
        if urlparse(response.url).hostname not in {"www.mdui.org", "mdui.org"}:
            raise ValueError("Unexpected redirect outside mdui.org.")
        payload = response.read(8_000_001)
    if len(payload) > 8_000_000:
        raise ValueError("Documentation exceeds 8 MB.")
    return payload.decode("utf-8-sig")

def split_components(source):
    # The pasted export is occasionally surrounded by a four-backtick fence.
    lines = source.strip().splitlines()
    if lines and lines[0].strip() in {"````", "````markdown", "````md"} and lines[-1].strip() == "````":
        lines = lines[1:-1]
    sections = []
    current = None
    body = []
    fence = None
    for line in lines:
        m = FENCE.match(line)
        if m:
            token, info = m.groups()
            if fence is None:
                fence = token
            elif token[0] == fence[0] and len(token) >= len(fence) and not info.strip():
                fence = None
            if current: body.append(line)
            continue
        if fence is None and line.startswith("# "):
            if current: sections.append((current, "\n".join(body).strip()))
            match = TITLE.fullmatch(line)
            current = match.group(1) if match else None
            body = []
        elif current:
            body.append(line)
    if current: sections.append((current, "\n".join(body).strip()))
    if not sections:
        raise ValueError("No '# … Component' sections found. Use the full Markdown export, not HTML.")
    result = {}
    for title, body in sections:
        slug = re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")
        slug = SLUG_OVERRIDES.get(slug, slug)
        if not slug or slug in result:
            raise ValueError(f"Duplicate or invalid component slug: {slug}")
        result[slug] = (title + " Component", body)
    return result

def render_markdown(markdown):
    # Pandoc recognizes MDUI's {#anchor} syntax and preserves raw API tables.
    result = subprocess.run(["pandoc", "--from=markdown+raw_html+fenced_code_attributes",
                             "--to=html5", "--no-highlight", "--wrap=none"],
                            input=markdown, text=True, capture_output=True, check=True)
    return sanitize(result.stdout)

def render_page(slug, title, body, previews=True):
    # Fenced HTML is shown as escaped code, and only allowlisted snippets get
    # a separate live preview. Source scripts and styles never execute.
    pieces = []
    prose = []
    def flush():
        if prose:
            pieces.append(render_markdown("\n".join(prose)))
            prose.clear()
    lines = body.splitlines()
    i = 0
    while i < len(lines):
        match = FENCE.match(lines[i])
        if match:
            fence, info = match.groups()
            j = i + 1
            while j < len(lines):
                close = FENCE.match(lines[j])
                if close and close[1][0] == fence[0] and len(close[1]) >= len(fence) and not close[2].strip():
                    break
                j += 1
            if j == len(lines):
                raise ValueError(f"Unclosed code fence in {title}")
            flush()
            lang = info.strip().split()[0] if info.strip() else "text"
            lang = re.sub(r"[^a-zA-Z0-9_-]", "", lang) or "text"
            code = "\n".join(lines[i+1:j])
            if previews and lang == "html":
                preview = sanitize(code, demo=True)
                if preview:
                    pieces.append('<div class="spiegel-docs-preview" aria-label="Live example">' + preview + "</div>")
            pieces.append(f'<pre class="spiegel-docs-code"><code class="language-{lang}">{html.escape(code)}</code></pre>')
            i = j + 1
            continue
        # Raw script/style blocks used by the original docs are preserved as code.
        raw = re.match(r"^\s*<(script|style)\b", lines[i], re.I)
        if raw:
            flush()
            tag = raw.group(1).lower()
            j = i
            while j < len(lines) and not re.search(rf"</{tag}\s*>", lines[j], re.I):
                j += 1
            if j == len(lines):
                raise ValueError(f"Unclosed {tag} block in {title}")
            code = "\n".join(lines[i:j+1])
            pieces.append(f'<pre class="spiegel-docs-code"><code class="language-html">{html.escape(code)}</code></pre>')
            i = j + 1
            continue
        prose.append(lines[i])
        i += 1
    flush()
    source = f"{BASE}/en/docs/2/components/{slug}"
    return (
        '<!-- wp:html -->\n' + MARKER + '\n'
        '<article class="spiegel-component-docs">\n' + "\n".join(pieces) +
        f'\n<p class="spiegel-docs-source">Source: <a href="{source}">MDUI documentation — {html.escape(title)}</a></p>'
        '\n</article>\n<!-- /wp:html -->\n'
    )

def run_wp(args, *command):
    return subprocess.run([args.wp_cli, f"--path={args.wp_path}",
                           *([f"--user={args.wp_user}"] if args.wp_user else []), *command],
                          text=True, capture_output=True, check=True).stdout.strip()

def import_pages(args, pages):
    if not args.wp_path or args.parent_id is None:
        raise ValueError("--apply requires --wp-path and --parent-id.")
    if not shutil.which(args.wp_cli):
        raise ValueError("WP-CLI not found. Run this from your Local Site Shell.")
    if run_wp(args, "eval", 'echo current_user_can("unfiltered_html") ? "yes" : "no";') != "yes":
        raise ValueError("Use --wp-user with an administrator allowed to save unfiltered HTML.")
    if run_wp(args, "post", "get", str(args.parent_id), "--field=post_type") != "page":
        raise ValueError("Parent ID is not a WordPress page.")
    existing = json.loads(run_wp(args, "post", "list", "--post_type=page", "--post_status=any",
                                 f"--post_parent={args.parent_id}", "--posts_per_page=-1",
                                 "--fields=ID,post_name", "--format=json"))
    by_slug = {p["post_name"]: str(p["ID"]) for p in existing}
    # Preflight all pages before changing anything; never overwrite hand-authored pages.
    actions = []
    for slug, title, path in pages:
        if slug not in by_slug:
            actions.append(("create", None, slug, title, path))
        elif not args.update:
            print(f"SKIP {slug}: already exists (ID {by_slug[slug]})")
        else:
            post_id = by_slug[slug]
            old = run_wp(args, "post", "get", post_id, "--field=post_content")
            if MARKER not in old:
                raise ValueError(f"Refusing to overwrite unmanaged page {slug} (ID {post_id}).")
            backup = args.output / "backups" / f"{post_id}-{slug}.html"
            backup.parent.mkdir(exist_ok=True)
            if backup.exists():
                from datetime import datetime, timezone
                backup = backup.with_stem(backup.stem + "-" + datetime.now(timezone.utc).strftime("%Y%m%d%H%M%S%f"))
            backup.write_text(old, encoding="utf-8")
            actions.append(("update", post_id, slug, title, path))
    for action, post_id, slug, title, path in actions:
        if action == "create":
            id_created = run_wp(args, "post", "create", str(path.resolve()), "--post_type=page",
                                f"--post_parent={args.parent_id}", f"--post_name={slug}",
                                f"--post_title={title}", f"--post_status={args.status}", "--porcelain")
            print(f"CREATED {slug}: ID {id_created}")
        else:
            run_wp(args, "post", "update", post_id, str(path.resolve()), f"--post_title={title}")
            print(f"UPDATED {slug}: ID {post_id}")

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    sources = parser.add_mutually_exclusive_group()
    sources.add_argument("--file", type=Path, help="Use a pasted Markdown export offline.")
    sources.add_argument("--url", default=DEFAULT_URL, help="MDUI full Markdown URL (default).")
    parser.add_argument("--output", type=Path, default=Path("generated/mdui-docs"))
    parser.add_argument("--only", nargs="+", help="Only generate these component slugs.")
    parser.add_argument("--no-previews", action="store_true", help="Generate code without live MDUI previews.")
    parser.add_argument("--apply", action="store_true", help="Actually create WordPress pages.")
    parser.add_argument("--update", action="store_true", help="Update only previously generated pages; backs up content first.")
    parser.add_argument("--wp-path", type=Path, help="WordPress site root (app/public).")
    parser.add_argument("--wp-cli", default="wp")
    parser.add_argument("--wp-user", help="WordPress administrator login or ID with unfiltered_html capability.")
    parser.add_argument("--parent-id", type=int, help="Existing parent WordPress page ID.")
    parser.add_argument("--status", choices=["draft", "publish"], default="draft")
    args = parser.parse_args()
    try:
        if args.update and not args.apply:
            raise ValueError("--update requires --apply.")
        if not shutil.which("pandoc"):
            raise ValueError("Pandoc is required: brew install pandoc")
        source = args.file.read_text(encoding="utf-8-sig") if args.file else download(args.url)
        components = split_components(source)
        if args.only:
            unknown = set(args.only) - components.keys()
            if unknown: raise ValueError("Unknown component(s): " + ", ".join(sorted(unknown)))
            components = {key: components[key] for key in args.only}
        args.output.mkdir(parents=True, exist_ok=True)
        pages = []
        for slug, (title, body) in components.items():
            path = args.output / f"{slug}.html"
            path.write_text(render_page(slug, title, body, not args.no_previews), encoding="utf-8")
            pages.append((slug, title, path))
        manifest = [{"slug": slug, "title": title, "file": path.name} for slug, title, path in pages]
        (args.output / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
        print(f"Generated {len(pages)} component pages in {args.output}")
        if args.apply: import_pages(args, pages)
        else: print("Preview only. No WordPress changes made. Add --apply to import drafts.")
    except subprocess.CalledProcessError as error:
        sys.exit(f"Command failed: {error.stderr.strip() or error}")
    except (OSError, ValueError) as error:
        sys.exit(f"Error: {error}")

if __name__ == "__main__":
    main()
