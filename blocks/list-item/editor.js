
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-list-item", "title": "MDUI List Item", "tag": "mdui-list-item", "attributes": {"label": {"type": "string", "default": ""}, "mdui_headline": {"type": "string", "default": ""}, "mdui_headline_line": {"type": "string", "default": ""}, "mdui_description": {"type": "string", "default": ""}, "mdui_description_line": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_end_icon": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_active": {"type": "string", "default": ""}, "mdui_nonclickable": {"type": "string", "default": ""}, "mdui_rounded": {"type": "string", "default": ""}, "mdui_alignment": {"type": "string", "default": ""}, "mdui_href": {"type": "string", "default": ""}, "mdui_download": {"type": "string", "default": ""}, "mdui_target": {"type": "string", "default": ""}, "mdui_rel": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}}, "fields": [{"kind": "text", "options": [], "default": "", "help": "Main text. Alternatively, use the default slot.", "type": "string | undefined", "name": "headline", "key": "mdui_headline"}, {"kind": "text", "options": [], "default": "", "help": "Maximum number of lines for the main text. Overflow text is truncated. Default is no limit. Possible values:\n• 1: Single-line text that truncates when it overflows.\n• 2: Two-line text that truncates when it overflows.\n• 3: Three-line text that truncates when it overflows.", "type": "|  1\n    |  2\n    |  3 | undefined", "name": "headline-line", "key": "mdui_headline_line"}, {"kind": "text", "options": [], "default": "", "help": "Subtext. Alternatively, use slot=\"description\".", "type": "string | undefined", "name": "description", "key": "mdui_description"}, {"kind": "text", "options": [], "default": "", "help": "Maximum number of lines for the subtext. Overflow text is truncated. Default is no limit. Possible values:\n• 1: Single-line text that truncates when it overflows.\n• 2: Two-line text that truncates when it overflows.\n• 3: Three-line text that truncates when it overflows.", "type": "|  1\n    |  2\n    |  3 | undefined", "name": "description-line", "key": "mdui_description_line"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name on the left. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name on the right. Alternatively, use slot=\"end-icon\".", "type": "string | undefined", "name": "end-icon", "key": "mdui_end_icon"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the list item. It dims the item and disables interactive elements like [<mdui-checkbox>](/en/docs/2/components/checkbox), [<mdui-radio>](/en/docs/2/components/radio), and [<mdui-switch>](/en/docs/2/components/switch).", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Marks the list item as active.", "type": "boolean", "name": "active", "key": "mdui_active"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the list item's default click action, but interactive elements like [<mdui-checkbox>](/en/docs/2/components/checkbox), [<mdui-radio>](/en/docs/2/components/radio), and [<mdui-switch>](/en/docs/2/components/switch) inside it remain functional.", "type": "boolean", "name": "nonclickable", "key": "mdui_nonclickable"}, {"kind": "boolean", "options": [], "default": "false", "help": "Applies a rounded appearance to the list item.", "type": "boolean", "name": "rounded", "key": "mdui_rounded"}, {"kind": "select", "options": ["start", "center", "end"], "default": "center", "help": "Vertical alignment of the list item. Possible values:\n• start: Aligns to the top.\n• center: Aligns to the center.\n• end: Aligns to the bottom.", "type": "|  'start'\n    |  'center'\n    |  'end'", "name": "alignment", "key": "mdui_alignment"}, {"kind": "text", "options": [], "default": "", "help": "The URL for the link. When set, the component renders as an <a> element and supports link-related attributes.", "type": "string", "name": "href", "key": "mdui_href"}, {"kind": "text", "options": [], "default": "", "help": "Downloads the linked URL.\n\nNote: Only available when href is specified.", "type": "string", "name": "download", "key": "mdui_download"}, {"kind": "select", "options": ["_blank", "_parent", "_self", "_top"], "default": "", "help": "Controls where the linked URL opens. Possible values:\n• _blank: Opens in a new tab or window.\n• _parent: Opens in the parent browsing context, or _self if there is no parent.\n• _self: Opens in the current browsing context (default).\n• _top: Opens in the topmost browsing context, or _self if there are no ancestors.\n\nNote: Only available when href is specified.", "type": "|  '_blank'\n      |  '_parent'\n      |  '_self'\n      |  '_top'", "name": "target", "key": "mdui_target"}, {"kind": "select", "options": ["alternate", "author", "bookmark", "external", "help", "license", "me", "next", "nofollow", "noreferrer", "opener", "prev", "search", "tag"], "default": "", "help": "Specifies the relationship of the linked URL as space-separated link types. Possible values:\n• alternate: An alternate version of the current document.\n• author: The author of the current document or article.\n• bookmark: The permalink for the nearest ancestor section.\n• external: The referenced document is not part of the same site as the current document.\n• help: A link to context-sensitive help.\n• license: Content covered by the copyright license described by the referenced document.\n• me: Links to content owned by the current document's author.\n• next: The next document in the series.\n• nofollow: Not endorsed by the original author or publisher.\n• noreferrer: Prevents the Referer header from being sent. Same effect as noopener.\n• opener: Creates a new browsing context when the hyperlink would otherwise open in a top-level context that is not auxiliary (for example, when target=\"_blank\" is specified).\n• prev: The previous document in the series.\n• search: Links to a resource that can be used to search through the current document and its related pages.\n• tag: Marks the current document with the given tag.\n\nNote: Only available when href is specified.", "type": "|  'alternate'\n      |  'author'\n      |  'bookmark'\n      |  'external'\n      |  'help'\n      |  'license'\n      |  'me'\n      |  'next'\n      |  'nofollow'\n      |  'noreferrer'\n      |  'opener'\n      |  'prev'\n      |  'search'\n      |  'tag'", "name": "rel", "key": "mdui_rel"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused", "hidden": true}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible", "hidden": true}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}], "groups": [], "slots": ["(default)", "description", "icon", "end-icon", "custom"], "events": ["focus", "blur", "keydown"]};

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
