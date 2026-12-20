# Spiegel UI — WordPress starter page setup

Extract the kit into the existing theme directory (not WordPress Upload Theme).
The kit adds scripts/setup_wordpress.py and config/pages.json. Keep your other
theme files and the templates generator.

Open Local > your site > Open Site Shell. From spiegel-theme:

    wp --info
    python3 scripts/setup_wordpress.py
    python3 scripts/setup_wordpress.py --configure-home
    python3 scripts/setup_wordpress.py --apply --configure-home

The last command creates missing published pages and assigns registered
templates. Existing pages are preserved. Remove --configure-home to leave the
front-page/posts-page options untouched. Review the printed site URL before
applying. Use on your local development site. The script backs up previous
homepage option values, not the entire database. You can export the database
through Local first if you want a complete recovery point.

A repeated run does not create duplicate pages. If duplicates already exist,
or a homepage is unpublished, the script stops for manual review.
If a command fails after earlier pages were created, rerun the dry run; earlier
successful creations remain.

Navigation, contact forms, portfolio content and ACF fields are not created
by this script. The existing theme header/footer remains unchanged.
