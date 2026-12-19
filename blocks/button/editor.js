(function () {
    const el = wp.element.createElement;
    const useBlockProps = wp.blockEditor.useBlockProps;

    const tag = "mdui-button";
    const properties = {"variant": "filled"};

    wp.blocks.registerBlockType("spiegel/mdui-button", {
        title: "MDUI Button",
        category: 'spiegel-ui',
        attributes: {"label": {"type": "string", "default": "Click me"}},

        edit: function ({ attributes }) {
            return el(
                'div',
                useBlockProps(),
                el(tag, properties, attributes.label)
            );
        },

        save: function ({ attributes }) {
            return el(
                'div',
                useBlockProps.save(),
                el(tag, properties, attributes.label)
            );
        }
    });
})();
