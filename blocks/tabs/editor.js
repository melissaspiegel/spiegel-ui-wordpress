
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-tabs", "title": "MDUI Tabs", "tag": "mdui-tabs", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_full_width": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["primary", "secondary"], "default": "primary", "help": "Defines the tab variant. Possible values:\n• primary: Sits below <mdui-top-app-bar> and is used to switch between main application pages.\n• secondary: Sits within the page and is used to switch between related content groups.", "type": "|  'primary'\n    |  'secondary'", "name": "variant", "key": "mdui_variant"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the active <mdui-tab> value.", "type": "string | undefined", "name": "value", "key": "mdui_value"}, {"kind": "select", "options": ["top-start", "top", "top-end", "bottom-start", "bottom", "bottom-end", "left-start", "left", "left-end", "right-start", "right", "right-end"], "default": "top-start", "help": "Defines the tab position. Default is top-start. Possible values:\n• top-start: Top left.\n• top: Top centered.\n• top-end: Top right.\n• bottom-start: Bottom left.\n• bottom: Bottom, centered.\n• bottom-end: Bottom right.\n• left-start: Left top.\n• left: Left, centered.\n• left-end: Left bottom.\n• right-start: Right top.\n• right: Right, centered.\n• right-end: Right bottom.", "type": "|  'top-start'\n    |  'top'\n    |  'top-end'\n    |  'bottom-start'\n    |  'bottom'\n    |  'bottom-end'\n    |  'left-start'\n    |  'left'\n    |  'left-end'\n    |  'right-start'\n    |  'right'\n    |  'right-end'", "name": "placement", "key": "mdui_placement"}, {"kind": "boolean", "options": [], "default": "false", "help": "If set, the tabs will fill the width of their parent element.", "type": "boolean", "name": "full-width", "key": "mdui_full_width"}], "slots": ["(default)", "panel"], "events": ["change"]};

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
