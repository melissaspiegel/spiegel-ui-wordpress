
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-snackbar", "title": "MDUI Snackbar", "tag": "mdui-snackbar", "attributes": {"label": {"type": "string", "default": ""}, "mdui_open": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_action": {"type": "string", "default": ""}, "mdui_action_loading": {"type": "string", "default": ""}, "mdui_closeable": {"type": "string", "default": ""}, "mdui_close_icon": {"type": "string", "default": ""}, "mdui_message_line": {"type": "string", "default": ""}, "mdui_auto_close_delay": {"type": "string", "default": ""}, "mdui_close_on_outside_click": {"type": "string", "default": ""}, "mdui_mobile": {"type": "string", "default": ""}}, "fields": [{"kind": "boolean", "options": [], "default": "false", "help": "Opens the Snackbar.", "type": "boolean", "name": "open", "key": "mdui_open"}, {"kind": "select", "options": ["top", "top-start", "top-end", "bottom", "bottom-start", "bottom-end"], "default": "bottom", "help": "Snackbar placement. Default is bottom. Possible values:\n• top: Top center.\n• top-start: Top left.\n• top-end: Top right.\n• bottom: Bottom center.\n• bottom-start: Bottom left.\n• bottom-end: Bottom right.", "type": "|  'top'\n    |  'top-start'\n    |  'top-end'\n    |  'bottom'\n    |  'bottom-start'\n    |  'bottom-end'", "name": "placement", "key": "mdui_placement"}, {"kind": "text", "options": [], "default": "", "help": "Text for the action button. Alternatively, use slot=\"action\".", "type": "string | undefined", "name": "action", "key": "mdui_action"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the action button is in a loading state.", "type": "boolean", "name": "action-loading", "key": "mdui_action_loading"}, {"kind": "boolean", "options": [], "default": "false", "help": "Shows a close button on the right.", "type": "boolean", "name": "closeable", "key": "mdui_closeable"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the close button. Alternatively, use slot=\"close-icon\".", "type": "string | undefined", "name": "close-icon", "key": "mdui_close_icon"}, {"kind": "text", "options": [], "default": "", "help": "Maximum lines for message text. Default is unlimited. Possible values:\n• 1: Single line.\n• 2: Two lines.", "type": "|  1\n    |  2 | undefined", "name": "message-line", "key": "mdui_message_line"}, {"kind": "number", "options": [], "default": "5000", "help": "Automatically closes the Snackbar after the given delay (in milliseconds). Set to 0 to disable auto-close. Default is 5000.", "type": "number", "name": "auto-close-delay", "key": "mdui_auto_close_delay"}, {"kind": "boolean", "options": [], "default": "false", "help": "Closes the Snackbar when the user clicks or touches outside it.", "type": "boolean", "name": "close-on-outside-click", "key": "mdui_close_on_outside_click"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "mobile", "key": "mdui_mobile"}], "groups": [], "slots": ["(default)", "action", "close-button", "close-icon"], "events": ["open", "opened", "close", "closed", "action-click"]};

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

    function effectiveValue(field, attrs) {
        const current = attrs[field.key] ?? '';
        return current === '' ? (field.default || '') : String(current);
    }

    function visible(field, attrs) {
        if (field.hidden) return false;
        return (field.visibleWhen || []).every(rule => {
            const source = config.fields.find(candidate => candidate.name === rule.field);
            if (!source) return false;
            const value = effectiveValue(source, attrs);
            switch (rule.operator) {
                case 'empty': return value.trim() === '';
                case 'notEmpty': return value.trim() !== '';
                case 'equals': return value === String(rule.value);
                case 'notEquals': return value !== String(rule.value);
                default: return false;
            }
        });
    }

    function propertyPanels(attrs, setAttributes) {
        const seen = new Set();
        const panels = [];
        const fields = config.fields.filter(field => visible(field, attrs));
        for (const group of config.groups || []) {
            const children = (group.fields || [])
                .map(name => fields.find(field => field.name === name))
                .filter(field => field && !seen.has(field.name))
                .map(field => {
                    seen.add(field.name);
                    return control(field, attrs, setAttributes);
                });
            if (children.length) {
                panels.push(el(PanelBody, {
                    key: group.id, title: group.title, initialOpen: !!group.initialOpen
                }, ...children));
            }
        }
        const ungrouped = fields.filter(field => !seen.has(field.name));
        if (ungrouped.length) {
            panels.push(el(PanelBody, {
                key: 'ungrouped',
                title: (config.groups || []).length ? 'Other MDUI attributes' : 'MDUI attributes',
                initialOpen: !(config.groups || []).length
            }, ...ungrouped.map(field => control(field, attrs, setAttributes))));
        }
        return panels;
    }

    function control(field, attrs, setAttributes) {
        const current = attrs[field.key] ?? '';
        const effective = current === '' ? field.default : current;
        const change = (value) => setAttributes({ [field.key]: String(value) });
        const common = {
            key: field.key,
            label: field.label || field.name,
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
            placeholder: field.placeholder || field.default || undefined,
            onChange: change
        });
    }

    registerBlockType(config.name, {
        title: config.title,
        category: 'spiegel-ui',
        attributes: config.attributes,

        edit({ attributes, setAttributes }) {
            const blockProps = useBlockProps();
            const panels = propertyPanels(attributes, setAttributes);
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
                    ...panels,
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
