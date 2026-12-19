
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-top-app-bar", "title": "MDUI Top App Bar", "tag": "mdui-top-app-bar", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_hide": {"type": "string", "default": ""}, "mdui_shrink": {"type": "string", "default": ""}, "mdui_scroll_behavior": {"type": "string", "default": ""}, "mdui_scrolling": {"type": "string", "default": ""}, "mdui_scroll_target": {"type": "string", "default": ""}, "mdui_scroll_threshold": {"type": "string", "default": ""}, "mdui_order": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["center-aligned", "small", "medium", "large"], "default": "small", "help": "Defines the top app bar variant. Default is small. Possible values:\n• center-aligned: A small app bar with a centered title.\n• small: Small app bar.\n• medium: Medium-sized app bar.\n• large: Large-sized app bar.", "type": "|  'center-aligned'\n    |  'small'\n    |  'medium'\n    |  'large'", "name": "variant", "key": "mdui_variant"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the top app bar is hidden.", "type": "boolean", "name": "hide", "key": "mdui_hide"}, {"kind": "boolean", "options": [], "default": "false", "help": "Shrinks the app bar to the small variant. Only applies to medium or large variants.", "type": "boolean", "name": "shrink", "key": "mdui_shrink"}, {"kind": "select", "options": ["hide", "shrink", "elevate"], "default": "", "help": "Defines the scroll behavior. Multiple space-separated values are accepted. Possible values:\n• hide: Hides when scrolling.\n• shrink: Shrinks when scrolling (for medium to large app bars).\n• elevate: Increases elevation when scrolling.", "type": "'hide' | 'shrink' | 'elevate' | undefined", "name": "scroll-behavior", "key": "mdui_scroll_behavior"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "scrolling", "key": "mdui_scrolling"}, {"kind": "text", "options": [], "default": "", "help": "The element to watch for scroll events. Accepts a CSS selector, a DOM element, or a [JQ object](/en/docs/2/functions/jq). Defaults to window.", "type": "string | HTMLElement | JQ<HTMLElement> | undefined", "name": "scroll-target", "key": "mdui_scroll_target"}, {"kind": "number", "options": [], "default": "", "help": "The scroll distance (in pixels) required to trigger the scroll behavior.", "type": "number | undefined", "name": "scroll-threshold", "key": "mdui_scroll_threshold"}, {"kind": "number", "options": [], "default": "", "help": "Specifies the layout order within the [<mdui-layout>](/en/docs/2/components/layout) component. Items are sorted in ascending order. The default value is 0.", "type": "number | undefined", "name": "order", "key": "mdui_order"}], "groups": [], "slots": ["(default)"], "events": ["show", "shown", "hide", "hidden"]};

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
