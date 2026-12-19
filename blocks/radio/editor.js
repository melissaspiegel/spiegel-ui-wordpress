
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-radio", "title": "MDUI Radio", "tag": "mdui-radio", "attributes": {"label": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_checked": {"type": "string", "default": ""}, "mdui_unchecked_icon": {"type": "string", "default": ""}, "mdui_checked_icon": {"type": "string", "default": ""}, "mdui_group_disabled": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}}, "fields": [{"kind": "text", "options": [], "default": "", "help": "Specifies the value of the radio.", "type": "string", "name": "value", "key": "mdui_value"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the radio.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Sets the radio to the checked state.", "type": "boolean", "name": "checked", "key": "mdui_checked"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the Material Icons name for the unchecked state. Alternatively, use slot=\"unchecked-icon\".", "type": "string | undefined", "name": "unchecked-icon", "key": "mdui_unchecked_icon"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the Material Icons name for the checked state. Alternatively, use slot=\"checked-icon\".", "type": "string | undefined", "name": "checked-icon", "key": "mdui_checked_icon"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "group-disabled", "key": "mdui_group_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible"}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}], "slots": ["(default)", "unchecked-icon", "checked-icon"], "events": ["focus", "blur", "change", "keydown"]};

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
