<?php
/** Spiegel UI configuration studio. File writes are opt-in for trusted local admins. */
defined('ABSPATH') || exit;

function spiegel_studio_files() {
    return [
        'urls' => ['config/site-urls.json', 'Site URLs', 'Saved reference for setup. Change live local URLs in wp-config.php and the export destination in Simply Static.'],
        'pages' => ['config/pages.json', 'Starter pages', 'Create missing pages with the WordPress setup script.'],
        'templates' => ['config/templates.json', 'Templates', 'Change layouts, titles and supported post types.'],
        'components' => ['config/mdui-overrides.json', 'MDUI overrides', 'Adjust generated component controls and defaults.'],
        'navigation' => ['config/navigation-icons.json', 'Navigation icons', 'Choose a Material Icon for each page slug.'],
        'theme' => ['theme.json', 'Theme settings', 'Advanced WordPress styles and theme settings.'],
        'state' => ['config/template-state.json', 'Generator state', 'Generated hashes. Read-only.'],
    ];
}
function spiegel_studio_capable() {
    return current_user_can('manage_options') && current_user_can('edit_theme_options');
}
function spiegel_studio_writable() {
    return defined('SPIEGEL_ALLOW_CONFIG_WRITES') && SPIEGEL_ALLOW_CONFIG_WRITES === true &&
        !is_multisite();
}
function spiegel_studio_menu() {
    add_menu_page('Spiegel UI Configuration', 'Spiegel UI', 'edit_theme_options',
        'spiegel-config-studio', 'spiegel_studio_page', 'dashicons-admin-customizer', 61);
}
add_action('admin_menu', 'spiegel_studio_menu');
function spiegel_studio_assets($hook) {
    if ($hook !== 'toplevel_page_spiegel-config-studio' || !spiegel_studio_capable()) { return; }
    $base = 'assets/admin/';
    foreach (['config-studio.css', 'config-studio.js'] as $file) {
        $path = get_theme_file_path($base . $file);
        if (substr($file, -4) === '.css') {
            wp_enqueue_style('spiegel-studio', get_theme_file_uri($base . $file), [], filemtime($path));
        }
    }
    $deps = [];
    if (is_file(get_theme_file_path('assets/editor/icon-catalog.js'))) {
        wp_enqueue_script('spiegel-studio-catalog', get_theme_file_uri('assets/editor/icon-catalog.js'), [], filemtime(get_theme_file_path('assets/editor/icon-catalog.js')), true);
        $deps[] = 'spiegel-studio-catalog';
    }
    if (is_file(get_theme_file_path('assets/material-icons/icons.css'))) {
        wp_enqueue_style('spiegel-studio-fonts', get_theme_file_uri('assets/material-icons/icons.css'), [], filemtime(get_theme_file_path('assets/material-icons/icons.css')));
    }
    wp_enqueue_script('spiegel-studio', get_theme_file_uri($base . 'config-studio.js'), $deps,
        filemtime(get_theme_file_path($base . 'config-studio.js')), true);
}
add_action('admin_enqueue_scripts', 'spiegel_studio_assets');
function spiegel_studio_page() {
    if (!spiegel_studio_capable()) { wp_die('You do not have permission to manage theme configuration.'); }
    $data = [];
    foreach (spiegel_studio_files() as $id => $entry) {
        $path = get_stylesheet_directory() . '/' . $entry[0];
        $raw = is_file($path) && filesize($path) <= 1048576 ? file_get_contents($path) : false;
        $decoded = $raw !== false ? json_decode($raw) : null;
        $valid = $raw !== false && json_last_error() === JSON_ERROR_NONE && is_object($decoded);
        $data[$id] = ['file' => $entry[0], 'title' => $entry[1], 'description' => $entry[2],
            'raw' => $raw === false ? '' : $raw, 'hash' => $raw === false ? '' : hash('sha256', $raw),
            'valid' => $valid, 'exists' => is_file($path), 'readOnly' => $id === 'state'];
    }
    $static = get_option('simply-static', []);
    $destination = ($static['destination_url_type'] ?? '') === 'absolute'
        ? ($static['destination_scheme'] ?? '') . ($static['destination_host'] ?? '') : 'No absolute destination';
    $data['urls']['description'] .= sprintf(' Active site %s • Dashboard %s • Export %s',
        home_url('/'), admin_url(), $destination);
    $boot = ['files' => $data, 'canWrite' => spiegel_studio_writable(),
        'nonce' => wp_create_nonce('spiegel_studio_save'), 'ajax' => admin_url('admin-ajax.php')];
    echo '<div class="wrap spiegel-studio"><h1>Spiegel UI Configuration</h1><div id="spiegel-studio-root"></div></div>';
    echo '<script type="application/json" id="spiegel-studio-data">' .
        wp_json_encode($boot, JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) . '</script>';
}
function spiegel_studio_slug($value) {
    return is_string($value) && preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $value);
}
function spiegel_studio_validate($id, $data) {
    if (!is_object($data)) { return 'The JSON root must be an object.'; }
    if ($id === 'pages' || $id === 'templates') {
        if (($data->version ?? null) !== 1 || !isset($data->$id) || !is_array($data->$id)) {
            return 'Expected version 1 and a ' . $id . ' array.';
        }
        $seen = [];
        foreach ($data->$id as $item) {
            if (!is_object($item)) { return 'Each entry must be an object.'; }
            $key = $id === 'pages' ? ($item->slug ?? null) : ($item->name ?? null);
            if (!spiegel_studio_slug($key) || isset($seen[$key])) { return 'Invalid or duplicate entry name/slug.'; }
            $seen[$key] = true;
            if ($id === 'pages') {
                if (!is_string($item->title ?? null) || trim($item->title) === '') { return 'Every page needs a title.'; }
                if (isset($item->template) && !spiegel_studio_slug($item->template)) { return 'Invalid page template.'; }
            } else {
                $standard = ['front-page','home','index','page','single','archive','search','404'];
                $renderer = $item->renderer ?? null;
                if (!in_array($renderer, array_merge($standard,['content','gallery']), true)) { return 'Unknown template renderer.'; }
                if ((in_array($key,$standard,true) || in_array($renderer,$standard,true)) && $key !== $renderer) { return 'Hierarchy names must match their renderers.'; }
                if (in_array($renderer, $standard, true) && isset($item->postTypes)) { return 'Hierarchy templates cannot have postTypes.'; }
                if (in_array($renderer, ['content','gallery'], true)) {
                    if (!is_string($item->title ?? null) || trim($item->title) === '' || !is_array($item->postTypes ?? null) || !$item->postTypes) { return 'Custom templates need title and postTypes.'; }
                    foreach ($item->postTypes as $type) {
                        if (!is_string($type) || !preg_match('/^[a-z0-9_-]+$/D',$type)) { return 'Invalid post type.'; }
                    }
                }
                if (isset($item->layout) && !in_array($item->layout,['container','container-fluid','narrow','sidebar-left','sidebar-right','blank'],true)) { return 'Unknown template layout.'; }
                if (isset($item->showTitle) && !is_bool($item->showTitle)) { return 'showTitle must be boolean.'; }
            }
        }
        if ($id === 'pages') {
            $front = $data->frontPage ?? null; $blog = $data->postsPage ?? null;
            if (!is_string($front) || !is_string($blog) || $front === $blog || !isset($seen[$front],$seen[$blog])) { return 'Homepage and blog must be different configured page slugs.'; }
        } elseif (!isset($seen['index'])) { return 'The index template is required.'; }
    } elseif ($id === 'navigation') {
        foreach (get_object_vars($data) as $slug => $name) {
            if (!spiegel_studio_slug($slug) || !is_string($name) || !preg_match('/^[a-z0-9_]+$/D', $name)) { return 'Navigation needs page slugs and unsuffixed Material Icon names.'; }
        }
    } elseif ($id === 'urls') {
        foreach (['home', 'site', 'dashboard', 'staticExport'] as $key) {
            $url = $data->$key ?? '';
            if (!is_string($url) || !filter_var($url, FILTER_VALIDATE_URL)
                || !preg_match('~^https?://[^@?#]+$~D', $url)) {
                return 'Enter an HTTP or HTTPS URL without credentials, query or fragment for ' . $key;
            }
        }
        if (trailingslashit($data->dashboard) !== trailingslashit($data->site) . 'wp-admin/') {
            return 'Dashboard must be the WordPress site URL followed by /wp-admin/.';
        }
    } elseif ($id === 'theme') {
        if (!in_array($data->version ?? null, [2,3], true)) { return 'Expected theme.json version 2 or 3.'; }
    }
    return '';
}
function spiegel_studio_save() {
    if (!spiegel_studio_capable() || !spiegel_studio_writable()) { wp_send_json_error('File writes are disabled or not permitted.', 403); }
    check_ajax_referer('spiegel_studio_save', 'nonce');
    $id = isset($_POST['id']) && is_string($_POST['id']) ? sanitize_key($_POST['id']) : '';
    $files = spiegel_studio_files();
    if (!isset($files[$id]) || $id === 'state') { wp_send_json_error('This file cannot be edited.', 400); }
    $raw = isset($_POST['json']) && is_string($_POST['json']) ? wp_unslash($_POST['json']) : '';
    $hash = isset($_POST['hash']) && is_string($_POST['hash']) ? sanitize_text_field($_POST['hash']) : '';
    if (strlen($raw) > 1048576) { wp_send_json_error('Configuration exceeds 1 MB.',400); }
    $data = json_decode($raw);
    if (json_last_error() !== JSON_ERROR_NONE) { wp_send_json_error('Invalid JSON: ' . json_last_error_msg(),400); }
    $error = spiegel_studio_validate($id, $data);
    if ($error) { wp_send_json_error($error,400); }
    $root = realpath(get_stylesheet_directory());
    $relative = $files[$id][0];
    $path = $root . '/' . $relative;
    if (!$root || is_link($path) || realpath(dirname($path)) !== $root . (dirname($relative) === '.' ? '' : '/' . dirname($relative)) ||
        !is_file($path) || !is_writable($path) || !is_writable(dirname($path))) {
        wp_send_json_error('File must already exist and be writable inside the active theme.',400);
    }
    $lock = fopen(dirname($path) . '/.spiegel-config.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX)) { wp_send_json_error('Could not acquire configuration lock.',500); }
    $old = file_get_contents($path);
    if ($old === false || !hash_equals(hash('sha256',$old),$hash)) {
        flock($lock, LOCK_UN); fclose($lock);
        wp_send_json_error('The file changed on disk. Reload before saving; export your draft first.',409);
    }
    // Do not overwrite a valid file with a failed or partial write.
    $new = wp_json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) . "\n";
    $backup = $root . '/.spiegel-backups/' . gmdate('Ymd-His') . '-' . wp_generate_password(8,false,false) . '/' . $relative;
    if (!wp_mkdir_p(dirname($backup)) || file_put_contents($backup,$old) !== strlen($old)) {
        flock($lock, LOCK_UN); fclose($lock); wp_send_json_error('Backup failed; original not changed.',500);
    }
    $tmp = tempnam(dirname($path), '.spiegel-');
    $success = $tmp && file_put_contents($tmp,$new) === strlen($new) && chmod($tmp,fileperms($path)&0777) && rename($tmp,$path);
    if ($tmp && is_file($tmp)) { unlink($tmp); }
    flock($lock, LOCK_UN); fclose($lock);
    if (!$success) { wp_send_json_error('Write failed; check theme permissions.',500); }
    wp_send_json_success(['raw'=>$new,'hash'=>hash('sha256',$new),'message'=>'Saved configuration. Backup created.']);
}
add_action('wp_ajax_spiegel_studio_save','spiegel_studio_save');
