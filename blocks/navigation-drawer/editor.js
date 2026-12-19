
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-navigation-drawer", "title": "MDUI Navigation Drawer", "tag": "mdui-navigation-drawer", "attributes": {"label": {"type": "string", "default": ""}, "mdui_open": {"type": "string", "default": ""}, "mdui_modal": {"type": "string", "default": ""}, "mdui_close_on_esc": {"type": "string", "default": ""}, "mdui_close_on_overlay_click": {"type": "string", "default": ""}, "mdui_placement": {"type": "string", "default": ""}, "mdui_contained": {"type": "string", "default": ""}, "mdui_mobile": {"type": "string", "default": ""}, "mdui_order": {"type": "string", "default": ""}}, "fields": [{"kind": "boolean", "options": [], "default": "false", "help": "Opens the navigation drawer.", "type": "boolean", "name": "open", "key": "mdui_open"}, {"kind": "boolean", "options": [], "default": "false", "help": "Displays an overlay when open.\n\nOn narrow devices (screen width < [--mdui-breakpoint-md](/en/docs/2/styles/design-tokens#breakpoint)), the overlay is always displayed.", "type": "boolean", "name": "modal", "key": "mdui_modal"}, {"kind": "boolean", "options": [], "default": "false", "help": "Closes the drawer when the ESC key is pressed and an overlay is present.", "type": "boolean", "name": "close-on-esc", "key": "mdui_close_on_esc"}, {"kind": "boolean", "options": [], "default": "false", "help": "Closes the drawer when the overlay is clicked.", "type": "boolean", "name": "close-on-overlay-click", "key": "mdui_close_on_overlay_click"}, {"kind": "select", "options": ["left", "right"], "default": "left", "help": "Sets the drawer's position. Possible values:\n• left: Displays on the left side.\n• right: Displays on the right side.", "type": "|  'left'\n    |  'right'", "name": "placement", "key": "mdui_placement"}, {"kind": "boolean", "options": [], "default": "false", "help": "By default, the navigation drawer is positioned relative to the body element. If set, it is positioned relative to its parent element.\n\nNote: You must manually set position: relative; overflow: hidden; on the parent element when this attribute is set.", "type": "boolean", "name": "contained", "key": "mdui_contained"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "mobile", "key": "mdui_mobile"}, {"kind": "number", "options": [], "default": "", "help": "Specifies the layout order within the [<mdui-layout>](/en/docs/2/components/layout) component. Items are sorted in ascending order. The default value is 0.", "type": "number | undefined", "name": "order", "key": "mdui_order"}], "groups": [], "slots": ["(default)"], "events": ["open", "opened", "close", "closed", "overlay-click"]};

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
