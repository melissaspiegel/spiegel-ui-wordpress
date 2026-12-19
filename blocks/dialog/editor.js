
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-dialog", "title": "MDUI Dialog", "tag": "mdui-dialog", "attributes": {"label": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_headline": {"type": "string", "default": ""}, "mdui_description": {"type": "string", "default": ""}, "mdui_open": {"type": "string", "default": ""}, "mdui_fullscreen": {"type": "string", "default": ""}, "mdui_close_on_esc": {"type": "string", "default": ""}, "mdui_close_on_overlay_click": {"type": "string", "default": ""}, "mdui_stacked_actions": {"type": "string", "default": ""}}, "fields": [{"kind": "text", "options": [], "default": "", "help": "Sets the Material Icons name for the top icon. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Sets the dialog title. Alternatively, use slot=\"headline\".", "type": "string | undefined", "name": "headline", "key": "mdui_headline"}, {"kind": "text", "options": [], "default": "", "help": "The text displayed below the title. Alternatively, use slot=\"description\".", "type": "string | undefined", "name": "description", "key": "mdui_description"}, {"kind": "boolean", "options": [], "default": "false", "help": "Opens the dialog.", "type": "boolean", "name": "open", "key": "mdui_open"}, {"kind": "boolean", "options": [], "default": "false", "help": "Displays the dialog in full-screen mode.", "type": "boolean", "name": "fullscreen", "key": "mdui_fullscreen"}, {"kind": "boolean", "options": [], "default": "false", "help": "Closes the dialog when the ESC key is pressed.", "type": "boolean", "name": "close-on-esc", "key": "mdui_close_on_esc"}, {"kind": "boolean", "options": [], "default": "false", "help": "Closes the dialog when the overlay is clicked.", "type": "boolean", "name": "close-on-overlay-click", "key": "mdui_close_on_overlay_click"}, {"kind": "boolean", "options": [], "default": "false", "help": "Stacks the bottom action buttons vertically.", "type": "boolean", "name": "stacked-actions", "key": "mdui_stacked_actions"}], "slots": ["header", "icon", "headline", "description", "(default)", "action"], "events": ["open", "opened", "close", "closed", "overlay-click"]};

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
