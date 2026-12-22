# Spiegel — MDUI component documentation importer

Generates individual WordPress page content from the official MDUI full Markdown
export or a locally pasted copy. Uses the MDUI components already registered by
your theme; it does not add a second CDN runtime.

## Install

From your Spiegel theme directory, put `import_mdui_docs.py` in `scripts/`.

```sh
brew install pandoc
```

Python 3, Pandoc and (when applying) WP-CLI are required. No pip packages.

## Generate all documentation (no WordPress writes)

```sh
python3 scripts/import_mdui_docs.py
```

The default URL is https://www.mdui.org/en/docs/2/llms-full.txt. If you have a
local copy of the pasted file, use:

```sh
python3 scripts/import_mdui_docs.py --file "/path/to/Pasted markdown(5).md"
```

The included generated folder contains the 33 WordPress HTML-block page bodies
created from the supplied attachment, plus a manifest containing titles and slugs.
The default output is `generated/mdui-docs/`. The WordPress title is the H1
provided by the page template; headings in the generated body start at H2.

## Import Avatar as a draft first

Open your WordPress site in Local and use **Open Site Shell**. Find your gallery
page and user ID:

```sh
wp post list --post_type=page --fields=ID,post_title,post_name
wp user list --fields=ID,user_login,roles
```

Run the importer from the theme folder (replace the parent ID and admin ID with
the values confirmed above):

```sh
python3 scripts/import_mdui_docs.py \
  --only avatar \
  --wp-path "$HOME/Local Sites/wordpress-ui/app/public" \
  --parent-id 28 \
  --wp-user YOUR_ADMIN_ID \
  --apply
```

Review the draft in WordPress. Remove `--only avatar` to import all 33 pages.
Add `--status publish` to create new pages as published pages instead of drafts.
Existing pages are skipped. To regenerate previously imported pages, add
`--update` (the program checks its ownership marker and saves the previous
content under `generated/mdui-docs/backups/`; existing publication status
is preserved). Back up the database before batch importing.

## Style

Copy `spiegel-docs.css` into the theme's source styles and import it in your
main stylesheet or Vite entry point, then rebuild. The example elements rely
on the theme's existing MDUI imports and Material Icons assets.

## Notes

- Each component title becomes the page title and slug; child pages are created
  under the supplied gallery parent ID.
- Description, usage, code snippets, examples and API sections are preserved.
- API tables retain HTML table semantics and column headers. Code is escaped.
- Live previews are limited to simple allowlisted MDUI markup. Examples requiring
  scripts, styles or disallowed markup remain visible as code, not executable.
  Use `--no-previews` to disable all live previews.
- Documentation links point to MDUI's site. Images in live demos can load external
  resources as specified by the supplied documentation.
- The importer uses the page template already active in your theme. It does not
  modify the WordPress nav menu, create a template, or override your custom blocks.
- Generated content is in a WordPress Custom HTML block, not individual native
  Gutenberg/custom Spiegel blocks. Review a local draft before publishing.
