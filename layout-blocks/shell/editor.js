(function () {
    const { registerBlockType } = wp.blocks;
    const { createElement: el } = wp.element;

    const {
        InnerBlocks,
        useBlockProps
    } = wp.blockEditor;

    registerBlockType('spiegel/shell', {
        title: 'Spiegel Shell',
        category: 'spiegel-ui',
        icon: 'layout',

        edit() {
            return el(
                'div',
                useBlockProps(),
                el(
                    'spiegel-shell',
                    null,
                    el(InnerBlocks, {
                        templateLock: false,
                        renderAppender:
                            InnerBlocks.ButtonBlockAppender
                    })
                )
            );
        },

        save() {
            return el(
                'div',
                useBlockProps.save(),
                el(
                    'spiegel-shell',
                    null,
                    el(InnerBlocks.Content)
                )
            );
        }
    });
})();