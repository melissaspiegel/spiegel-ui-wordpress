
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-chip", "title": "MDUI Chip", "tag": "mdui-chip", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_elevated": {"type": "string", "default": ""}, "mdui_selectable": {"type": "string", "default": ""}, "mdui_selected": {"type": "string", "default": ""}, "mdui_deletable": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_selected_icon": {"type": "string", "default": ""}, "mdui_end_icon": {"type": "string", "default": ""}, "mdui_delete_icon": {"type": "string", "default": ""}, "mdui_href": {"type": "string", "default": ""}, "mdui_download": {"type": "string", "default": ""}, "mdui_target": {"type": "string", "default": ""}, "mdui_rel": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_loading": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_type": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_formaction": {"type": "string", "default": ""}, "mdui_formenctype": {"type": "string", "default": ""}, "mdui_formmethod": {"type": "string", "default": ""}, "mdui_formnovalidate": {"type": "string", "default": ""}, "mdui_formtarget": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["assist", "filter", "input", "suggestion"], "default": "assist", "help": "Defines the chip variant. Possible values:\n• assist: Shows contextual actions, such as sharing or favoriting on a meal-ordering page.\n• filter: Filters content, such as search results.\n• input: Represents user input, such as contacts in Gmail's 'To' field.\n• suggestion: Shows dynamic suggestions that help users act more quickly, such as message suggestions in a chat app.", "type": "|  'assist'\n    |  'filter'\n    |  'input'\n    |  'suggestion'", "name": "variant", "key": "mdui_variant"}, {"kind": "boolean", "options": [], "default": "false", "help": "Adds a shadow to the chip.", "type": "boolean", "name": "elevated", "key": "mdui_elevated"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the chip selectable.", "type": "boolean", "name": "selectable", "key": "mdui_selectable"}, {"kind": "boolean", "options": [], "default": "false", "help": "Marks the chip as selected.", "type": "boolean", "name": "selected", "key": "mdui_selected"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the chip deletable. If set, a delete icon appears on the right.", "type": "boolean", "name": "deletable", "key": "mdui_deletable"}, {"kind": "text", "options": [], "default": "", "help": "Sets the Material Icons name for the left icon. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Sets the Material Icons name for the left icon when selected. Alternatively, use slot=\"selected-icon\".", "type": "string | undefined", "name": "selected-icon", "key": "mdui_selected_icon"}, {"kind": "text", "options": [], "default": "", "help": "Sets the Material Icons name for the right icon. Alternatively, use slot=\"end-icon\".", "type": "string | undefined", "name": "end-icon", "key": "mdui_end_icon"}, {"kind": "text", "options": [], "default": "", "help": "Sets the Material Icons name for the delete icon when deletable. Alternatively, use slot=\"delete-icon\".", "type": "string | undefined", "name": "delete-icon", "key": "mdui_delete_icon"}, {"kind": "text", "options": [], "default": "", "help": "The URL for the link. When set, the component renders as an <a> element and supports link-related attributes.", "type": "string", "name": "href", "key": "mdui_href"}, {"kind": "text", "options": [], "default": "", "help": "Downloads the linked URL.\n\nNote: Only available when href is specified.", "type": "string", "name": "download", "key": "mdui_download"}, {"kind": "select", "options": ["_blank", "_parent", "_self", "_top"], "default": "", "help": "Controls where the linked URL opens. Possible values:\n• _blank: Opens in a new tab or window.\n• _parent: Opens in the parent browsing context, or _self if there is no parent.\n• _self: Opens in the current browsing context (default).\n• _top: Opens in the topmost browsing context, or _self if there are no ancestors.\n\nNote: Only available when href is specified.", "type": "|  '_blank'\n      |  '_parent'\n      |  '_self'\n      |  '_top'", "name": "target", "key": "mdui_target"}, {"kind": "select", "options": ["alternate", "author", "bookmark", "external", "help", "license", "me", "next", "nofollow", "noreferrer", "opener", "prev", "search", "tag"], "default": "", "help": "Specifies the relationship of the linked URL as space-separated link types. Possible values:\n• alternate: An alternate version of the current document.\n• author: The author of the current document or article.\n• bookmark: The permalink for the nearest ancestor section.\n• external: The referenced document is not part of the same site as the current document.\n• help: A link to context-sensitive help.\n• license: Content covered by the copyright license described by the referenced document.\n• me: Links to content owned by the current document's author.\n• next: The next document in the series.\n• nofollow: Not endorsed by the original author or publisher.\n• noreferrer: Prevents the Referer header from being sent. Same effect as noopener.\n• opener: Creates an auxiliary browsing context if the hyperlink would otherwise create a top-level browsing context that is not an auxiliary one (i.e., when target=\"_blank\").\n• prev: The previous document in the series.\n• search: Links to a resource that can be used to search through the current document and its related pages.\n• tag: Marks the current document with the given tag.\n\nNote: Only available when href is specified.", "type": "|  'alternate'\n      |  'author'\n      |  'bookmark'\n      |  'external'\n      |  'help'\n      |  'license'\n      |  'me'\n      |  'next'\n      |  'nofollow'\n      |  'noreferrer'\n      |  'opener'\n      |  'prev'\n      |  'search'\n      |  'tag'", "name": "rel", "key": "mdui_rel"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused", "hidden": true}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible", "hidden": true}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the element.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Indicates that the element is in a loading state.", "type": "boolean", "name": "loading", "key": "mdui_loading"}, {"kind": "text", "options": [], "default": "", "help": "The button name submitted with form data.\n\nNote: Only available when href is not specified.", "type": "string", "name": "name", "key": "mdui_name"}, {"kind": "text", "options": [], "default": "", "help": "The button value submitted with form data.\n\nNote: Only available when href is not specified.", "type": "string", "name": "value", "key": "mdui_value"}, {"kind": "select", "options": ["submit", "reset", "button"], "default": "button", "help": "Specifies the button's default action. Default: button. Possible values:\n• submit: Submits the form data to the server.\n• reset: Restores all controls to their initial values.\n• button: Does nothing by default.\n\nNote: Only available when href is not specified.", "type": "|  'submit'\n    |  'reset'\n    |  'button'", "name": "type", "key": "mdui_type"}, {"kind": "text", "options": [], "default": "", "help": "Associates the button with a <form> element. Set this to the id of a <form> in the same document. If omitted, the button uses its parent <form>, if any.\n\nThis lets the button target any form in the document, not just the one it is nested in.\n\nNote: Only available when href is not specified.", "type": "string | undefined", "name": "form", "key": "mdui_form"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the URL that processes the button's submitted information. Overrides the action attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "string | undefined", "name": "formaction", "key": "mdui_formaction"}, {"kind": "select", "options": ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"], "default": "", "help": "Specifies how to encode the form data. Possible values:\n• application/x-www-form-urlencoded: Default when the attribute is omitted.\n• multipart/form-data: Used for <input> elements with type=\"file\".\n• text/plain: Useful for debugging, but not for actual form submissions.\n\nOverrides the enctype attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  'application/x-www-form-urlencoded'\n    |  'multipart/form-data'\n    |  'text/plain' | undefined", "name": "formenctype", "key": "mdui_formenctype"}, {"kind": "select", "options": ["post", "get"], "default": "", "help": "Specifies the HTTP method for form submission. Possible values:\n• post: Sends the form data in the request body.\n• get: Appends the form data to the action URL.\n\nOverrides the method attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  'post'\n    |  'get' | undefined", "name": "formmethod", "key": "mdui_formmethod"}, {"kind": "boolean", "options": [], "default": "false", "help": "Specifies that the form should not be validated on submission. Overrides the novalidate attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "boolean", "name": "formnovalidate", "key": "mdui_formnovalidate"}, {"kind": "select", "options": ["_self", "_blank", "_parent", "_top"], "default": "", "help": "Specifies where to open the response after form submission. Possible values:\n• _self: Current browsing context (default).\n• _blank: New tab or window.\n• _parent: Parent browsing context, or _self if there is no parent.\n• _top: Topmost browsing context, or _self if there are no ancestors.\n\nOverrides the target attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  '_self'\n    |  '_blank'\n    |  '_parent'\n    |  '_top' | undefined", "name": "formtarget", "key": "mdui_formtarget"}], "groups": [], "slots": ["(default)", "icon", "end-icon", "selected-icon", "delete-icon"], "events": ["focus", "blur", "invalid", "change", "delete", "keydown"]};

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
