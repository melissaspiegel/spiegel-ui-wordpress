(function () {
    'use strict';
    const {registerBlockType} = wp.blocks;
    const {createElement:el, Fragment} = wp.element;
    const {useBlockProps, useInnerBlocksProps, InnerBlocks, InspectorControls,
           RichText, MediaUpload, MediaUploadCheck} = wp.blockEditor;
    const {PanelBody, SelectControl, ToggleControl, TextControl, Button, Notice, CheckboxControl} = wp.components;
    const parent = 'spiegel/content-card';
    const children = ['spiegel/card-thumbnail','spiegel/card-eyebrow','spiegel/card-title','spiegel/card-description'];
    const template = children.map(name=>[name,{}]);
    const strings = values => values.map(value=>({value,label:value}));
    const shapeValues = ['default','none','extra-small','small','medium','large','extra-large','custom'];
    const relValues=['alternate','author','bookmark','external','help','license','me','next','nofollow','noreferrer','noopener','opener','prev','search','tag'];
    const field = (a,set,key,label,help) => el(TextControl,{label,value:a[key]||'',help,onChange:value=>set({[key]:value})});
    const toggle = (a,set,key,label,help) => el(ToggleControl,{label,checked:!!a[key],help,onChange:value=>set({[key]:value})});
    const select = (a,set,key,label,values) => el(SelectControl,{label,value:a[key],options:strings(values),onChange:value=>set({[key]:value})});

    registerBlockType(parent,{
        edit({attributes:a,setAttributes:set}) {
            const blockProps=useBlockProps({className:'spiegel-content-card'});
            const innerProps=useInnerBlocksProps({className:'spiegel-card-body'},{
                allowedBlocks:children,template,templateLock:false
            });
            const customShape=/^(?:0|[0-9]+(?:\.[0-9]+)?(?:px|rem|em|%))$/.test(a.shapeCornerCustom||'');
            const shapeValue=a.shapeCorner==='custom'?(customShape?a.shapeCornerCustom:undefined):
                (a.shapeCorner==='none'?'0px':shapeValues.includes(a.shapeCorner)&&a.shapeCorner!=='default'?'var(--mdui-shape-corner-'+a.shapeCorner+')':undefined);
            const shape=shapeValue?{'--shape-corner':shapeValue}:undefined;
            const rel=(a.rel||'').split(/\s+/).filter(Boolean);
            return el(Fragment,null,
                el(InspectorControls,null,
                    el(PanelBody,{title:'Card appearance',initialOpen:true},
                        select(a,set,'variant','Variant',['elevated','filled','outlined']),
                        select(a,set,'shapeCorner','Corner radius',shapeValues),
                        a.shapeCorner==='custom'?field(a,set,'shapeCornerCustom','Custom corner radius','Examples: 12px, 1rem, 5%.'):null),
                    el(PanelBody,{title:'Card interaction',initialOpen:true},
                        toggle(a,set,'clickable','Clickable','Enables ripple and hover styling; does not define an action by itself.'),
                        toggle(a,set,'disabled','Disabled'),
                        field(a,set,'href','Card link (URL)','The entire card becomes a link; leave blank for a static card.'),
                        a.href ? el(Fragment,null,
                            select(a,set,'target','Link target',['_self','_blank','_parent','_top']),
                            el('fieldset',null,el('legend',null,'Link relationship (rel)'),
                                ...relValues.map(value=>el(CheckboxControl,{key:value,label:value,checked:rel.includes(value),
                                    onChange:checked=>set({rel:(checked?[...rel,value]:rel.filter(x=>x!==value)).join(' ')})}))),
                            a.target==='_blank'?el('p',null,'New-tab links automatically include noopener.'):null,
                            toggle(a,set,'downloadEnabled','Download linked resource'),
                            a.downloadEnabled?field(a,set,'download','Download filename','Optional filename; leave blank to use the server filename.'):null
                        ):null,
                        a.clickable&&!a.href?el(Notice,{status:'info',isDismissible:false},'Clickable styling alone does not perform an action. Set a link or use a custom event adapter.'):null
                    ),
                    el(PanelBody,{title:'Keyboard and focus',initialOpen:false},
                        toggle(a,set,'autofocus','Autofocus','Use sparingly; automatic focus can disorient visitors.'),
                        field(a,set,'tabindex','Tab index','Leave blank for the native behavior. Prefer 0 or -1 over positive tab indices.')
                    )
                ),
                el('div',blockProps,
                    el('mdui-card',{variant:a.variant,style:shape},el('div',innerProps))
                )
            );
        },
        save(){return el(InnerBlocks.Content);}
    });

    const textBlocks = [
        ['spiegel/card-eyebrow','spiegel-card-eyebrow','p','Add an eyebrow…'],
        ['spiegel/card-title','spiegel-card-title','h2','Add a title…'],
        ['spiegel/card-description','spiegel-card-description','p','Add a description…']
    ];
    for(const [name,cls,tag,placeholder] of textBlocks) {
        registerBlockType(name,{
            edit({attributes:a,setAttributes:set}) {
                const isTitle=name==='spiegel/card-title';
                const tagName=isTitle?'h'+Math.max(2,Math.min(6,a.level||2)):tag;
                const props=useBlockProps({className:cls});
                return el(Fragment,null,
                    isTitle?el(InspectorControls,null,el(PanelBody,{title:'Heading semantics'},
                        el(SelectControl,{label:'Heading level',value:String(a.level||2),
                            options:[2,3,4,5,6].map(level=>({value:String(level),label:'H'+level})),
                            onChange:value=>set({level:Number(value)})}))):null,
                    el(RichText,{...props,tagName,value:a.text||'',placeholder,
                        allowedFormats:[],onChange:text=>set({text})})
                );
            },
            save(){return null;}
        });
    }
    registerBlockType('spiegel/card-thumbnail',{
        edit({attributes:a,setAttributes:set}) {
            const props=useBlockProps({className:'spiegel-card-thumbnail',
                style:{'--spiegel-card-aspect':a.aspect||'16/9'}});
            const upload=el(MediaUploadCheck,null,el(MediaUpload,{
                allowedTypes:['image'],value:a.imageId||undefined,
                onSelect:media=>set({imageId:media.id,url:media.url,alt:media.alt||'',decorative:false}),
                render:({open})=>el(Button,{variant:'secondary',onClick:open},a.url?'Replace image':'Choose thumbnail')
            }));
            return el(Fragment,null,
                el(InspectorControls,null,el(PanelBody,{title:'Thumbnail settings',initialOpen:true},
                    toggle(a,set,'decorative','Decorative image','Use this only when adjacent text already provides the equivalent information.'),
                    !a.decorative?field(a,set,'alt','Alternative text','Describe the image’s meaning in this card.'):null,
                    select(a,set,'aspect','Aspect ratio',['16/9','4/3','1/1','auto']),
                    upload,
                    a.url?el(Button,{variant:'secondary',isDestructive:true,onClick:()=>set({imageId:0,url:'',alt:''})},'Remove image'):null
                )),
                el('div',props,a.url?el('img',{className:'spiegel-card-image',src:a.url,alt:a.decorative?'':a.alt||''}):
                    el('div',{className:'spiegel-card-image-placeholder'},upload))
            );
        },
        save(){return null;}
    });
})();
