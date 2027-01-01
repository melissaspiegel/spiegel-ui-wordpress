<?php

function spiegel_enqueue_assets() {
    $js = 'dist/spiegel.js';
    $css = 'dist/spiegel.css';

    if (file_exists(get_theme_file_path($js))) {
        wp_enqueue_script(
            'spiegel-ui',
            get_theme_file_uri($js),
            [],
            filemtime(get_theme_file_path($js)),
            true
        );
    }

    if (file_exists(get_theme_file_path($css))) {
        wp_enqueue_style(
            'spiegel-ui',
            get_theme_file_uri($css),
            [],
            filemtime(get_theme_file_path($css))
        );
    }
}

add_action('enqueue_block_assets', 'spiegel_enqueue_assets');

/**
 * Register the Spiegel UI block category.
 */
add_filter('block_categories_all', function ($categories) {
    $categories[] = [
        'slug' => 'spiegel-ui',
        'title' => 'Spiegel UI'
    ];

    return $categories;
});


/**
 * Automatically register reviewed MDUI blocks.
 */
function spiegel_register_blocks() {
    $directory = get_theme_file_path('blocks');

    foreach (glob($directory . '/*/block.json') as $metadata) {
        $block_directory = dirname($metadata);

        if (file_exists($block_directory . '/.ready')) {
            register_block_type($block_directory);
        }
    }
}

add_action('init', 'spiegel_register_blocks');

function spiegel_register_layout_blocks() {
    register_block_type(
        get_theme_file_path('layout-blocks/shell')
    );
}

add_action('init', 'spiegel_register_layout_blocks');

// Load the configuration studio.
require_once get_theme_file_path('/inc/config-studio.php');

// Load the compound MDUI card blocks.
require_once get_theme_file_path('/inc/content-card.php');

add_action('wp_enqueue_scripts', function () {
    if (!is_page_template('portfolio')) { return; }
    foreach (['bootstrap-grid', 'portfolio'] as $name) {
        $path = "assets/portfolio/$name.css";
        wp_enqueue_style("spiegel-$name", get_theme_file_uri($path), [], filemtime(get_theme_file_path($path)));
    }
}, 30);
