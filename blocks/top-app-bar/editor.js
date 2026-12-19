
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-top-app-bar", "title": "MDUI Top App Bar", "tag": "mdui-top-app-bar", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_hide": {"type": "string", "default": ""}, "mdui_shrink": {"type": "string", "default": ""}, "mdui_scroll_behavior": {"type": "string", "default": ""}, "mdui_scrolling": {"type": "string", "default": ""}, "mdui_scroll_target": {"type": "string", "default": ""}, "mdui_scroll_threshold": {"type": "string", "default": ""}, "mdui_order": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["center-aligned", "small", "medium", "large"], "default": "small", "help": "Defines the top app bar variant. Default is small. Possible values:\n• center-aligned: A small app bar with a centered title.\n• small: Small app bar.\n• medium: Medium-sized app bar.\n• large: Large-sized app bar.", "type": "|  'center-aligned'\n    |  'small'\n    |  'medium'\n    |  'large'", "name": "variant", "key": "mdui_variant"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the top app bar is hidden.", "type": "boolean", "name": "hide", "key": "mdui_hide"}, {"kind": "boolean", "options": [], "default": "false", "help": "Shrinks the app bar to the small variant. Only applies to medium or large variants.", "type": "boolean", "name": "shrink", "key": "mdui_shrink"}, {"kind": "select", "options": ["hide", "shrink", "elevate"], "default": "", "help": "Defines the scroll behavior. Multiple space-separated values are accepted. Possible values:\n• hide: Hides when scrolling.\n• shrink: Shrinks when scrolling (for medium to large app bars).\n• elevate: Increases elevation when scrolling.", "type": "'hide' | 'shrink' | 'elevate' | undefined", "name": "scroll-behavior", "key": "mdui_scroll_behavior"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "scrolling", "key": "mdui_scrolling"}, {"kind": "text", "options": [], "default": "", "help": "The element to watch for scroll events. Accepts a CSS selector, a DOM element, or a [JQ object](/en/docs/2/functions/jq). Defaults to window.", "type": "string | HTMLElement | JQ<HTMLElement> | undefined", "name": "scroll-target", "key": "mdui_scroll_target"}, {"kind": "number", "options": [], "default": "", "help": "The scroll distance (in pixels) required to trigger the scroll behavior.", "type": "number | undefined", "name": "scroll-threshold", "key": "mdui_scroll_threshold"}, {"kind": "number", "options": [], "default": "", "help": "Specifies the layout order within the [<mdui-layout>](/en/docs/2/components/layout) component. Items are sorted in ascending order. The default value is 0.", "type": "number | undefined", "name": "order", "key": "mdui_order"}], "slots": ["(default)"], "events": ["show", "shown", "hide", "hidden"]};

    function renderProps(attributes) {
        const props = {};
        for (const field of config.fields) {
            let value = attributes[field.key];
            if (value == null || value === '') continue;
            // Do not allow executable schemes in custom-element URL attributes.
            if (/^(href|src|formaction)$/i.test(field.name) &&
                /^(javascript|vbscript|data):/i.test(String(value).replace(/[\s\u0000-\u001f]/g, ''))) continue;
            props[field.name] = String(value);
        }
        return props;
    }

    function control(field, attrs, setAttributes) {
        const current = attrs[field.key] ?? '';
        const effective = current === '' ? field.default : current;
        const change = (value) => setAttributes({ [field.key]: String(value) });
        const common = {
            key: field.key,
            label: field.name,
            help: field.help
    ? el(
        'span',
        { style: { whiteSpace: 'pre-line' } },
        field.help
      )
    : field.type || undefined
        };
        if (field.kind === 'boolean') {
            return el(ToggleControl, {
                ...common,
                checked: effective === 'true',
                onChange: change
            });
        }
        if (field.kind === 'select') {
            return el(SelectControl, {
                ...common,
                value: current,
                options: [
                    { label: field.default ? 'Default (' + field.default + ')' : 'Default', value: '' },
                    ...field.options.map(value => ({ label: value, value }))
                ],
                onChange: change
            });
        }
        return el(TextControl, {
            ...common,
            type: field.kind === 'number' ? 'number' : 'text',
            value: current,
            placeholder: field.default || undefined,
            onChange: change
        });
    }

    registerBlockType(config.name, {
        title: config.title,
        category: 'spiegel-ui',
        attributes: config.attributes,

        edit({ attributes, setAttributes }) {
            const blockProps = useBlockProps();
            const controls = config.fields.map(field => control(field, attributes, setAttributes));
            return el(Fragment, null,
                el(InspectorControls, null,
                    el(PanelBody, { title: 'Content', initialOpen: true },
                        el(TextControl, {
                            label: 'Text content',
                            value: attributes.label || '',
                            onChange: value => setAttributes({ label: value }),
                            help: 'For components accepting plain default-slot text.'
                        })
                    ),
                    el(PanelBody, { title: 'MDUI attributes', initialOpen: true }, ...controls),
                    el(PanelBody, { title: 'Additional API', initialOpen: false },
                        el('p', null, 'Named slots, compound children, methods and events require component-specific adapters.'),
                        el('p', null, 'Slots: ' + (config.slots.join(', ') || 'None documented')),
                        el('p', null, 'Events: ' + (config.events.join(', ') || 'None documented'))
                    )
                ),
                el('div', { ...blockProps, onClickCapture: e => e.preventDefault(), onSubmitCapture: e => e.preventDefault() },
                    el('div', { style: {fontSize:'12px', minHeight:'18px'} }, config.title),
                    el(config.tag, renderProps(attributes), attributes.label)
                )
            );
        },

        save({ attributes }) {
            return el('div', useBlockProps.save(),
                el(config.tag, renderProps(attributes), attributes.label)
            );
        }
    });
})();
