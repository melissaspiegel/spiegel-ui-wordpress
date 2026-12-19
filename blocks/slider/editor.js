
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-slider", "title": "MDUI Slider", "tag": "mdui-slider", "attributes": {"label": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}, "mdui_min": {"type": "string", "default": ""}, "mdui_max": {"type": "string", "default": ""}, "mdui_step": {"type": "string", "default": ""}, "mdui_tickmarks": {"type": "string", "default": ""}, "mdui_nolabel": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}}, "fields": [{"kind": "number", "options": [], "default": "0", "help": "The value of the slider, which is submitted with form data.", "type": "number", "name": "value", "key": "mdui_value"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible"}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}, {"kind": "number", "options": [], "default": "0", "help": "Specifies the minimum value. Default is 0.", "type": "number", "name": "min", "key": "mdui_min"}, {"kind": "number", "options": [], "default": "100", "help": "Specifies the maximum value. Default is 100.", "type": "number", "name": "max", "key": "mdui_max"}, {"kind": "number", "options": [], "default": "1", "help": "Specifies the step interval. Default is 1.", "type": "number", "name": "step", "key": "mdui_step"}, {"kind": "boolean", "options": [], "default": "false", "help": "Adds tickmarks to the slider.", "type": "boolean", "name": "tickmarks", "key": "mdui_tickmarks"}, {"kind": "boolean", "options": [], "default": "false", "help": "Hides the value label.", "type": "boolean", "name": "nolabel", "key": "mdui_nolabel"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the slider.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "text", "options": [], "default": "", "help": "Associates the slider with a <form> element. Set this to the id of a <form> in the same document. If omitted, the slider uses its parent <form>, if any.\n\nThis lets the slider work with any form in the document, not just the one it is nested in.", "type": "string | undefined", "name": "form", "key": "mdui_form"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the slider's name, which is submitted with form data.", "type": "string", "name": "name", "key": "mdui_name"}], "slots": [], "events": ["focus", "blur", "change", "input", "invalid", "keydown"]};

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
