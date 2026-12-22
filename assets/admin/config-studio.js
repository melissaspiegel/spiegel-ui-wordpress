(() => {
  'use strict';
  const root = document.getElementById('spiegel-studio-root');
  const boot = JSON.parse(document.getElementById('spiegel-studio-data').textContent);
  const files = boot.files;
  let active = 'pages', mode = 'visual', draft = null, raw = '', dirty = false, status = '', error = false, busy = false, uid = 0;
  const node = (tag, props = {}, ...children) => {
    const item = document.createElement(tag);
    for (const [k,v] of Object.entries(props)) {
      if (k.startsWith('on')) item.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'className') item.className = v;
      else if (k === 'text') item.textContent = v;
      else if (k === 'checked' || k === 'disabled' || k === 'readOnly') item[k] = v;
      else if (v !== undefined && v !== null) item.setAttribute(k, v);
    }
    for (const child of children.flat()) if (child != null) item.append(child);
    return item;
  };
  const button = (title, action, primary=false, disabled=false) => node('button',{
    type:'button',className:'button'+(primary?' button-primary':''),onClick:action,disabled},title);
  const parse = value => {
    const obj = JSON.parse(value);
    if (!obj || typeof obj !== 'object' || Array.isArray(obj)) throw new Error('The JSON root must be an object.');
    return obj;
  };
  const pretty = data => JSON.stringify(data,null,2)+'\n';
  const labels = {slug:'Page slug',title:'Display title',name:'Template name',renderer:'Renderer',layout:'Layout',
    showTitle:'Show page title',postTypes:'Supported post types',frontPage:'Homepage',postsPage:'Blog posts page',version:'Schema version'};
  const human = key => labels[key] || String(key).replace(/[-_]/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2');
  const readOnly = () => files[active].readOnly;
  function setDirty() {
    dirty = true;
    const text = document.getElementById('spiegel-studio-dirty');
    if (text) text.textContent = 'Unsaved changes';
  }
  function load(id) {
    active=id; raw=files[id].raw || '{}'; status=''; error=false; dirty=false;
    try { draft=parse(raw); mode=readOnly()?'json':'visual'; }
    catch (_) { draft=null; mode='json'; }
    render();
  }
  function currentRaw() { return mode==='json' ? raw : pretty(draft); }
  function message(text, bad=false) {status=text;error=bad;render();}
  function toMode(next) {
    if (readOnly() && next==='visual') return;
    try {
      if (mode==='json' && next==='visual') draft=parse(raw);
      else if (mode==='visual') raw=pretty(draft);
      mode=next; status=''; error=false; render();
    } catch(e) { message(e.message,true); }
  }
  function change(fn) { fn(); setDirty(); }
  const options = (values, val, id, onChange) => {
    const s=node('select',{id, onChange:e=>onChange(e.target.value)});
    const choices=[...new Set([String(val), ...values])];
    for (const v of choices) s.append(node('option',{value:v},v || '(default)'));
    s.value=String(val); return s;
  };
  const enumValues = {
    renderer:['front-page','home','index','page','single','archive','search','404','content','gallery'],
    layout:['container','container-fluid','narrow','sidebar-left','sidebar-right','blank'],
    variant:['filled','outlined','tonal','elevated','text','standard']
  };
  function knownTemplates() {
    try { return parse(files.templates.raw).templates.map(x=>x.name); } catch (_) {return [];}
  }
  const iconNames = (window.spiegelIconCatalog && window.spiegelIconCatalog.outlined) || [];
  function scalar(value, key, id, update) {
    if (typeof value==='boolean') {
      return node('input',{id,type:'checkbox',checked:value,onChange:e=>change(()=>update(e.target.checked))});
    }
    if (typeof value==='number') {
      return node('input',{id,type:'number',step:'any',value,onChange:e=>{
        if(e.target.value!=='' && Number.isFinite(e.target.valueAsNumber)) change(()=>update(e.target.valueAsNumber));
      }});
    }
    if (value===null) return node('span',{text:'null (replace using JSON view)'});
    if (typeof value==='string') {
      let choices=enumValues[key];
      if (active==='pages' && (key==='frontPage'||key==='postsPage')) choices=(draft.pages||[]).map(x=>x.slug);
      if (active==='pages' && key==='template') choices=['',...knownTemplates()];
      if (choices) return options(choices,value,id,v=>change(()=>update(v)));
      const isIcon=active==='navigation'||/(^|[-_])icon$/.test(key);
      if (isIcon && iconNames.length) {
        const preview=node('span',{'aria-hidden':'true',style:'font-family:Material Icons Outlined;font-size:28px;font-feature-settings:"liga";line-height:1.2'},value.split('--')[0]);
        const input=node('input',{id,type:'text',value,list:'spiegel-studio-icons',onInput:e=>{change(()=>update(e.target.value));preview.textContent=e.target.value.split('--')[0];}});
        return node('div',{},input,preview);
      }
      if (value.length>90 || value.includes('\n')) {
        const t=node('textarea',{id,rows:3,onInput:e=>change(()=>update(e.target.value))});t.value=value;return t;
      }
      return node('input',{id,type:'text',value,onInput:e=>change(()=>update(e.target.value))});
    }
    return node('span',{text:'Unsupported value'});
  }
  const fresh = type => ({string:'',number:0,boolean:false,object:{},array:[],null:null})[type];
  function addControls(container, object, isArray, path) {
    const type=node('select',{'aria-label':'Value type'},...['string','number','boolean','object','array','null'].map(t=>node('option',{value:t},t)));
    const key=node('input',{type:'text',placeholder:'Property name','aria-label':'New property name'});
    const add=button(isArray?'Add item':'Add property',()=>{
      const newValue=fresh(type.value);
      if (isArray) object.push(newValue);
      else {
        const name=key.value.trim();
        if(!name||Object.hasOwn(object,name)||['__proto__','prototype','constructor'].includes(name)) {message('Enter a new, unique property name.',true);return;}
        Object.defineProperty(object,name,{value:newValue,enumerable:true,writable:true,configurable:true});
      }
      setDirty();render();
    });
    const actions=node('div',{className:'spiegel-studio-actions'});
    if (isArray && path.length===1 && path[0]==='pages') {
      actions.append(button('Add page',()=>{object.push({slug:'new-page',title:'New page',template:'narrow-content'});setDirty();render();}));
    } else if (isArray && path.length===1 && path[0]==='templates') {
      actions.append(button('Add custom template',()=>{object.push({name:'new-template',title:'New template',renderer:'content',layout:'container',showTitle:true,postTypes:['page','post']});setDirty();render();}));
    } else {
      if(!isArray) actions.append(key);
      actions.append(type,add);
    }
    container.append(actions);
  }
  function renderTree(data,path=[]) {
    const group=node('div',{className:Array.isArray(data)?'spiegel-studio-array':''});
    const isArray=Array.isArray(data);
    Object.entries(data).forEach(([key,value])=>{
      const complex=value!==null&&typeof value==='object';
      const id='spiegel-field-'+(++uid);
      const remove=button('Remove',()=>{
        if(!confirm('Remove '+(isArray?'this item':key)+'?'))return;
        if(isArray)data.splice(Number(key),1);else delete data[key];setDirty();render();
      });
      if (active==='templates' && key==='postTypes' && Array.isArray(value)) {
        const types=node('div',{className:'spiegel-studio-actions'});
        for (const type of ['page','post']) {
          const input=node('input',{type:'checkbox',checked:value.includes(type),onChange:e=>{
            if(e.target.checked && !value.includes(type))value.push(type);
            else if(!e.target.checked)data[key]=value.filter(x=>x!==type);
            setDirty();render();
          }});
          types.append(node('label',{},input,' '+type));
        }
        for (const type of value.filter(x=>!['page','post'].includes(x))) types.append(node('span',{},type));
        group.append(node('div',{className:'spiegel-studio-row'},node('span',{},'Supported post types'),types,remove));
      } else if(complex) {
        const title=(isArray&&value&&(value.title||value.name||value.slug))||human(key);
        const details=node('details',{className:'spiegel-studio-group',open:path.length<2?'':null},
          node('summary',{},String(title)),renderTree(value,[...path,key]));
        const actions=node('div',{className:'spiegel-studio-actions'},remove);
        if(isArray) {
          const index=Number(key);
          const move=delta=>{[data[index],data[index+delta]]=[data[index+delta],data[index]];setDirty();render();};
          actions.prepend(button('Move up',()=>move(-1),false,index===0),button('Move down',()=>move(1),false,index===data.length-1));
        }
        details.append(actions); group.append(details);
      } else {
        const control=scalar(value,key,id,v=>{
          if(active==='pages' && key==='template' && v==='') delete data[key]; else data[key]=v;
        });
        group.append(node('div',{className:'spiegel-studio-row'},node('label',{for:id},human(key)),control,remove));
      }
    });
    if(active==='pages' && path.length===2 && path[0]==='pages' && !isArray && !Object.hasOwn(data,'template')){
      const id='spiegel-field-'+(++uid);
      group.append(node('div',{className:'spiegel-studio-row'},
        node('label',{for:id},'Template'),options(['',...knownTemplates()],'',id,v=>change(()=>{if(v)data.template=v;}))));
    }
    addControls(group,data,isArray,path);
    return group;
  }
  function download() {
    try {
      const data=pretty(parse(currentRaw()));
      const url=URL.createObjectURL(new Blob([data],{type:'application/json'}));
      const a=node('a',{href:url,download:files[active].file.split('/').pop()});
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }catch(e){message(e.message,true);}
  }
  async function importFile(file) {
    if(!file||file.size>1048576){message('Choose a JSON file smaller than 1 MB.',true);return;}
    try{
      const text=await file.text();const data=parse(text);
      if(dirty&&!confirm('Replace your unsaved draft with this imported file?'))return;
      draft=data;raw=pretty(data);dirty=true;mode='visual';message('Imported to draft. Review before saving.');
    }catch(e){message(e.message,true);}
  }
  async function save() {
    if(busy||readOnly()||!boot.canWrite)return;
    let text;
    try{text=pretty(parse(currentRaw()));}catch(e){message(e.message,true);return;}
    if(!confirm('Save '+files[active].file+' to the active theme? A backup will be created.'))return;
    busy=true;render();
    try{
      const payload=new URLSearchParams({action:'spiegel_studio_save',nonce:boot.nonce,id:active,hash:files[active].hash,json:text});
      const response=await fetch(boot.ajax,{method:'POST',credentials:'same-origin',body:payload});
      const result=await response.json();
      if(!result.success)throw new Error(typeof result.data==='string'?result.data:'Could not save.');
      files[active].raw=result.data.raw;files[active].hash=result.data.hash;
      raw=result.data.raw;draft=parse(raw);dirty=false;status=result.data.message;error=false;
    }catch(e){status=e.message;error=true;}
    finally{busy=false;render();}
  }
  function render() {
    root.replaceChildren();
    const nav=node('nav',{className:'spiegel-studio-nav','aria-label':'Configuration files'});
    for(const [id,file] of Object.entries(files)) nav.append(node('button',{
      type:'button','aria-current':id===active?'page':null,disabled:busy,
      onClick:()=>{if(!dirty||confirm('Discard unsaved changes?'))load(id);}
    },file.title));
    const file=files[active];
    const panel=node('section',{className:'spiegel-studio-panel'},
      node('div',{className:'spiegel-studio-top'},
        node('div',{},node('h2',{},file.title),node('div',{className:'spiegel-studio-file'},file.file)),
        node('span',{id:'spiegel-studio-dirty',role:'status'},dirty?'Unsaved changes':'No unsaved changes')),
      node('p',{},file.description));
    if(!file.exists) panel.append(node('div',{className:'spiegel-studio-notice'},'File does not exist. Import a JSON file or export a new draft; direct saving requires an existing file.'));
    if(!boot.canWrite) panel.append(node('div',{className:'spiegel-studio-notice'},'Export mode: changes are not written to disk. Enable file writes only on your trusted local development site.'));
    if(file.readOnly) panel.append(node('div',{className:'spiegel-studio-notice'},'Read-only generated state.'));
    if(status)panel.append(node('div',{role:error?'alert':'status',className:'spiegel-studio-notice'+(error?' spiegel-studio-error':'')},status));
    const controls=node('div',{className:'spiegel-studio-actions'},
      button('Visual editor',()=>toMode('visual'),mode==='visual',readOnly()||busy),
      button('JSON editor',()=>toMode('json'),mode==='json',busy),
      button('Export JSON',download,false,busy));
    if(!readOnly()) {
      const importer=node('input',{type:'file',accept:'.json,application/json',hidden:'',onChange:e=>importFile(e.target.files[0])});
      controls.append(button('Import JSON',()=>importer.click(),false,busy),importer,
        button(busy?'Saving…':'Save configuration',save,true,busy||!boot.canWrite||!file.exists));
    }
    panel.append(controls);
    if(mode==='json'){
      const t=node('textarea',{className:'spiegel-studio-json','aria-label':'JSON configuration',readOnly:readOnly()||busy,onInput:e=>{raw=e.target.value;setDirty();}});
      t.value=raw;panel.append(t);
    } else {
      const fieldset=node('fieldset',{disabled:busy},renderTree(draft));panel.append(fieldset);
    }
    if(iconNames.length){
      const datalist=node('datalist',{id:'spiegel-studio-icons'});
      for(const name of iconNames)datalist.append(node('option',{value:name}));
      panel.append(datalist);
    }
    root.append(node('div',{className:'spiegel-studio-layout'},nav,panel));
  }
  window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue='';}});
  load(active);
})();
