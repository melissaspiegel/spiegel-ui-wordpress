
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-select", "title": "MDUI Select", "tag": "mdui-select", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_multiple": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_label": {"type": "string", "default": ""}, "mdui_placeholder": {"type": "string", "default": ""}, "mdui_helper": {"type": "string", "default": ""}, "mdui_clearable": {"type": "string", "default": ""}, "mdui_clear_icon": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_end_aligned": {"type": "string", "default": ""}, "mdui_prefix": {"type": "string", "default": ""}, "mdui_suffix": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_end_icon": {"type": "string", "default": ""}, "mdui_error_icon": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_readonly": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_required": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["filled", "outlined"], "default": "filled", "help": "Defines the select variant. Possible values:\n• filled: Solid background with strong visual emphasis.\n• outlined: Bordered with lighter visual emphasis.", "type": "|  'filled'\n    |  'outlined'", "name": "variant", "key": "mdui_variant"}, {"kind": "boolean", "options": [], "default": "false", "help": "Enables multiple selections.", "type": "boolean", "name": "multiple", "key": "mdui_multiple"}, {"kind": "text", "options": [], "default": "", "help": "Name of the select, which is submitted with form data.", "type": "string", "name": "name", "key": "mdui_name"}, {"kind": "text", "options": [], "default": "", "help": "Value of the select, which is submitted with form data.\n\nIf multiple is not set, the value is a string; otherwise, it is an array of strings. HTML attributes can only set string values; array values must be set via the JavaScript property.", "type": "string | string[]", "name": "value", "key": "mdui_value"}, {"kind": "text", "options": [], "default": "", "help": "Label text.", "type": "string | undefined", "name": "label", "key": "mdui_label"}, {"kind": "text", "options": [], "default": "", "help": "Placeholder text.", "type": "string | undefined", "name": "placeholder", "key": "mdui_placeholder"}, {"kind": "text", "options": [], "default": "", "help": "Helper text displayed below the select. Alternatively, use slot=\"helper\".", "type": "string | undefined", "name": "helper", "key": "mdui_helper"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the select clearable.", "type": "boolean", "name": "clearable", "key": "mdui_clearable"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the clear button displayed on the right when clearable. Alternatively, use slot=\"clear-icon\".", "type": "string | undefined", "name": "clear-icon", "key": "mdui_clear_icon"}, {"kind": "select", "options": ["auto", "bottom", "top"], "default": "auto", "help": "Select placement. Possible values:\n• auto: Automatically determined.\n• bottom: Below the input.\n• top: Above the input.", "type": "|  'auto'\n    |  'bottom'\n    |  'top'", "name": "placement", "key": "mdui_placement"}, {"kind": "boolean", "options": [], "default": "false", "help": "Aligns text to the right.", "type": "boolean", "name": "end-aligned", "key": "mdui_end_aligned"}, {"kind": "text", "options": [], "default": "", "help": "Prefix text of the select. Displayed only when the select is focused or has a value. Alternatively, use slot=\"prefix\".", "type": "string", "name": "prefix", "key": "mdui_prefix"}, {"kind": "text", "options": [], "default": "", "help": "Suffix text of the select. Displayed only when the select is focused or has a value. Alternatively, use slot=\"suffix\".", "type": "string | undefined", "name": "suffix", "key": "mdui_suffix"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the prefix icon. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the suffix icon. Alternatively, use slot=\"end-icon\".", "type": "string | undefined", "name": "end-icon", "key": "mdui_end_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name displayed on the right when form field validation fails. Alternatively, use slot=\"error-icon\".", "type": "string | undefined", "name": "error-icon", "key": "mdui_error_icon"}, {"kind": "text", "options": [], "default": "", "help": "Associates the select with a <form> element. Set this to the id of a <form> in the same document. If omitted, the select uses its parent <form>, if any.\n\nThis lets the select work with any form in the document, not just the one it is nested in.", "type": "string | undefined", "name": "form", "key": "mdui_form"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the select read-only.", "type": "boolean", "name": "readonly", "key": "mdui_readonly"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the select.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Requires a selection when the form is submitted.", "type": "boolean", "name": "required", "key": "mdui_required"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused", "hidden": true}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible", "hidden": true}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}], "groups": [], "slots": ["(default)", "icon", "end-icon", "error-icon", "prefix", "suffix", "clear-button", "clear-icon", "helper"], "events": ["focus", "blur", "change", "invalid", "clear", "keydown"]};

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
