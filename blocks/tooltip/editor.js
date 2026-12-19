(function () {
    const el = wp.element.createElement;
    const useBlockProps = wp.blockEditor.useBlockProps;

    const tag = "mdui-tooltip";
    const properties = {};

    wp.blocks.registerBlockType("spiegel/mdui-tooltip", {
        title: "MDUI Tooltip",
        category: 'spiegel-ui',
        attributes: {"label": {"type": "string", "default": ""}},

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
