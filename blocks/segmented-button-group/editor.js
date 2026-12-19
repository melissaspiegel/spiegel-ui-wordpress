
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-segmented-button-group", "title": "MDUI Segmented Button Group", "tag": "mdui-segmented-button-group", "attributes": {"label": {"type": "string", "default": ""}, "mdui_full_width": {"type": "string", "default": ""}, "mdui_selects": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_required": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}}, "fields": [{"kind": "boolean", "options": [], "default": "false", "help": "If set, the segmented button group expands to fill the width of its container.", "type": "boolean", "name": "full-width", "key": "mdui_full_width"}, {"kind": "select", "options": ["single", "multiple"], "default": "", "help": "Controls whether the segmented button group can be selected. By default, it is not selectable. Possible values:\n• single: Only one can be selected.\n• multiple: Multiple selections are allowed.", "type": "|  'single'\n    |  'multiple' | undefined", "name": "selects", "key": "mdui_selects"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the segmented button group.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Requires a selection when the form is submitted.", "type": "boolean", "name": "required", "key": "mdui_required"}, {"kind": "text", "options": [], "default": "", "help": "Associates the segmented button group with a <form> element. Set this to the id of a <form> in the same document. If omitted, the segmented button group uses its parent <form>, if any.\n\nThis lets the segmented button group work with any form in the document, not just the one it is nested in.", "type": "string | undefined", "name": "form", "key": "mdui_form"}, {"kind": "text", "options": [], "default": "", "help": "The name of the segmented button group, which is submitted with form data.", "type": "string", "name": "name", "key": "mdui_name"}, {"kind": "text", "options": [], "default": "", "help": "The value of the selected <mdui-segmented-button>. This value is submitted with form data.\n\nNote: The HTML attribute always accepts a string and can only be used as an initial value when selects=\"single\". The JavaScript property is a string when selects=\"single\" and an array of strings when selects=\"multiple\". When selects=\"multiple\", update the JavaScript property to change this value.", "type": "string | string[]", "name": "value", "key": "mdui_value"}], "groups": [], "slots": ["(default)"], "events": ["change", "invalid"]};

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
