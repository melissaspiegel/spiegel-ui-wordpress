(function () {
    const el = wp.element.createElement;
    const useBlockProps = wp.blockEditor.useBlockProps;

    const tag = "mdui-list-item";
    const properties = {};

    wp.blocks.registerBlockType("spiegel/mdui-list-item", {
        title: "MDUI List Item",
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
