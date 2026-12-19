
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-tooltip", "title": "MDUI Tooltip", "tag": "mdui-tooltip", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_open_delay": {"type": "string", "default": ""}, "mdui_close_delay": {"type": "string", "default": ""}, "mdui_headline": {"type": "string", "default": ""}, "mdui_content": {"type": "string", "default": ""}, "mdui_trigger": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_open": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["plain", "rich"], "default": "plain", "help": "Defines the tooltip variant. Default is plain. Possible values:\n• plain: For simple, single-line text.\n• rich: For tooltips with a title, body text, and action buttons.", "type": "|  'plain'\n    |  'rich'", "name": "variant", "key": "mdui_variant"}, {"kind": "select", "options": ["auto", "top-left", "top-start", "top", "top-end", "top-right", "bottom-left", "bottom-start", "bottom", "bottom-end", "bottom-right", "left-start", "left", "left-end", "right-start", "right", "right-end"], "default": "auto", "help": "Sets the tooltip position. Default is auto. Possible values:\n• auto: Automatically determined. For variant=\"plain\", prefers top; for variant=\"rich\", prefers bottom-right.\n• top-left: Top left.\n• top-start: Top start.\n• top: Top center.\n• top-end: Top end.\n• top-right: Top right.\n• bottom-left: Bottom left.\n• bottom-start: Bottom start.\n• bottom: Bottom center.\n• bottom-end: Bottom end.\n• bottom-right: Bottom right.\n• left-start: Left start.\n• left: Left center.\n• left-end: Left end.\n• right-start: Right start.\n• right: Right center.\n• right-end: Right end.", "type": "|  'auto'\n    |  'top-left'\n    |  'top-start'\n    |  'top'\n    |  'top-end'\n    |  'top-right'\n    |  'bottom-left'\n    |  'bottom-start'\n    |  'bottom'\n    |  'bottom-end'\n    |  'bottom-right'\n    |  'left-start'\n    |  'left'\n    |  'left-end'\n    |  'right-start'\n    |  'right'\n    |  'right-end'", "name": "placement", "key": "mdui_placement"}, {"kind": "number", "options": [], "default": "150", "help": "The delay (in milliseconds) before the tooltip appears on hover.", "type": "number", "name": "open-delay", "key": "mdui_open_delay"}, {"kind": "number", "options": [], "default": "150", "help": "The delay (in milliseconds) before the tooltip disappears on hover.", "type": "number", "name": "close-delay", "key": "mdui_close_delay"}, {"kind": "text", "options": [], "default": "", "help": "Sets the tooltip title. Only applies when variant=\"rich\". Alternatively, use slot=\"headline\".", "type": "string | undefined", "name": "headline", "key": "mdui_headline"}, {"kind": "text", "options": [], "default": "", "help": "Sets the tooltip content. Alternatively, use slot=\"content\".", "type": "string | undefined", "name": "content", "key": "mdui_content"}, {"kind": "text", "options": [], "default": "hover focus", "help": "Defines how the tooltip opens. Multiple space-separated values are supported. Possible values:\n• click: Triggers on click.\n• hover: Triggers on mouse hover.\n• focus: Triggers on focus.\n• manual: Can only be opened and closed programmatically; no other trigger methods can be specified.", "type": "|  'click'\n    |  'hover'\n    |  'focus'\n    |  'manual'\n    | string", "name": "trigger", "key": "mdui_trigger"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the tooltip.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Opens the tooltip.", "type": "boolean", "name": "open", "key": "mdui_open"}], "groups": [], "slots": ["(default)", "headline", "content", "action"], "events": ["open", "opened", "close", "closed"]};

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
