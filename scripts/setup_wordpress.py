#!/usr/bin/env python3
"""Install starter pages into a local WordPress database via WP-CLI.

Dry run by default. --apply creates missing pages; --configure-home also sets
the front page and posts page. Existing pages and content are never changed.
Python 3.9+, no external Python dependencies. Run in Local's Site Shell.
"""
import argparse
import datetime
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

class WP:
    def __init__(self, root):
        self.root = root

    def run(self, *args):
        result = subprocess.run(["wp", "--path=" + str(self.root), *map(str, args)],
                                text=True, capture_output=True)
        if result.returncode:
            raise RuntimeError("WP-CLI failed: wp " + " ".join(map(str, args)) +
                               "\n" + (result.stderr or result.stdout).strip())
        return result.stdout.strip()

    def get_pages(self):
        # Query explicitly, including trash, to avoid restoring/duplicating it.
        pages = []
        for statuses in ("publish,draft,pending,private,future", "trash"):
            data = self.run("post", "list", "--post_type=page",
                            "--post_status=" + statuses, "--posts_per_page=-1",
                            "--fields=ID,post_title,post_name,post_status,post_parent",
                            "--format=json")
            pages.extend(json.loads(data))
        return pages

def config_read(path):
    data = json.loads(path.read_text(encoding="utf-8"))
    if data.get("version") != 1 or not isinstance(data.get("pages"), list):
        raise ValueError("pages.json must contain version 1 and a pages array")
    slugs = set()
    for page in data["pages"]:
        slug = page.get("slug", "")
        if not isinstance(slug, str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug) or slug in slugs:
            raise ValueError(f"Invalid or duplicate slug: {slug}")
        slugs.add(slug)
        if not isinstance(page.get("title"), str) or not page["title"].strip():
            raise ValueError(f"Missing title for {slug}")
        if "template" in page and (not isinstance(page["template"], str) or not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", page["template"])):
            raise ValueError(f"Invalid template for {slug}")
    if data.get("frontPage") not in slugs or data.get("postsPage") not in slugs or data["frontPage"] == data["postsPage"]:
        raise ValueError("frontPage and postsPage must refer to distinct configured slugs")
    return data

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--apply", action="store_true", help="Create missing pages")
    parser.add_argument("--configure-home", action="store_true", help="Also set the homepage and blog options")
    parser.add_argument("--theme-root", type=Path, default=Path(__file__).resolve().parent.parent)
    parser.add_argument("--wp-path", type=Path, help="WordPress public root (auto-detected from theme path)")
    args = parser.parse_args()
    theme = args.theme_root.resolve()
    if not shutil.which("wp"):
        raise SystemExit("WP-CLI not found. Use Local > your site > Open Site Shell.")
    wp_root = args.wp_path.resolve() if args.wp_path else next(
        (p for p in [theme, *theme.parents] if (p / "wp-load.php").is_file()), None)
    if not wp_root or not (wp_root / "wp-load.php").is_file():
        raise SystemExit("Cannot find WordPress. Pass --wp-path '/path/to/app/public'.")
    wp = WP(wp_root)
    try:
        manifest = config_read(theme / "config/pages.json")
        wp.run("core", "is-installed")
        site = wp.run("option", "get", "home")
        active = wp.run("option", "get", "stylesheet")
        if active != theme.name:
            raise ValueError(f"Active theme is {active!r}, expected {theme.name!r}. Activate Spiegel first.")
        theme_data = json.loads((theme / "theme.json").read_text(encoding="utf-8"))
        allowed = {item["name"] for item in theme_data.get("customTemplates", [])
                   if "page" in item.get("postTypes", ["page"])}
        for page in manifest["pages"]:
            template = page.get("template")
            if template and (template not in allowed or not (theme / "templates" / (template + ".html")).is_file()):
                raise ValueError(f"Template {template!r} for {page['slug']} is missing or not registered for pages. Run the template generator first.")
        existing = wp.get_pages()
        by_slug = {}
        for page in manifest["pages"]:
            slug = page["slug"]
            matches = [x for x in existing if x["post_name"] in (slug, slug + "__trashed")]
            if len(matches) > 1:
                raise ValueError(f"Multiple existing pages match {slug!r}. Resolve duplicates in WordPress before continuing.")
            if matches:
                by_slug[slug] = matches[0]
        print(f"Site: {site}\nWordPress: {wp_root}\nActive theme: {active}")
        print("\nPlanned pages:")
        for page in manifest["pages"]:
            slug = page["slug"]
            if slug in by_slug:
                old = by_slug[slug]
                print(f"KEEP   {slug} (ID {old['ID']}, {old['post_status']})")
                if str(old["post_parent"]) != "0" or old["post_status"] == "trash":
                    print("       WARNING: existing page is nested or trashed; resolve manually if a root page is needed.")
            else:
                print(f"CREATE {slug} -> {page.get('template', 'default')}")
        option_names = ("show_on_front", "page_on_front", "page_for_posts")
        old_options = {}
        if args.configure_home:
            for slug in (manifest["frontPage"], manifest["postsPage"]):
                if slug in by_slug:
                    old = by_slug[slug]
                    if old["post_status"] != "publish" or str(old["post_parent"]) != "0":
                        raise ValueError(f"{slug} must be a published top-level page. Existing pages are not modified.")
            old_options = {name: wp.run("option", "get", name) for name in option_names}
            print("\nHomepage:", manifest["frontPage"], "| Blog:", manifest["postsPage"])
            print("Current settings:", json.dumps(old_options))
        else:
            print("\nHomepage settings will not change. Add --configure-home to opt in.")
        if not args.apply:
            print("Dry run: no database changes. Add --apply when ready.")
            return
        # Save previous homepage settings before changing anything.
        if args.configure_home:
            stamp = datetime.datetime.now().strftime("%Y%m%d-%H%M%S-%f")
            backup = theme / ".spiegel-backups" / stamp / "wordpress-options.json"
            backup.parent.mkdir(parents=True, exist_ok=True)
            backup.write_text(json.dumps({"site": site, "options": old_options}, indent=2) + "\n")
            print("Previous homepage settings:", backup)
        ids = {}
        for page in manifest["pages"]:
            slug = page["slug"]
            if slug in by_slug:
                ids[slug] = int(by_slug[slug]["ID"])
                continue
            # Recheck just before creation, to catch another setup run or editor.
            clashes = [row for row in wp.get_pages() if row["post_name"] in (slug, slug + "__trashed")]
            if clashes:
                raise RuntimeError(f"Page {slug} appeared during setup. Rerun the dry run before continuing.")
            cmd = ["post", "create", "--post_type=page", "--post_status=publish",
                   "--post_parent=0", "--post_name=" + slug, "--post_title=" + page["title"], "--porcelain"]
            if page.get("template"):
                cmd.append("--meta_input=" + json.dumps({"_wp_page_template": page["template"]}))
            page_id = int(wp.run(*cmd))
            actual_slug = wp.run("post", "get", page_id, "--field=post_name")
            if actual_slug != slug:
                raise RuntimeError(f"WordPress created ID {page_id} with slug {actual_slug!r}, not {slug!r}. Review it before rerunning.")
            ids[slug] = page_id
            print(f"CREATED {slug}: {page_id}")
        if args.configure_home:
            options = {"page_on_front": str(ids[manifest["frontPage"]]),
                       "page_for_posts": str(ids[manifest["postsPage"]]),
                       "show_on_front": "page"}
            completed = []
            try:
                for name, value in options.items():
                    if old_options[name] != value:
                        wp.run("option", "update", name, value)
                        completed.append(name)
            except RuntimeError:
                for name in reversed(completed):
                    try:
                        wp.run("option", "update", name, old_options[name])
                    except RuntimeError as error:
                        print(f"Could not restore {name}: {error}", file=sys.stderr)
                raise
        print("\nDone. Refresh WordPress Admin > Pages. Existing pages were not modified.")
    except (OSError, ValueError, RuntimeError, KeyError, TypeError, AttributeError) as error:
        raise SystemExit(str(error) + "\nIf a write already succeeded, it remains in WordPress; rerun the dry run before retrying.")

if __name__ == "__main__":
    main()
