# MDUI Content Card (compound block)

Install this upgrade kit into the existing Spiegel UI theme directory.
Do not upload it as a new theme.

Add once to functions.php, in PHP:

    require_once get_theme_file_path('/inc/content-card.php');

Check syntax in Local Site Shell:

    php -l inc/content-card.php

Refresh Gutenberg. Insert MDUI Content Card (Spiegel UI category), or open
Patterns and search for MDUI Project Card. The original generated MDUI Card
remains unchanged. The new parent block holds four individually editable
child blocks; add, remove or reorder them with List View.

The parent is dynamically rendered by PHP so boolean attributes are
presence-based (false emits no attribute). Link options appear when href
is set. New-tab links enforce noopener. The disabled card's behavior is
provided by MDUI. Clickable without a link provides styling, not an action.
Methods and events remain available via MDUI JavaScript APIs; the inspector
does not attach arbitrary event handlers.

Choose an image using WordPress Media Library, edit alternative text and
choose its aspect ratio. Empty thumbnails are omitted on the frontend.
The title defaults to H2 and allows H2-H6. Rich text child blocks allow
plain text and line breaks, not interactive links, so the parent may be
a linked card. The parent also removes nested interactive HTML when linked.

The existing generated MDUI component bundle must already load mdui-card
on the frontend and in the editor. The new block CSS and editor JS are
loaded directly by WordPress, no Vite rebuild required.

This is an independent hand-authored compound block; the generator does
not overwrite it. The configuration studio does not yet edit its schema
defaults. The project pattern uses an outlined card; new card blocks
default to elevated, matching MDUI. No live WordPress test was possible.
