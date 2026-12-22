# Spiegel UI Configuration Studio — v1

Extract this upgrade kit into your existing Spiegel theme directory.
Do not upload it using WordPress's theme installer.

Add the following line, once, in the PHP section of functions.php:

    require_once get_theme_file_path('/inc/config-studio.php');

Open WordPress Admin > Spiegel UI.

By default, the studio is export-only. To opt in to filesystem writes on your
trusted LOCAL development installation, add this line to wp-config.php
before the "stop editing" comment:

    define('SPIEGEL_ALLOW_CONFIG_WRITES', true);

Do not enable on a public production site. Disable it when you finish editing.
The save endpoint checks user capabilities and a nonce, limits writes to the
allowlisted existing files of the active theme, validates JSON and common
generator fields, checks the original file hash, and writes a backup and an
atomic replacement. Files must be writable by the Local PHP service.
This is not a full JSON Schema validator. MDUI overrides and theme.json
require additional semantic validation by their respective generators.
Changes are written to files, not ACF options. The generated template state
is read-only. Missing files can be imported/exported but cannot be created by
the save endpoint. Use the existing setup kits to create missing config files.

Visual editor: edit the values, add/remove/reorder array entries, add object
properties, choose template layouts and page assignments, select post types.
JSON editor: edit raw JSON, import/export. Use this for advanced types such
as custom post types and complex MDUI options. If the icon picker kit is
installed, navigation icon fields have an autocomplete list.
Direct writes are a development workflow; do not publish secrets in theme JSON.

Save changes, then run the relevant tool yourself in the Local Site Shell:
- templates.json: python3 scripts/generate_theme_templates.py --apply
- pages.json: python3 scripts/setup_wordpress.py --apply
  Add --configure-home only if you want to change homepage/blog assignments.
  Existing pages will not be updated or deleted by the setup script.
- mdui-overrides.json: python3 scripts/upgrade_mdui_blocks.py --apply
- navigation-icons.json: python3 scripts/install_icon_picker.py --apply
- theme.json: WordPress reads it directly. The template generator owns the
  customTemplates registrations defined in config/templates.json.

Run the generators' dry-run mode first. Review git diff after saving.
A Vite rebuild is needed only when affected imports or frontend assets change.
The Studio intentionally never runs shell commands from WordPress Admin.
