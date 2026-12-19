
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-button", "title": "MDUI Button", "tag": "mdui-button", "attributes": {"label": {"type": "string", "default": "Click me"}, "mdui_variant": {"type": "string", "default": "filled"}, "mdui_full_width": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_end_icon": {"type": "string", "default": ""}, "mdui_href": {"type": "string", "default": ""}, "mdui_download": {"type": "string", "default": ""}, "mdui_target": {"type": "string", "default": ""}, "mdui_rel": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_loading": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_type": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_formaction": {"type": "string", "default": ""}, "mdui_formenctype": {"type": "string", "default": ""}, "mdui_formmethod": {"type": "string", "default": ""}, "mdui_formnovalidate": {"type": "string", "default": ""}, "mdui_formtarget": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["elevated", "filled", "tonal", "outlined", "text"], "default": "filled", "help": "Choose the visual emphasis of the button.", "type": "|  'elevated'\n    |  'filled'\n    |  'tonal'\n    |  'outlined'\n    |  'text'", "name": "variant", "key": "mdui_variant", "label": "Button variant"}, {"kind": "boolean", "options": [], "default": "false", "help": "If set, the button expands to fill the width of its container.", "type": "boolean", "name": "full-width", "key": "mdui_full_width", "label": "Full width"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the Material Icons name on the left. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon", "label": "Leading icon", "placeholder": "search"}, {"kind": "text", "options": [], "default": "", "help": "Specifies the Material Icons name on the right. Alternatively, use slot=\"end-icon\".", "type": "string | undefined", "name": "end-icon", "key": "mdui_end_icon", "label": "Trailing icon", "placeholder": "arrow_forward"}, {"kind": "text", "options": [], "default": "", "help": "The URL for the link. When set, the component renders as an <a> element and supports link-related attributes.", "type": "string", "name": "href", "key": "mdui_href", "label": "Link URL", "placeholder": "https://example.com"}, {"kind": "text", "options": [], "default": "", "help": "Downloads the linked URL.\n\nNote: Only available when href is specified.", "type": "string", "name": "download", "key": "mdui_download", "label": "Download filename", "visibleWhen": [{"field": "href", "operator": "notEmpty"}]}, {"kind": "select", "options": ["_blank", "_parent", "_self", "_top"], "default": "", "help": "Controls where the linked URL opens. Possible values:\n• _blank: Opens in a new tab or window.\n• _parent: Opens in the parent browsing context, or _self if there is no parent.\n• _self: Opens in the current browsing context (default).\n• _top: Opens in the topmost browsing context, or _self if there are no ancestors.\n\nNote: Only available when href is specified.", "type": "|  '_blank'\n      |  '_parent'\n      |  '_self'\n      |  '_top'", "name": "target", "key": "mdui_target", "label": "Open link in", "visibleWhen": [{"field": "href", "operator": "notEmpty"}]}, {"kind": "text", "options": ["alternate", "author", "bookmark", "external", "help", "license", "me", "next", "nofollow", "noreferrer", "opener", "prev", "search", "tag"], "default": "", "help": "Enter one or more space-separated link relationship tokens.", "type": "|  'alternate'\n      |  'author'\n      |  'bookmark'\n      |  'external'\n      |  'help'\n      |  'license'\n      |  'me'\n      |  'next'\n      |  'nofollow'\n      |  'noreferrer'\n      |  'opener'\n      |  'prev'\n      |  'search'\n      |  'tag'", "name": "rel", "key": "mdui_rel", "label": "Link relationship", "placeholder": "noopener noreferrer", "visibleWhen": [{"field": "href", "operator": "notEmpty"}]}, {"kind": "boolean", "options": [], "default": "false", "help": "Use sparingly; moving focus automatically can disorient keyboard and screen reader users.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus", "label": "Autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused", "hidden": true}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible", "hidden": true}, {"kind": "number", "options": [], "default": "", "help": "Use 0 for natural keyboard order, or -1 for programmatic focus. Avoid positive tab order values.", "type": "number", "name": "tabindex", "key": "mdui_tabindex", "label": "Tab index"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the element.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "Indicates that the element is in a loading state.", "type": "boolean", "name": "loading", "key": "mdui_loading"}, {"kind": "text", "options": [], "default": "", "help": "The button name submitted with form data.\n\nNote: Only available when href is not specified.", "type": "string", "name": "name", "key": "mdui_name", "label": "Form field name", "visibleWhen": [{"field": "href", "operator": "empty"}]}, {"kind": "text", "options": [], "default": "", "help": "The button value submitted with form data.\n\nNote: Only available when href is not specified.", "type": "string", "name": "value", "key": "mdui_value", "label": "Form field value", "visibleWhen": [{"field": "href", "operator": "empty"}]}, {"kind": "select", "options": ["submit", "reset", "button"], "default": "button", "help": "Specifies the button's default action. Default: button. Possible values:\n• submit: Submits the form data to the server.\n• reset: Restores all controls to their initial values.\n• button: Does nothing by default.\n\nNote: Only available when href is not specified.", "type": "|  'submit'\n    |  'reset'\n    |  'button'", "name": "type", "key": "mdui_type", "label": "Button type", "visibleWhen": [{"field": "href", "operator": "empty"}]}, {"kind": "text", "options": [], "default": "", "help": "Associates the button with a <form> element. Set this to the id of a <form> in the same document. If omitted, the button uses its parent <form>, if any.\n\nThis lets the button target any form in the document, not just the one it is nested in.\n\nNote: Only available when href is not specified.", "type": "string | undefined", "name": "form", "key": "mdui_form", "label": "Associated form ID", "visibleWhen": [{"field": "href", "operator": "empty"}]}, {"kind": "text", "options": [], "default": "", "help": "Specifies the URL that processes the button's submitted information. Overrides the action attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "string | undefined", "name": "formaction", "key": "mdui_formaction", "label": "Form action URL", "visibleWhen": [{"field": "href", "operator": "empty"}, {"field": "type", "operator": "equals", "value": "submit"}]}, {"kind": "select", "options": ["application/x-www-form-urlencoded", "multipart/form-data", "text/plain"], "default": "", "help": "Specifies how to encode the form data. Possible values:\n• application/x-www-form-urlencoded: Default when the attribute is omitted.\n• multipart/form-data: Used for <input> elements with type=\"file\".\n• text/plain: Useful for debugging, but not for actual form submissions.\n\nOverrides the enctype attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  'application/x-www-form-urlencoded'\n    |  'multipart/form-data'\n    |  'text/plain' | undefined", "name": "formenctype", "key": "mdui_formenctype", "label": "Form encoding", "visibleWhen": [{"field": "href", "operator": "empty"}, {"field": "type", "operator": "equals", "value": "submit"}]}, {"kind": "select", "options": ["post", "get"], "default": "", "help": "Specifies the HTTP method for form submission. Possible values:\n• post: Sends the form data in the request body.\n• get: Appends the form data to the action URL.\n\nOverrides the method attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  'post'\n    |  'get' | undefined", "name": "formmethod", "key": "mdui_formmethod", "label": "Form method", "visibleWhen": [{"field": "href", "operator": "empty"}, {"field": "type", "operator": "equals", "value": "submit"}]}, {"kind": "boolean", "options": [], "default": "false", "help": "Specifies that the form should not be validated on submission. Overrides the novalidate attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "boolean", "name": "formnovalidate", "key": "mdui_formnovalidate", "label": "Skip form validation", "visibleWhen": [{"field": "href", "operator": "empty"}, {"field": "type", "operator": "equals", "value": "submit"}]}, {"kind": "select", "options": ["_self", "_blank", "_parent", "_top"], "default": "", "help": "Specifies where to open the response after form submission. Possible values:\n• _self: Current browsing context (default).\n• _blank: New tab or window.\n• _parent: Parent browsing context, or _self if there is no parent.\n• _top: Topmost browsing context, or _self if there are no ancestors.\n\nOverrides the target attribute of the button's form owner.\n\nNote: Only available when href is not specified and type=\"submit\".", "type": "|  '_self'\n    |  '_blank'\n    |  '_parent'\n    |  '_top' | undefined", "name": "formtarget", "key": "mdui_formtarget", "label": "Form response target", "visibleWhen": [{"field": "href", "operator": "empty"}, {"field": "type", "operator": "equals", "value": "submit"}]}], "groups": [{"id": "appearance", "title": "Appearance", "initialOpen": true, "fields": ["variant", "full-width"]}, {"id": "icons", "title": "Icons", "initialOpen": false, "fields": ["icon", "end-icon"]}, {"id": "behavior", "title": "Behavior", "initialOpen": true, "fields": ["disabled", "loading", "type"]}, {"id": "link", "title": "Link settings", "initialOpen": false, "fields": ["href", "target", "rel", "download"]}, {"id": "form", "title": "Form settings", "initialOpen": false, "fields": ["name", "value", "form", "formaction", "formenctype", "formmethod", "formnovalidate", "formtarget"]}, {"id": "accessibility", "title": "Focus and keyboard", "initialOpen": false, "fields": ["autofocus", "tabindex"]}], "slots": ["(default)", "icon", "end-icon"], "events": ["focus", "blur", "invalid", "keydown"]};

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
