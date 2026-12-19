
(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el, Fragment } = wp.element;
    const { InspectorControls, useBlockProps } = wp.blockEditor;
    const { PanelBody, TextControl, ToggleControl, SelectControl } = wp.components;
    const config = {"name": "spiegel/mdui-text-field", "title": "MDUI Text Field", "tag": "mdui-text-field", "attributes": {"label": {"type": "string", "default": ""}, "mdui_variant": {"type": "string", "default": ""}, "mdui_type": {"type": "string", "default": ""}, "mdui_name": {"type": "string", "default": ""}, "mdui_value": {"type": "string", "default": ""}, "mdui_label": {"type": "string", "default": ""}, "mdui_placeholder": {"type": "string", "default": ""}, "mdui_helper": {"type": "string", "default": ""}, "mdui_helper_on_focus": {"type": "string", "default": ""}, "mdui_clearable": {"type": "string", "default": ""}, "mdui_clear_icon": {"type": "string", "default": ""}, "mdui_end_aligned": {"type": "string", "default": ""}, "mdui_prefix": {"type": "string", "default": ""}, "mdui_suffix": {"type": "string", "default": ""}, "mdui_icon": {"type": "string", "default": ""}, "mdui_end_icon": {"type": "string", "default": ""}, "mdui_error_icon": {"type": "string", "default": ""}, "mdui_form": {"type": "string", "default": ""}, "mdui_readonly": {"type": "string", "default": ""}, "mdui_disabled": {"type": "string", "default": ""}, "mdui_required": {"type": "string", "default": ""}, "mdui_rows": {"type": "string", "default": ""}, "mdui_autosize": {"type": "string", "default": ""}, "mdui_min_rows": {"type": "string", "default": ""}, "mdui_max_rows": {"type": "string", "default": ""}, "mdui_minlength": {"type": "string", "default": ""}, "mdui_maxlength": {"type": "string", "default": ""}, "mdui_counter": {"type": "string", "default": ""}, "mdui_min": {"type": "string", "default": ""}, "mdui_max": {"type": "string", "default": ""}, "mdui_step": {"type": "string", "default": ""}, "mdui_pattern": {"type": "string", "default": ""}, "mdui_toggle_password": {"type": "string", "default": ""}, "mdui_show_password_icon": {"type": "string", "default": ""}, "mdui_hide_password_icon": {"type": "string", "default": ""}, "mdui_autocapitalize": {"type": "string", "default": ""}, "mdui_autocorrect": {"type": "string", "default": ""}, "mdui_autocomplete": {"type": "string", "default": ""}, "mdui_enterkeyhint": {"type": "string", "default": ""}, "mdui_spellcheck": {"type": "string", "default": ""}, "mdui_inputmode": {"type": "string", "default": ""}, "mdui_focused_style": {"type": "string", "default": ""}, "mdui_autofocus": {"type": "string", "default": ""}, "mdui_focused": {"type": "string", "default": ""}, "mdui_focus_visible": {"type": "string", "default": ""}, "mdui_tabindex": {"type": "string", "default": ""}}, "fields": [{"kind": "select", "options": ["filled", "outlined"], "default": "filled", "help": "Defines the text field variant. Default is filled. Possible values:\n• filled: Text field with a background color for stronger visual emphasis.\n• outlined: Text field with a border for subtler visual emphasis.", "type": "|  'filled'\n    |  'outlined'", "name": "variant", "key": "mdui_variant"}, {"kind": "select", "options": ["text", "number", "password", "url", "email", "search", "tel", "hidden", "date", "datetime-local", "month", "time", "week"], "default": "text", "help": "Specifies the text field type. Default is text. Possible values:\n• text: Standard text field.\n• number: Allows numeric input only. Virtual keyboards on mobile devices show a numeric layout.\n• password: Hides the password as you type.\n• url: Validates URL format. Virtual keyboards on mobile devices show a URL-specific layout.\n• email: Validates email format. Virtual keyboards on mobile devices show an email-specific layout.\n• search: Shows a search icon on the Enter key in virtual keyboards.\n• tel: Displays a phone keypad on virtual keyboards.\n• hidden: Hides the control, but its value is still submitted to the server.\n• date: Opens a date picker or a numeric scroll wheel for year, month, and day in supported browsers.\n• datetime-local: Activates a date and time picker in supported browsers, without a time zone.\n• month: Allows entering a year and month without a time zone.\n• time: Allows time input without a time zone.\n• week: Allows entering a year and week without a time zone.", "type": "|  'text'\n    |  'number'\n    |  'password'\n    |  'url'\n    |  'email'\n    |  'search'\n    |  'tel'\n    |  'hidden'\n    |  'date'\n    |  'datetime-local'\n    |  'month'\n    |  'time'\n    |  'week'", "name": "type", "key": "mdui_type"}, {"kind": "text", "options": [], "default": "", "help": "The name of the text field, which is submitted with form data.", "type": "string", "name": "name", "key": "mdui_name"}, {"kind": "text", "options": [], "default": "", "help": "The value of the text field, which is submitted with form data.", "type": "string", "name": "value", "key": "mdui_value"}, {"kind": "text", "options": [], "default": "", "help": "Label text.", "type": "string | undefined", "name": "label", "key": "mdui_label"}, {"kind": "text", "options": [], "default": "", "help": "Placeholder text.", "type": "string | undefined", "name": "placeholder", "key": "mdui_placeholder"}, {"kind": "text", "options": [], "default": "", "help": "The helper text displayed at the bottom of the text field. Alternatively, use slot=\"helper\".", "type": "string | undefined", "name": "helper", "key": "mdui_helper"}, {"kind": "boolean", "options": [], "default": "false", "help": "Shows the helper text only when the text field is focused.", "type": "boolean", "name": "helper-on-focus", "key": "mdui_helper_on_focus"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the text field clearable.", "type": "boolean", "name": "clearable", "key": "mdui_clearable"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name shown on the right when the text field is clearable. Alternatively, use slot=\"clear-icon\".", "type": "string | undefined", "name": "clear-icon", "key": "mdui_clear_icon"}, {"kind": "boolean", "options": [], "default": "false", "help": "Aligns the text to the right.", "type": "boolean", "name": "end-aligned", "key": "mdui_end_aligned"}, {"kind": "text", "options": [], "default": "", "help": "The prefix text for the text field. It is only displayed when the text field is focused or has a value. Alternatively, use slot=\"prefix\".", "type": "string", "name": "prefix", "key": "mdui_prefix"}, {"kind": "text", "options": [], "default": "", "help": "The suffix text for the text field. It is only displayed when the text field is focused or has a value. Alternatively, use slot=\"suffix\".", "type": "string | undefined", "name": "suffix", "key": "mdui_suffix"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the prefix icon of the text field. Alternatively, use slot=\"icon\".", "type": "string | undefined", "name": "icon", "key": "mdui_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the suffix icon of the text field. Alternatively, use slot=\"end-icon\".", "type": "string | undefined", "name": "end-icon", "key": "mdui_end_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name displayed on the right side of the text field when form field validation fails. Alternatively, use slot=\"error-icon\".", "type": "string | undefined", "name": "error-icon", "key": "mdui_error_icon"}, {"kind": "text", "options": [], "default": "", "help": "Associates the text field with a <form> element. Set this to the id of a <form> in the same document. If omitted, the text field uses its parent <form>, if any.\n\nThis lets the text field work with any form in the document, not just the one it is nested in.", "type": "string | undefined", "name": "form", "key": "mdui_form"}, {"kind": "boolean", "options": [], "default": "false", "help": "Makes the text field read-only.", "type": "boolean", "name": "readonly", "key": "mdui_readonly"}, {"kind": "boolean", "options": [], "default": "false", "help": "Disables the text field.", "type": "boolean", "name": "disabled", "key": "mdui_disabled"}, {"kind": "boolean", "options": [], "default": "false", "help": "The field must be filled out before the form is submitted.", "type": "boolean", "name": "required", "key": "mdui_required"}, {"kind": "number", "options": [], "default": "", "help": "The number of rows in the text field.", "type": "number | undefined", "name": "rows", "key": "mdui_rows"}, {"kind": "boolean", "options": [], "default": "false", "help": "Automatically adjusts the height of the text field based on its content.", "type": "boolean", "name": "autosize", "key": "mdui_autosize"}, {"kind": "number", "options": [], "default": "", "help": "The minimum number of rows when autosize is enabled.", "type": "number | undefined", "name": "min-rows", "key": "mdui_min_rows"}, {"kind": "number", "options": [], "default": "", "help": "The maximum number of rows when autosize is enabled.", "type": "number | undefined", "name": "max-rows", "key": "mdui_max_rows"}, {"kind": "number", "options": [], "default": "", "help": "The minimum number of characters for input.", "type": "number | undefined", "name": "minlength", "key": "mdui_minlength"}, {"kind": "number", "options": [], "default": "", "help": "The maximum number of characters for input.", "type": "number | undefined", "name": "maxlength", "key": "mdui_maxlength"}, {"kind": "boolean", "options": [], "default": "false", "help": "Displays the character count when maxlength is specified.", "type": "boolean", "name": "counter", "key": "mdui_counter"}, {"kind": "number", "options": [], "default": "", "help": "The minimum value when type is number.", "type": "number | undefined", "name": "min", "key": "mdui_min"}, {"kind": "number", "options": [], "default": "", "help": "The maximum value when type is number.", "type": "number | undefined", "name": "max", "key": "mdui_max"}, {"kind": "number", "options": [], "default": "", "help": "The step interval for increment/decrement when type is number.", "type": "number | undefined", "name": "step", "key": "mdui_step"}, {"kind": "text", "options": [], "default": "", "help": "The regular expression for form validation.", "type": "string | undefined", "name": "pattern", "key": "mdui_pattern"}, {"kind": "boolean", "options": [], "default": "false", "help": "Adds a toggle button to show or hide the password when type is password.", "type": "boolean", "name": "toggle-password", "key": "mdui_toggle_password"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the visible password toggle button. Alternatively, use slot=\"show-password-icon\".", "type": "string | undefined", "name": "show-password-icon", "key": "mdui_show_password_icon"}, {"kind": "text", "options": [], "default": "", "help": "Material Icons name for the hidden password toggle button. Alternatively, use slot=\"hide-password-icon\".", "type": "string | undefined", "name": "hide-password-icon", "key": "mdui_hide_password_icon"}, {"kind": "select", "options": ["none", "sentences", "words", "characters"], "default": "", "help": "A non-standard iOS attribute for automatic capitalization. Possible values:\n• none: Disables automatic capitalization.\n• sentences: Capitalizes the first letter of each sentence.\n• words: Capitalizes the first letter of each word.\n• characters: Capitalizes all letters.", "type": "|  'none'\n    |  'sentences'\n    |  'words'\n    |  'characters'", "name": "autocapitalize", "key": "mdui_autocapitalize"}, {"kind": "text", "options": [], "default": "", "help": "The autocorrect attribute of the input element.", "type": "string | undefined", "name": "autocorrect", "key": "mdui_autocorrect"}, {"kind": "text", "options": [], "default": "", "help": "The autocomplete attribute of the input element.", "type": "string | undefined", "name": "autocomplete", "key": "mdui_autocomplete"}, {"kind": "select", "options": ["enter", "done", "go", "next", "previous", "search", "send"], "default": "", "help": "Customizes the Enter key text or icon on the virtual keyboard. The effect varies by device and language. Possible values:\n• enter: Inserts a new line, typically used in a multi-line text field.\n• done: Indicates completion and closes the virtual keyboard.\n• go: Navigates to the target of the entered text.\n• next: Moves to the next text field.\n• previous: Moves to the previous text field.\n• search: Navigates to search results.\n• send: Sends a text message.", "type": "|  'enter'\n    |  'done'\n    |  'go'\n    |  'next'\n    |  'previous'\n    |  'search'\n    |  'send' | undefined", "name": "enterkeyhint", "key": "mdui_enterkeyhint"}, {"kind": "boolean", "options": [], "default": "false", "help": "Enables spell checking.", "type": "boolean", "name": "spellcheck", "key": "mdui_spellcheck"}, {"kind": "select", "options": ["none", "text", "decimal", "numeric", "tel", "search", "email", "url"], "default": "", "help": "Customizes the virtual keyboard. Possible values:\n• none: No virtual keyboard. Useful for custom input controls.\n• text: Standard text input keyboard.\n• decimal: Decimal input keyboard. This includes a period . or comma , and numbers.\n• numeric: Numeric keyboard. This displays numbers 0–9.\n• tel: Phone number keyboard. This includes numbers 0–9, asterisk *, and hash # keys.\n• search: Search-optimized virtual keyboard. 'Search' appears on the submit button.\n• email: Email-optimized virtual keyboard. This typically includes @ and ..\n• url: URL-optimized virtual keyboard. This typically includes ., /, and #.", "type": "|  'none'\n    |  'text'\n    |  'decimal'\n    |  'numeric'\n    |  'tel'\n    |  'search'\n    |  'email'\n    |  'url' | undefined", "name": "inputmode", "key": "mdui_inputmode"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused-style", "key": "mdui_focused_style"}, {"kind": "boolean", "options": [], "default": "false", "help": "Whether the element is focused when the page loads.", "type": "boolean", "name": "autofocus", "key": "mdui_autofocus"}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focused", "key": "mdui_focused", "hidden": true}, {"kind": "boolean", "options": [], "default": "false", "help": "", "type": "boolean", "name": "focus-visible", "key": "mdui_focus_visible", "hidden": true}, {"kind": "number", "options": [], "default": "", "help": "The element's tab order when navigating with the Tab key.", "type": "number", "name": "tabindex", "key": "mdui_tabindex"}], "groups": [], "slots": ["icon", "end-icon", "error-icon", "prefix", "suffix", "clear-button", "clear-icon", "toggle-password-button", "show-password-icon", "hide-password-icon", "helper"], "events": ["focus", "blur", "change", "input", "invalid", "clear", "keydown"]};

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
