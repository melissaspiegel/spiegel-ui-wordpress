(function () {
    const el = wp.element.createElement;
    const useBlockProps = wp.blockEditor.useBlockProps;

    const tag = "mdui-navigation-rail-item";
    const properties = {};

    wp.blocks.registerBlockType("spiegel/mdui-navigation-rail-item", {
        title: "MDUI Navigation Rail Item",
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
