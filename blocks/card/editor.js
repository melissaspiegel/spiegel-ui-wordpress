(function () {
    const el = wp.element.createElement;
    const useBlockProps = wp.blockEditor.useBlockProps;

    const tag = "mdui-card";
    const properties = {"variant": "outlined"};

    wp.blocks.registerBlockType("spiegel/mdui-card", {
        title: "MDUI Card",
        category: 'spiegel-ui',
        attributes: {"label": {"type": "string", "default": "Card content"}},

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
