#!/usr/bin/env python3
"""Generate original Spiegel block-theme templates. Python 3.9+; no dependencies.

Dry run by default. --apply updates only unmodified generated files.
--force permits replacing edited or previously unmanaged generated assets.
Run from anywhere after placing this file in <theme>/scripts/.
"""
import argparse
import datetime
import html
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

def encode(value):
    # Match the escaping used in WordPress block comment attributes.
    result = json.dumps(value, ensure_ascii=False, separators=(",", ":"))
    for old, new in [("--", r"\u002d\u002d"), ("<", r"\u003c"),
                     (">", r"\u003e"), ("&", r"\u0026"),
                     (r'\"', r"\u0022")]:
        result = result.replace(old, new)
    return result

def block(name, attrs=None, body=None):
    start = "<!-- wp:" + name + (" " + encode(attrs) if attrs else "")
    if body is None:
        return start + " /-->\n"
    return start + " -->\n" + body + "\n<!-- /wp:" + name + " -->\n"

def esc(value):
    return html.escape(str(value), quote=True)

def heading(text, level=2):
    return block("heading", {"level": level} if level != 2 else {},
                 f'<h{level} class="wp-block-heading">{esc(text)}</h{level}>')

def paragraph(text):
    return block("paragraph", {}, "<p>" + esc(text) + "</p>")

def group(content, classes="", tag="div", anchor=""):
    attrs = {}
    if classes:
        attrs["className"] = classes
    if tag != "div":
        attrs["tagName"] = tag
    if anchor:
        attrs["anchor"] = anchor
    return block("group", attrs,
                 f'<{tag}' + (f' id="{esc(anchor)}"' if anchor else "") +
                 ' class="wp-block-group' + (" " + esc(classes) if classes else "") +
                 '">' + content + f'</{tag}>')

class Theme:
    def __init__(self, root, base):
        self.root = root
        self.base = base.rstrip("/") + "/"
        self.registry = {}
        self.demos = set()
        for path in sorted((root / "blocks").glob("*/block.json")):
            if not (path.parent / ".ready").exists():
                continue
            data = json.loads(path.read_text(encoding="utf-8"))
            if data.get("name", "").startswith("spiegel/mdui-"):
                self.registry[data["name"].split("/")[-1]] = data
        if not self.registry:
            raise SystemExit("No ready Spiegel MDUI blocks found. Run your block generator first.")
        if "mdui-button" not in self.registry:
            raise SystemExit("The generated MDUI Button block is required.")

    def component(self, slug, text=None, **props):
        key = "mdui-" + slug
        if key not in self.registry:
            return ""
        meta = self.registry[key]
        schema = meta.get("attributes", {})
        attrs = {}
        rendered = {}
        # The existing Python block generator uses string mdui_* attributes.
        # Preserve its schema defaults when writing static saved markup.
        for name, spec in schema.items():
            if name.startswith("mdui_") and spec.get("default") not in (None, "", False):
                rendered[name[5:].replace("_", "-")] = spec["default"]
        for name, value in props.items():
            attr = "mdui_" + name.replace("-", "_")
            if attr not in schema:
                continue
            spec = schema[attr]
            if spec.get("type") == "string":
                value = str(value).lower() if isinstance(value, bool) else str(value)
            attrs[attr] = value
            attr_name = name.replace("_", "-")
            if value not in ("", None, False):
                rendered[attr_name] = value
            else:
                rendered.pop(attr_name, None)
        content = ""
        if "label" in schema:
            content = schema["label"].get("default", "") if text is None else text
            if text is not None:
                attrs["label"] = text
        markup = "".join(f' {name}="{esc(value)}"' for name, value in rendered.items())
        name = meta["name"]
        css_class = "wp-block-" + name.replace("/", "-")
        self.demos.add(key)
        return block(name, attrs,
                     f'<div class="{css_class}"><{key}{markup}>{esc(content)}</{key}></div>')

    def button(self, label, href="", variant="filled", **props):
        return self.component("button", label, variant=variant, href=href, **props)

    def part(self, slug, tag):
        return block("template-part", {"slug": slug, "tagName": tag})

    def frame(self, content, shell=False):
        if shell:
            main = block("spiegel/shell", {},
                         '<div class="wp-block-spiegel-shell"><spiegel-shell>' +
                         content + '</spiegel-shell></div>')
        else:
            main = group(content, "container spiegel-page", "main")
        return (self.part("header", "header") + main + self.part("footer", "footer"))

    def section(self, anchor, title, content):
        return group(heading(title) + content, "spiegel-section", "section", anchor)

    def homepage(self):
        hero = group(
            heading("Spiegel UI", 1) +
            paragraph("Build accessible interfaces with Lit, Material Design and WordPress.") +
            group(self.button("Explore the UI gallery", self.base + "ui-gallery/"),
                  "spiegel-action-row"), "spiegel-hero", "section")
        features = [
            ("Components", "Reusable Material Design web components."),
            ("Accessibility", "Keyboard interaction, semantic content and accessible design."),
            ("Layouts", "Responsive containers, grids and spacing utilities."),
        ]
        cards = []
        for title, description in features:
            # Card is a generated leaf block, so keep headings outside it.
            cards.append(group(heading(title, 3) +
                               self.component("card", description, variant="outlined"),
                               "spiegel-feature-card"))
        return self.frame(hero + group("".join(cards), "spiegel-grid"))

    def gallery(self):
        button_variants = "".join(self.button(v.title(), variant=v)
                                  for v in ("elevated", "filled", "tonal", "outlined", "text"))
        demo_specs = [
            ("card", "Outlined card", {"variant": "outlined"}),
            ("avatar", "MS", {}),
            ("badge", "3", {}),
            ("chip", "Design system", {}),
            ("divider", None, {}),
            ("text-field", None, {"label": "Email address", "type": "email"}),
            ("checkbox", "Enable notifications", {}),
            ("switch", "Notifications", {}),
            ("slider", None, {"min": "0", "max": "100", "value": "35", "aria_label": "Example slider"}),
            ("linear-progress", None, {"value": "0.65"}),
            ("circular-progress", None, {"value": "0.65"}),
            ("button-icon", None, {"icon": "favorite", "aria_label": "Favorite"}),
            ("fab", "Add", {"icon": "add", "aria_label": "Add"}),
        ]
        examples = []
        for slug, label, props in demo_specs:
            if "mdui-" + slug in self.registry:
                examples.append(group(heading(slug.replace("-", " ").title(), 3) +
                                      self.component(slug, label, **props), "spiegel-demo"))
        colors = "".join(group(paragraph(label), "spiegel-swatch spiegel-swatch-" + slug)
                         for slug, label in [("primary", "Primary"), ("secondary", "Secondary"),
                                             ("surface", "Surface")])
        content = (group(heading("UI Gallery", 1) +
                         paragraph("Explore the Spiegel design system and MDUI blocks."),
                         "spiegel-section", "section", "overview") +
                   self.section("colors", "Colors", group(colors, "spiegel-grid")) +
                   self.section("typography", "Typography",
                                heading("Display heading", 2) +
                                heading("Section heading", 3) +
                                paragraph("Body text uses the shared theme typography.")) +
                   self.section("buttons", "Buttons",
                                group(button_variants + self.button("Disabled", disabled=True),
                                      "spiegel-action-row")) +
                   self.section("components", "Components",
                                group("".join(examples), "spiegel-grid")))
        catalog = "".join(paragraph(self.registry[key].get("title", key))
                          for key in sorted(self.registry))
        return self.frame(content + self.section("catalog", "Block catalog",
                         paragraph("These blocks are registered in the editor. Compound components need dedicated nested-block adapters.") +
                         group(catalog, "spiegel-catalog")) + block("post-content"), shell=True)

    def query(self):
        posts = (block("post-title", {"isLink": True, "level": 2}) +
                 block("post-date") + block("post-excerpt") +
                 self.component("divider"))
        pagination = block("query-pagination", {"layout": {"type": "flex", "justifyContent": "space-between"}},
                           block("query-pagination-previous") +
                           block("query-pagination-numbers") +
                           block("query-pagination-next"))
        result = (block("post-template", {}, posts) + pagination +
                  block("query-no-results", {}, paragraph("No matching posts found.")))
        return block("query", {"queryId": 0, "query": {"inherit": True}},
                     '<div class="wp-block-query">' + result + '</div>')

    def content_template(self, item):
        # All ordinary custom templates render the current post or page.
        content = (block("post-title", {"level": 1}) if item.get("showTitle", True) else "") + block("post-content")
        layout = item.get("layout", "container")
        if layout == "blank":
            return group(content, "container-fluid spiegel-page", "main")
        if layout in ("sidebar-left", "sidebar-right"):
            links = group(self.button("Home", self.base, "text") +
                          self.button("UI gallery", self.base + "ui-gallery/", "text"),
                          "spiegel-sidebar-links", "nav")
            sidebar = group(heading("Explore", 2) + links, "spiegel-template-sidebar", "aside")
            main = group(content, "spiegel-template-content", "main")
            # Keep content first in the DOM for keyboard and reading order.
            body = group(main + sidebar, "container spiegel-page spiegel-template-grid " + layout)
        else:
            classes = {"container": "container", "container-fluid": "container-fluid",
                       "narrow": "container spiegel-narrow"}[layout]
            body = group(content, classes + " spiegel-page", "main")
        return self.part("header", "header") + body + self.part("footer", "footer")

    def files(self):
        return {
            "templates/front-page.html": self.homepage(),
            "templates/home.html": self.frame(heading("Latest posts", 1) + self.query()),
            "templates/index.html": self.frame(heading("Posts", 1) + self.query()),
            "templates/page.html": self.frame(block("post-title", {"level": 1}) + block("post-content")),
            "templates/page-no-title.html": self.frame(block("post-content")),
            "templates/single.html": self.frame(block("post-title", {"level": 1}) +
                                               block("post-date") + block("post-featured-image") +
                                               block("post-content")),
            "templates/archive.html": self.frame(block("query-title", {"type": "archive", "level": 1}) +
                                                block("term-description") + self.query()),
            "templates/search.html": self.frame(block("query-title", {"type": "search", "level": 1}) +
                                                block("search", {"label": "Search", "buttonText": "Search"}) + self.query()),
            "templates/404.html": self.frame(heading("Page not found", 1) +
                                            paragraph("The page may have moved or no longer exists.") +
                                            group(self.button("Home", self.base) +
                                                  self.button("UI gallery", self.base + "ui-gallery/", "outlined"),
                                                  "spiegel-action-row")),
            "templates/page-ui-gallery.html": self.gallery(),
        }

CSS = """/* Spiegel responsive layout: no Bootstrap dependency. */
.spiegel-page { padding-block: clamp(1.5rem, 4vw, 4rem); }
.spiegel-hero { padding-block: clamp(2rem, 8vw, 6rem); }
.spiegel-section { margin-block-end: 2rem; scroll-margin-top: 5rem; }
.spiegel-action-row { display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center; }
.spiegel-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
  gap: 1rem;
}
.spiegel-grid > *, .spiegel-action-row > * { min-width: 0; margin: 0; }
.spiegel-demo, .spiegel-feature-card { padding: 1rem; border: 1px solid var(--spiegel-border, currentColor); border-radius: 1rem; }
.spiegel-swatch { min-height: 6rem; padding: 1rem; border: 1px solid var(--spiegel-border, currentColor); border-radius: 1rem; }
.spiegel-swatch-primary { background: rgb(var(--mdui-color-primary)); color: rgb(var(--mdui-color-on-primary)); }
.spiegel-swatch-secondary { background: rgb(var(--mdui-color-secondary)); color: rgb(var(--mdui-color-on-secondary)); }
.spiegel-swatch-surface { background: rgb(var(--mdui-color-surface)); color: rgb(var(--mdui-color-on-surface)); }
.spiegel-catalog { columns: 15rem; column-gap: 2rem; }
.spiegel-catalog > * { break-inside: avoid; }
.spiegel-footer { padding-block: 2rem; }
"""

VARIANTS_CSS = """/* Responsive template variants, independent of MDUI Shadow DOM. */
.container.spiegel-narrow { max-width: 48rem; }
.spiegel-template-grid { display: grid; gap: 2rem; align-items: start; }
.spiegel-template-content { min-width: 0; grid-area: content; }
.spiegel-template-sidebar { min-width: 0; grid-area: sidebar; }
.spiegel-sidebar-links { display: flex; flex-wrap: wrap; gap: .5rem; }
.spiegel-template-grid { grid-template-areas: "content" "sidebar"; }
@media (min-width: 992px) {
  .spiegel-template-grid.sidebar-left {
    grid-template-columns: minmax(12rem, 16rem) minmax(0, 1fr);
    grid-template-areas: "sidebar content";
  }
  .spiegel-template-grid.sidebar-right {
    grid-template-columns: minmax(0, 1fr) minmax(12rem, 16rem);
    grid-template-areas: "content sidebar";
  }
}
"""

def digest(data):
    return hashlib.sha256(data).hexdigest()

def load_config(path):
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("version") != 1 or not isinstance(data.get("templates"), list):
        raise ValueError("Expected version 1 and a templates array")
    seen = set()
    standard = {"front-page", "home", "index", "page", "single", "archive", "search", "404"}
    for item in data["templates"]:
        name = item.get("name", "")
        renderer = item.get("renderer")
        if not isinstance(name, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", name) or name in seen:
            raise ValueError(f"Invalid or duplicate template name: {name!r}")
        seen.add(name)
        if renderer not in standard | {"content", "gallery"}:
            raise ValueError(f"Unknown renderer: {renderer}")
        if name in standard and renderer != name:
            raise ValueError(f"Standard template {name} requires its matching renderer")
        if renderer in standard and name != renderer:
            raise ValueError(f"Standard renderer {renderer} requires its matching template name")
        if renderer in standard and "postTypes" in item:
            raise ValueError(f"{name} is a hierarchy template, not a selectable custom template")
        if renderer in {"content", "gallery"}:
            types = item.get("postTypes")
            if not isinstance(types, list) or not types or any(not isinstance(t, str) or not re.fullmatch(r"[a-z0-9_-]+", t) for t in types):
                raise ValueError(f"{name}: supply a valid postTypes array")
            if not isinstance(item.get("title"), str) or not item["title"].strip():
                raise ValueError(f"{name}: title is required")
        if item.get("layout", "container") not in {"container", "container-fluid", "narrow", "sidebar-left", "sidebar-right", "blank"}:
            raise ValueError(f"{name}: invalid layout")
        if "showTitle" in item and not isinstance(item["showTitle"], bool):
            raise ValueError(f"{name}: showTitle must be a boolean")
    if "index" not in seen:
        raise ValueError("An index template is required")
    return data["templates"]

def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--apply", action="store_true", help="Write safe changes with backups")
    ap.add_argument("--force", action="store_true", help="Allow overwriting modified/unmanaged generated files")
    ap.add_argument("--root", type=Path, default=Path(__file__).resolve().parent.parent)
    ap.add_argument("--base-path", default="/", help="WordPress path, e.g. /wordpress/")
    args = ap.parse_args()
    root = args.root.resolve()
    if not (root / "theme.json").is_file():
        raise SystemExit(f"theme.json missing in {root}; use --root /path/to/theme")
    if not args.base_path.startswith("/") or args.base_path.startswith("//") or urlsplit(args.base_path).query or urlsplit(args.base_path).fragment:
        ap.error("--base-path must be a local path such as / or /wordpress/")
    if not (root / "layout-blocks/shell/block.json").exists():
        raise SystemExit("Missing layout-blocks/shell/block.json. Install the Spiegel shell block first.")
    try:
        items = load_config(root / "config/templates.json")
    except (OSError, ValueError, AttributeError, TypeError) as error:
        raise SystemExit(f"Invalid config/templates.json: {error}")
    theme = Theme(root, args.base_path)
    builtins = theme.files()
    desired = {}
    for item in items:
        name, renderer = item["name"], item["renderer"]
        if renderer == "content":
            content = theme.content_template(item)
        elif renderer == "gallery":
            content = builtins["templates/page-ui-gallery.html"]
        else:
            content = builtins[f"templates/{renderer}.html"]
        desired[f"templates/{name}.html"] = content
    desired["src/styles/theme-layout.css"] = CSS
    desired["src/styles/template-variants.css"] = VARIANTS_CSS
    state_path = root / "config/template-state.json"
    state = json.loads(state_path.read_text(encoding="utf-8")) if state_path.exists() else {}
    if not isinstance(state, dict):
        raise SystemExit("Invalid config/template-state.json; restore it before generating.")
    next_state = dict(state)
    changes = {}
    skipped = []
    for rel, content in desired.items():
        target = root / rel
        new_bytes = content.encode("utf-8")
        if target.exists():
            old = target.read_bytes()
            if old == new_bytes:
                next_state[rel] = digest(new_bytes)
                continue
            if not args.force and state.get(rel) != digest(old):
                skipped.append(rel)
                continue
        changes[rel] = content
        next_state[rel] = digest(new_bytes)
    # These are merge-only changes: unrelated keys and user-defined templates remain.
    config = json.loads((root / "theme.json").read_text(encoding="utf-8"))
    before = json.dumps(config, sort_keys=True)
    registered = config.setdefault("customTemplates", [])
    if not isinstance(registered, list):
        raise SystemExit("theme.json customTemplates must be an array")
    for item in items:
        if "postTypes" not in item:
            continue
        fields = {k: item[k] for k in ("name", "title", "postTypes")}
        # Config governs these three fields only; preserve additional metadata.
        existing = next((t for t in registered if t.get("name") == item["name"]), None)
        if existing is None:
            registered.append(fields)
        else:
            existing.update(fields)
    if json.dumps(config, sort_keys=True) != before:
        changes["theme.json"] = json.dumps(config, indent=2, ensure_ascii=False) + "\n"
    footer = root / "parts/footer.html"
    if not footer.exists() or not footer.read_text(encoding="utf-8").strip():
        changes["parts/footer.html"] = group(paragraph("Spiegel UI") +
            group(theme.button("Home", theme.base, "text") +
                  theme.button("UI gallery", theme.base + "ui-gallery/", "text"),
                  "spiegel-action-row"), "container spiegel-footer")
    styles = root / "src/styles/index.css"
    if not styles.exists():
        raise SystemExit("Missing src/styles/index.css")
    current = updated = styles.read_text(encoding="utf-8")
    for filename in ("theme-layout.css", "template-variants.css"):
        if not re.search(r'@import\s+["\'](?:\./)?' + re.escape(filename) + r'["\']', updated):
            updated = updated.rstrip() + f"\n@import './{filename}';\n"
    if updated != current:
        changes["src/styles/index.css"] = updated
    if next_state != state:
        changes["config/template-state.json"] = json.dumps(next_state, indent=2, sort_keys=True) + "\n"
    print(f"Theme: {root}\nConfigured templates: {len(items)}; selectable: {sum('postTypes' in i for i in items)}")
    for rel in skipped:
        print("KEEP (edited or unmanaged):", rel)
    for rel in changes:
        print(("UPDATE " if (root / rel).exists() else "CREATE ") + rel)
    print(f"{len(changes)} file(s) to change; {len(skipped)} protected file(s).")
    if not args.apply:
        print("Dry run: nothing written. Use --apply when ready.")
        return
    if not changes:
        return
    backup = root / ".spiegel-backups" / datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    # Complete backups before changing any files.
    for rel in changes:
        target = root / rel
        if target.exists():
            saved = backup / rel
            saved.parent.mkdir(parents=True, exist_ok=True)
            saved.write_bytes(target.read_bytes())
    for rel, content in changes.items():
        target = root / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(content, encoding="utf-8")
    if backup.exists():
        print("Original files backed up to:", backup)
    print("Done. Build assets and check the WordPress editor.")

if __name__ == "__main__":
    main()
