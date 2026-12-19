
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-dropdown", "title": "MDUI Dropdown", "tag": "mdui-dropdown", "attributes": {"label": {"type": "string", "default": ""}, "mdui_open": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_trigger": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_stay_open_on_click": {"type": "string", "default": ""}, "mdui_open_delay": {"type": "string", "default": ""}, "mdui_close_delay": {"type": "string", "default": ""}, "mdui_open_on_pointer": {"type": "string", "default": ""}}, "fields": [{"kind": "boolean", "options": [], "default": "false", "help": "Opens the dropdown.", "type": "boolean", "name": "open", "key": "mdui_open"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the dropdown.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "text", "options": [], "default": "click", "help": "Defines how the dropdown opens. Multiple space-separated values are supported. Possible values:\n• click: Triggers on click.\n• hover: Triggers on mouse hover.\n• focus: Triggers on focus.\n• contextmenu: Triggers on right-click or long press.\n• manual: If used, the dropdown can only be opened and closed programmatically, and no other trigger methods can be specified.", "type": "|  'click'\n    |  'hover'\n    |  'focus'\n    |  'contextmenu'\n    |  'manual'\n    | string", "name": "trigger", "key": "mdui_trigger"}, {"kind": "select", "options": ["auto", "top-start", "top", "top-end", "bottom-start", "bottom", "bottom-end", "left-start", "left", "left-end", "right-start", "right", "right-end"], "default": "auto", "help": "Sets the dropdown position. Possible values:\n• auto: Automatically determined.\n• top-start: Above and left-aligned.\n• top: Above and centered.\n• top-end: Above and right-aligned.\n• bottom-start: Below and left-aligned.\n• bottom: Below and centered.\n• bottom-end: Below and right-aligned.\n• left-start: Left and top-aligned.\n• left: Left and centered.\n• left-end: Left and bottom-aligned.\n• right-start: Right and top-aligned.\n• right: Right and centered.\n• right-end: Right and bottom-aligned.", "type": "|  'auto'\n    |  'top-start'\n    |  'top'\n    |  'top-end'\n    |  'bottom-start'\n    |  'bottom'\n    |  'bottom-end'\n    |  'left-start'\n    |  'left'\n    |  'left-end'\n    |  'right-start'\n    |  'right'\n    |  'right-end'", "name": "placement", "key": "mdui_placement"}, {"kind": "boolean", "options": [], "default": "false", "help": "Prevents the dropdown from closing when a [<mdui-menu-item>](/en/docs/2/components/menu#menu-item-api) is clicked.", "type": "boolean", "name": "stay-open-on-click", "key": "mdui_stay_open_on_click"}, {"kind": "number", "options": [], "default": "150", "help": "Sets the delay (in ms) for opening the dropdown on hover.", "type": "number", "name": "open-delay", "key": "mdui_open_delay"}, {"kind": "number", "options": [], "default": "150", "help": "Sets the delay (in ms) for closing the dropdown on hover.", "type": "number", "name": "close-delay", "key": "mdui_close_delay"}, {"kind": "boolean", "options": [], "default": "false", "help": "Opens the dropdown at the pointer position. This is typically used for context menus.", "type": "boolean", "name": "open-on-pointer", "key": "mdui_open_on_pointer"}], "slots": ["(default)", "trigger"], "events": ["open", "opened", "close", "closed"]};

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
