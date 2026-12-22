<?php
/** Compound MDUI Card blocks. The original generated MDUI Card remains unchanged. */
defined('ABSPATH') || exit;
function spiegel_register_content_card() {
    $base = '/assets/editor/';
    $js = get_theme_file_path($base . 'content-card.js');
    $css = get_theme_file_path($base . 'content-card.css');
    wp_register_script('spiegel-content-card-editor', get_theme_file_uri($base . 'content-card.js'),
        ['wp-blocks','wp-element','wp-block-editor','wp-components'], filemtime($js), true);
    wp_register_style('spiegel-content-card-style',get_theme_file_uri($base . 'content-card.css'),[],filemtime($css));
    foreach (['content-card','card-eyebrow','card-title','card-description','card-thumbnail'] as $slug) {
        register_block_type(get_theme_file_path('/card-blocks/' . $slug), [
            'render_callback' => $slug === 'content-card' ? 'spiegel_render_content_card' : 'spiegel_render_card_child'
        ]);
    }
}
add_action('init','spiegel_register_content_card',20);

function spiegel_render_content_card($attrs,$content,$block) {
    $variant = in_array($attrs['variant'] ?? '', ['elevated','filled','outlined'],true) ? $attrs['variant'] : 'elevated';
    $props = ' variant="' . esc_attr($variant) . '"';
    foreach (['clickable','disabled','autofocus'] as $boolean) {
        if (!empty($attrs[$boolean])) { $props .= ' ' . $boolean; }
    }
    $href = esc_url($attrs['href'] ?? '');
    if ($href !== '') {
        $props .= ' href="' . $href . '"';
        $target = $attrs['target'] ?? '_self';
        if (in_array($target,['_self','_blank','_parent','_top'],true)) {
            $props .= ' target="' . esc_attr($target) . '"';
        }
        $allowed = ['alternate','author','bookmark','external','help','license','me','next','nofollow','noreferrer','noopener','opener','prev','search','tag'];
        $rel = array_intersect(preg_split('/\s+/',trim(strtolower($attrs['rel'] ?? '')),-1,PREG_SPLIT_NO_EMPTY),$allowed);
        if ($target === '_blank') {
            $rel = array_diff($rel,['opener']);
            $rel[] = 'noopener';
        }
        if ($rel) { $props .= ' rel="' . esc_attr(implode(' ',array_unique($rel))) . '"'; }
        if (!empty($attrs['downloadEnabled'])) { $props .= ' download="' . esc_attr($attrs['download'] ?? '') . '"'; }
        // Linked cards cannot contain nested interactive elements.
        $tags = wp_kses_allowed_html('post');
        foreach (['a','button','input','textarea','select','option','form','iframe','audio','video','object','embed','details','summary'] as $tag) { unset($tags[$tag]); }
        foreach ($tags as &$attributes) { unset($attributes['tabindex'],$attributes['contenteditable'],$attributes['role'],$attributes['autofocus']); }
        unset($attributes);
        $content = wp_kses($content,$tags);
    }
    if (isset($attrs['tabindex']) && preg_match('/^-?[0-9]{1,5}$/D',(string)$attrs['tabindex'])) {
        $props .= ' tabindex="' . esc_attr((string)$attrs['tabindex']) . '"';
    }
    $shape = $attrs['shapeCorner'] ?? 'default';
    if (in_array($shape,['none','extra-small','small','medium','large','extra-large'],true)) {
        $value = $shape === 'none' ? '0px' : 'var(--mdui-shape-corner-' . $shape . ')';
        $props .= ' style="--shape-corner:' . esc_attr($value) . '"';
    }
    if ($shape === 'custom' && preg_match('/^(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em|%))$/D', $attrs['shapeCornerCustom'] ?? '')) {
        $props .= ' style="--shape-corner:' . esc_attr($attrs['shapeCornerCustom']) . '"';
    }
    return '<div ' . get_block_wrapper_attributes(['class'=>'spiegel-content-card']) . '><mdui-card' . $props .
        '><div class="spiegel-card-body">' . $content . '</div></mdui-card></div>';
}
function spiegel_render_card_child($attrs,$content,$block) {
    $name = $block->name;
    if ($name === 'spiegel/card-thumbnail') {
        $id = absint($attrs['imageId'] ?? 0);
        $url = esc_url($attrs['url'] ?? '');
        if (!$id && !$url) { return ''; }
        $alt = !empty($attrs['decorative']) ? '' : ($attrs['alt'] ?? '');
        $aspect = $attrs['aspect'] ?? '16/9';
        $aspect = in_array($aspect,['16/9','4/3','1/1','auto'],true) ? $aspect : '16/9';
        $html = $id ? wp_get_attachment_image($id,'large',false,['alt'=>$alt,'class'=>'spiegel-card-image','loading'=>'lazy']) : '';
        if (!$html && $url) {
            $html = '<img class="spiegel-card-image" src="' . $url . '" alt="' . esc_attr($alt) . '" loading="lazy" decoding="async">';
        }
        if (!$html) { return ''; }
        return '<figure ' . get_block_wrapper_attributes(['class'=>'spiegel-card-thumbnail','style'=>'--spiegel-card-aspect:' . $aspect]) . '>' . $html . '</figure>';
    }
    // Preserve safe HTML entities and line breaks, but no nested links.
    $text = wp_kses($attrs['text'] ?? '', ['br'=>[]]);
    if (trim($text) === '') { return ''; }
    $tag = 'p';
    $class = 'spiegel-card-description';
    if ($name === 'spiegel/card-eyebrow') { $class = 'spiegel-card-eyebrow'; }
    if ($name === 'spiegel/card-title') {
        $level = (int)($attrs['level'] ?? 2);
        $tag = 'h' . max(2,min(6,$level));
        $class = 'spiegel-card-title';
    }
    return '<' . $tag . ' ' . get_block_wrapper_attributes(['class'=>$class]) . '>' . $text . '</' . $tag . '>';
}
