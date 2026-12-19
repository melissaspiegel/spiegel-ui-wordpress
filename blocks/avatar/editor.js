
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-avatar", "title": "MDUI Avatar", "tag": "mdui-avatar", "attributes": {"label": {"type": "string", "default": ""}, "mdui_src": {"type": "string", "default": ""}, "mdui_fit": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_label": {"type": "string", "default": ""}}, "fields": [{"kind": "text", "options": [], "default": "", "help": "URL of the avatar image.", "type": "string | undefined", "name": "src", "key": "mdui_src"}, {"kind": "select", "options": ["contain", "cover", "fill", "none", "scale-down"], "default": "", "help": "Image resizing method, similar to the CSS [object-fit](https://developer.mozilla.org/en-US/docs/Web/CSS/object-fit) property. Possible values:\n• contain: Scales the image to fit within the box while preserving aspect ratio. The image will be \"letterboxed\" if the aspect ratios do not match.\n• cover: Scales the image to fill the box while preserving aspect ratio. The image will be clipped if the aspect ratios do not match.\n• fill: Default. Scales the image to fill the box; the image may be stretched if aspect ratios do not match.\n• none: No resizing.\n• scale-down: Scales the image down to fit. Behaves like none or contain, whichever results in the smaller image.", "type": "|  'contain'\n    |  'cover'\n    |  'fill'\n    |  'none'\n    |  'scale-down' | undefined", "name": "fit", "key": "mdui_fit"}, {"kind": "text", "options": [], "default": "", "help": "The Material Icons name for the avatar.", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Text description of the avatar.", "type": "string | undefined", "name": "label", "key": "mdui_label"}], "slots": ["(default)"], "events": []};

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
