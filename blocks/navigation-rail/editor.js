
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-navigation-rail", "title": "MDUI Navigation Rail", "tag": "mdui-navigation-rail", "attributes": {"label": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_alignment": {"type": "string", "default": ""}, "mdui_contained": {"type": "string", "default": ""}, "mdui_divider": {"type": "string", "default": ""}, "mdui_order": {"type": "string", "default": ""}}, "fields": [{"kind": "text", "options": [], "default": "", "help": "The value of the selected <mdui-navigation-rail-item>.", "type": "string | undefined", "name": "value", "key": "mdui_value"}, {"kind": "select", "options": ["left", "right"], "default": "left", "help": "Sets the navigation rail's position. Possible values:\n• left: Displays on the left.\n• right: Displays on the right.", "type": "|  'left'\n    |  'right'", "name": "placement", "key": "mdui_placement"}, {"kind": "select", "options": ["start", "center", "end"], "default": "start", "help": "Sets the alignment of <mdui-navigation-rail-item> elements. Possible values:\n• start: Aligns to the top.\n• center: Aligns to the center.\n• end: Aligns to the bottom.", "type": "|  'start'\n    |  'center'\n    |  'end'", "name": "alignment", "key": "mdui_alignment"}, {"kind": "boolean", "options": [], "default": "false", "help": "By default, the navigation rail is positioned relative to the body element. If set, it is positioned relative to its parent element.\n\nNote: You must manually set position: relative; on the parent element when this attribute is set.", "type": "boolean", "name": "contained", "key": "mdui_contained"}, {"kind": "boolean", "options": [], "default": "false", "help": "Adds a divider between the navigation rail and the page content.", "type": "boolean", "name": "divider", "key": "mdui_divider"}, {"kind": "number", "options": [], "default": "", "help": "Specifies the layout order within the [<mdui-layout>](/en/docs/2/components/layout) component. Items are sorted in ascending order. The default value is 0.", "type": "number | undefined", "name": "order", "key": "mdui_order"}], "slots": ["(default)", "top", "bottom"], "events": ["change"]};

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
