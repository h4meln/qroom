/* qroom · progetto attivo, cronologia e anteprima */
(() => {
  'use strict';
  const Q=Qroom, {icon}=Q, $=id=>document.getElementById(id);
  const undo=[], redo=[];
  let state=Q.blank(), tab='style', revision=0, ready=null, previewURL=null;
  let timer, timeToast, lastEdit='', editTime=0, pendingSave=null;
  const dialog=$('dialog');
  let draft=null;
  const space=Q.workspace({snapshot,unpack,restore,toast,backup:()=>actions.save(),importFile:()=>actions.open()});
  function snapshot(keep) {
    const doc=Q.saveProject(state),fields=structuredClone(state.fields);
    if(!keep||fields.wifi.security==='nopass') {
      fields.wifi.password='';
      if(doc.kind==='wifi') doc.fields.password='';
    }
    return {doc,fields,tab,draft:draft&&{...draft,image:draft.style.logo==='custom'?'':draft.image}};
  }
  function unpack(data) {
    const state=Q.loadProject(data.doc,Q.blank());
    state.fields=Q.restoreFields(data.fields);
    const tab=['style','color','logo','frame','advanced'].includes(data.tab)?data.tab:'style';
    const d=data.draft;
    if(!d) return {state,tab};
    const validate=style=>Q.loadProject({schema:'qroom-style/4',style},state).style;
    return {state,tab,draft:{style:validate(d.style),image:d.image?validate({logo:'custom',image:d.image}).image:'',
      pane:['source','form','edit','texture'].includes(d.pane)?d.pane:'source',tool:d.tool==='crop'?'crop':'move'}};
  }
  function restore(loaded) {
    state=loaded?.state||Q.blank();tab=loaded?.tab||'style';draft=loaded?.draft||null;
    undo.length=redo.length=0;lastEdit='';pendingSave=null;
    show();
    if(draft) openStudio();
  }

  function toast(msg) {
    clearTimeout(timeToast);
    $('toast').textContent=msg;
    $('toast').hidden=false;
    timeToast=setTimeout(()=>$('toast').hidden=true,3400);
  }
  function modal(title,content,large=false) {
    $('modalTitle').textContent=title;
    $('modal').innerHTML=content;
    dialog.classList.toggle('large',large);
    if (!dialog.open) dialog.showModal();
  }
  function updateHistory() {
    $('undo').disabled=!undo.length;
    $('redo').disabled=!redo.length;
  }
  function change(action,{field='',refresh='all'}={}) {
    const now=Date.now();
    if (!field || field!==lastEdit || now-editTime>900) {
      undo.push(structuredClone(state));
      if (undo.length>36) undo.shift();
    }
    lastEdit=field; editTime=now; redo.length=0;
    action();
    show(refresh);
    space.changed();
  }
  function travel(from,to) {
    if (!from.length) return;
    to.push(state);
    state=from.pop();
    lastEdit='';
    show();
    space.changed();
  }
  function show(refresh='all') {
    if (refresh==='all'||refresh==='fields') Q.showFields(state);
    if (refresh==='all'||refresh==='tools') Q.showTools(state,tab);
    if (refresh==='all'||refresh==='format') Q.showFormats(state);
    updateHistory();
    schedule();
  }
  function setLocked(locked) {
    $('download').disabled=locked;
    $('copy').disabled=locked;
    $('dataBtn').disabled=locked;
    document.querySelector('.expand').disabled=locked;
  }
  function status(msg,mode='') {
    $('status').className=mode;
    $('status').innerHTML=(mode==='passive'?'':icon(mode?'warn':'ok'))+msg;
  }
  function clearPreview() {
    $('preview').hidden=true;
    $('preview').removeAttribute('src');
    if (previewURL) URL.revokeObjectURL(previewURL);
    previewURL=null;
  }
  function schedule() {
    const current=++revision;
    clearTimeout(timer);
    ready=null;
    setLocked(true);
    $('warnings').hidden=true;
    status('Controllo in corso…','passive');
    timer=setTimeout(()=>preview(current),95);
  }
  async function preview(current) {
    try {
      const payload=Q.content(state.kind,state.fields[state.kind]);
      const drawing=await Q.design(payload,state.style,900);
      if (current!==revision) return;
      const {blob,verified}=await Q.output(drawing,payload,'svg');
      if (current!==revision) return;
      clearPreview();
      previewURL=URL.createObjectURL(blob);
      $('preview').src=previewURL;
      $('preview').classList.toggle('framed',state.style.frame!=='none');
      $('preview').hidden=false;
      $('empty').hidden=true;
      ready={payload,drawing,verified};
      setLocked(false);
      if (verified) status('Lettura verificata');
      else status('Lettura da verificare','warn');
      const tips=[];
      if (drawing.contrast<4.5) tips.push('Contrasto basso. Scegli colori più scuri su uno sfondo chiaro.');
      if (drawing.protectedCount) tips.push('Il logo è vicino a un riferimento del QR. Riducilo o spostalo per evitare tagli.');
      if (!verified) tips.push('Il lettore integrato non riconosce il QR. Prova a semplificare le forme o a ridurre il logo.');
      if (tips.length) {
        $('warnings').innerHTML=tips.join(' ')+(state.style.logo==='none'?'':' <button class="plain" data-action="studio">Regola logo</button>')+' <button class="plain" data-action="optimize">Ottimizza lettura</button>';
        $('warnings').hidden=false;
      }
    } catch (e) {
      if (current!==revision) return;
      clearPreview();
      $('empty').hidden=false;
      $('empty').textContent=e.message||'Controlla i dati inseriti.';
      status('In attesa di dati validi','passive');
      setLocked(true);
    }
  }

  function applyPreset(i) {
    const p=Q.preset(i);
    for (const k of ['ink','end','mid','threeTone','bg','shape','eye','core','gradient','angle','separate','individual','gap','radius','logoColor','frameColor','textColor','plateColor'])
      state.style[k]=p[k];
  }
  function saveProject(styleOnly) {
    const data=Q.saveProject(state,styleOnly);
    Q.save(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),
      styleOnly?'qroom-stile.json':'qroom-'+state.kind+'.json');
    dialog.close();
  }
  async function sendOutput(copy=false) {
    if (!ready) return;
    const current=revision;
    const {payload}=ready;
    const format=copy?'png':state.format;
    const name='qroom-'+state.kind+'.'+format;
    setLocked(true);
    try {
      const drawing=await Q.design(payload,state.style,state.size);
      const {blob,verified}=await Q.output(drawing,payload,format);
      if (current!==revision) return;
      if (!verified || drawing.contrast<3) {
        pendingSave={blob,name,current};
        modal('Controlla la leggibilità',`<p>${!verified?'Il lettore integrato non è riuscito a confermare i dati nel file.':'Il contrasto è molto basso.'} Prova il QR con la fotocamera prima di condividerlo o stamparlo.</p><button class="primary" data-action="optimize">Ottimizza lettura</button><button data-action="force">Scarica comunque il file ${format.toUpperCase()}</button>`);
      } else if (copy) {
        try {
          await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);
          toast('Immagine PNG copiata');
        } catch {
          modal('Copia non disponibile','<p>Il browser non consente di copiare l’immagine. Puoi salvare il file PNG.</p><button class="primary" data-action="force">Scarica PNG</button>');
          pendingSave={blob,name,current};
        }
      } else {
        Q.save(blob,name);
        toast('Dati del QR verificati · '+format.toUpperCase());
      }
    } catch(e) { toast(e.message); }
    finally { if (current===revision) setLocked(false); }
  }
  const actions={
    workspace:()=>space.list(),
    rename:()=>space.rename(),
    newProject:()=>space.create(),
    open:()=>{dialog.close();$('import').click();},
    save:()=>modal('File e backup',`<p>Il workspace conserva i progetti su questo browser. Usa un file JSON per trasferirli o crearne una copia di sicurezza.</p>
      <button data-action="open">${icon('folder')}Importa progetto o stile</button>
      <div><h3>Progetto completo</h3><p>Include il contenuto attivo, lo stile e l’eventuale logo.</p>${state.kind==='wifi'&&state.fields.wifi.security!=='nopass'?'<p class="notice">Il file JSON includerà la password Wi-Fi in chiaro.</p>':''}</div>
      <button class="primary" data-action="saveAll">${icon('save')}Esporta progetto JSON</button>
      <div><h3>Solo stile</h3><p>Riutilizza il design, compresi logo e cornice, senza condividere i dati codificati.</p>${state.style.logo==='custom'?'<p class="notice">Entrambi i JSON includono anche le parti dell’immagine fuori dal ritaglio.</p>':''}</div>
      <button data-action="saveStyle">${icon('style')}Salva solo lo stile</button>`),
    saveStyle:()=>saveProject(true), saveAll:()=>saveProject(false),
    help:()=>modal('Come usare qroom',`<div><h3>1. Scegli il contenuto</h3><p>Sostituisci l’indirizzo di esempio con il tuo. Se scrivi solo il dominio, qroom aggiunge https://. “Mostra dati” visualizza ciò che leggerà il telefono.</p></div>
      <div><h3>2. Personalizza il design</h3><p>In Logo scegli un social. Puoi applicarne angoli e colori insieme o separatamente. Per inserire un’immagine apri Studio logo, ritagliala e scegli Forma → Incastro. I moduli seguono il profilo del logo. “Trova misura” prova diverse dimensioni.</p></div>
      <div><h3>3. Verifica e scarica</h3><p>La verifica rilegge l’immagine e confronta i dati. Non controlla se il sito è online. Usa SVG per la stampa o PNG per lo schermo. Prova sempre la copia stampata con più telefoni.</p></div>
      <div><h3>Riapri quando vuoi</h3><p>Workspace salva automaticamente i contenuti, le immagini e le bozze su questo browser. Le password Wi-Fi si salvano solo se attivi la casella. Esporta una copia JSON prima di cancellare i dati del sito.</p></div>
      <button data-action="info">${icon('lock')}Come funziona il QR statico</button>`),
    info:()=>modal('Il QR è tuo',`<p>Il codice contiene direttamente i dati che hai scelto. qroom non aggiunge passaggi intermedi, limiti di scansione o scadenze.</p><p>Per un link serve solo che l’indirizzo rimanga raggiungibile. Se cambi l’indirizzo codificato, devi distribuire un nuovo QR.</p><p>La generazione avviene nel browser. Chi ha l’immagine può leggere le informazioni, anche quando si tratta della password Wi-Fi.</p>`),
    undo:()=>travel(undo,redo), redo:()=>travel(redo,undo),
    reset:()=>change(()=>{state=Q.blank();tab='style';}),
    styleReset:()=>change(()=>{state.style={...Q.base};tab='style';},{refresh:'tools'}),
    clear:()=>{
      change(()=>state.fields.url.url='',{refresh:'fields'});
      $('url').focus();
    },
    close:()=>dialog.close(),
    shuffle:()=>change(()=>{
      const pick=a=>a[Math.floor(Math.random()*a.length)];
      const old=state.style.ink;
      applyPreset(pick(Q.presets.map((_,i)=>i).filter(i=>Q.presets[i][1]!==old)));
      Object.assign(state.style,{shape:pick(Q.choices.shape),eye:pick(Q.choices.eye),core:pick(Q.choices.core),
        angle:pick([45,90,120,210,270]),radius:pick([20,28,40]),gradient:pick(['solid','linear','radial'])});
    },{refresh:'tools'}),
    optimize:()=>{
      dialog.close();
      change(()=>Object.assign(state.style,{ink:'#101010',bg:'#FFFFFF',separate:false,gradient:'solid',
        shape:'square',eye:'square',core:'square',gap:0,logo:'none',frame:'none'}),{refresh:'tools'});
      toast('Stile ad alto contrasto applicato. Puoi annullare la modifica.');
    },
    logo:()=>$('logoFile').click(),
    studio:()=>openStudio(),
    data:()=>{
      if (!ready) return;
      const {payload,drawing}=ready;
      modal('Dati nel QR',`<p>${Q.names[state.kind][0]} · ${drawing.count} × ${drawing.count} moduli · Correzione ${drawing.ecc}</p><pre id="payload" dir="auto"></pre><p class="help">Sono i dati contenuti nel simbolo. Il lettore del dispositivo decide come aprirli.</p>`);
      $('payload').textContent=payload;
    },
    zoom:()=>{
      if (!ready) return;
      modal('Anteprima','<img id="zoomed" alt="QR ingrandito">',true);
      $('zoomed').src=previewURL;
    },
    download:()=>sendOutput(false), copy:()=>sendOutput(true),
    force:()=>{
      if (pendingSave?.current===revision) Q.save(pendingSave.blob,pendingSave.name);
      dialog.close();
    }
  };
  dialog.addEventListener('close',()=>{pendingSave=null;$('modal').replaceChildren();});
  dialog.addEventListener('click',e=>{if(e.target===dialog && !dialog.getBoundingClientRect().containsPoint?.(e)) {
    const {left,right,top,bottom}=dialog.getBoundingClientRect();
    if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom) dialog.close();
  }});
  document.addEventListener('click',e=>{
    const button=e.target.closest('button');
    if (!button||button.disabled||button.closest('#studio')) return;
    const d=button.dataset;
    if (d.action) {actions[d.action]();return;}
    const focusBack=()=>requestAnimationFrame(()=>{
      if (!document.body.contains(button) && document.activeElement===document.body) {
        const match=[...document.querySelectorAll('button')].find(b=>JSON.stringify(b.dataset)===JSON.stringify(d));
        match?.focus({preventScroll:true});
      }
    });
    if (d.kind && d.kind!==state.kind) change(()=>state.kind=d.kind,{refresh:'fields'});
    if (d.tab) {tab=d.tab;Q.showTools(state,tab);space.changed();}
    if (d.format) change(()=>state.format=d.format,{refresh:'format'});
    if (d.preset) change(()=>applyPreset(+d.preset),{refresh:'tools'});
    if (d.swatch) change(()=>state.style.ink=d.swatch,{refresh:'tools'});
    if (d.theme) change(()=>Q.applyTheme(state.style,d.theme,d.part),{refresh:'tools'});
    if (d.key) {
      const details=button.closest('details')?.open;
      change(()=>{
        state.style[d.key]=d.val;
        if (d.key==='logo') {
          state.style.image='';
          Object.assign(state.style,Q.freshImage);
          if(Q.social[d.val]) Q.selectSocial(state.style,d.val);
        }
      },{refresh:'tools'});
      if (details) $('tools').querySelector('details').open=true;
    }
    focusBack();
  });
  document.addEventListener('focusin',e=>{
    if (e.target.id==='url' && e.target.value===Q.types.url.url) e.target.select();
  });
  document.addEventListener('input',e=>{
    const el=e.target, {field,style,hex}=el.dataset;
    if (el.closest('#studio')) return;
    if (el.id==='size') change(()=>state.size=Number(el.value),{refresh:'none'});
    if (field) {
      const v=el.type==='checkbox'?el.checked:el.value;
      change(()=>state.fields[state.kind][field]=v,{field,refresh:field==='security'?'fields':'none'});
    }
    if (style) {
      const v=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;
      if (el.type==='range') $('out-'+style).textContent=v;
      if (el.type==='color') document.querySelector(`[data-hex="${style}"]`).value=v;
      change(()=>{
        state.style[style]=v;
        if (style==='individual' && v) {
          for(const prefix of ['tr','bl']) {
            state.style[prefix+'Outer']=state.style.outer;state.style[prefix+'Inner']=state.style.inner;
          }
        }
      },{field:style,refresh:el.type==='checkbox'?'tools':'none'});
    }
    if (hex && /^#?[\da-f]{6}$/i.test(el.value)) {
      const color='#'+el.value.replace('#','').toUpperCase();
      document.querySelector(`[data-style="${hex}"]`).value=color;
      change(()=>state.style[hex]=color,{field:hex,refresh:'none'});
    }
  });
  document.addEventListener('focusout',e=>{
    const k=e.target.dataset.hex;
    if (k) e.target.value=state.style[k];
  });
  document.addEventListener('keydown',e=>{
    if (dialog.open || $('library').open || $('studio').open || !(e.ctrlKey||e.metaKey) || e.altKey) return;
    const k=e.key.toLowerCase();
    if (k==='s') {e.preventDefault();space.changed();space.flush().then(ok=>{if(ok) toast('Progetto salvato nel workspace');});return;}
    if (e.target.matches('input,textarea,select')) return;
    if (k==='z'||k==='y') {e.preventDefault();(e.shiftKey||k==='y'?actions.redo:actions.undo)();}
  });
  $('import').addEventListener('change',async e=>{
    const file=e.target.files[0];e.target.value='';
    if(!file) return;
    try {
      if(file.size>4000000) throw new Error('Il progetto supera i 4 MB.');
      const data=JSON.parse(await file.text());
      const next=Q.loadProject(data,state);
      if (next.style.logo==='custom') {
        const bytes=Uint8Array.from(atob(next.style.image.split(',')[1]),c=>c.charCodeAt(0));
        next.style.image=await Q.loadLogo(new Blob([bytes],{type:'image/png'}));
      }
      if(data.schema.startsWith('qroom-style/')) change(()=>{state=next;tab='style';});
      else if(!await space.create(file.name.replace(/\.json$/i,'').slice(0,60)||'Importato',{state:next})) return;
      toast('File caricato');
    } catch(err) {toast(err instanceof SyntaxError?'Il file non è un JSON valido.':err.message);}
  });
  function openStudio(image) {
    let payload;
    try { payload=Q.content(state.kind,state.fields[state.kind]); }
    catch (e) { toast(e.message); return; }
    const initial={...state.style};
    if (image) Object.assign(initial,Q.freshImage,{logo:'custom',image,plate:'clear',slot:'contour'});
    if (initial.logo==='none') Object.assign(initial,Q.freshImage,{logo:'bloom',logoSize:25,plate:'clear',slot:'contour'});
    Q.openStudio(payload,initial,style=>{
      draft=null;change(()=>{state.style=style;tab='logo';},{refresh:'tools'});
    },{
      summary:space.summary,resume:image?null:draft,
      onDraft:d=>{draft=d;space.changed();},
      onCancel:()=>{if(draft) {draft=null;space.changed();}else space.cleanHash();}
    });
    if(image) {draft={style:initial,image,pane:'source',tool:'move'};space.changed();}
  }
  async function setLogo(file) {
    if(!file) return;
    try {
      const image=await Q.loadLogo(file);
      openStudio(image);
    } catch(e) {toast(e.message);}
  }
  $('logoFile').addEventListener('change',e=>{setLogo(e.target.files[0]);e.target.value='';});
  for (const name of ['dragover','dragleave','drop']) document.addEventListener(name,e=>{
    if ($('studio').open || !e.dataTransfer.types.includes('Files')) return;
    e.preventDefault();
    const target=e.target.closest('#drop');
    if (!target) return;
    target.classList.toggle('over',name==='dragover');
    if (name==='drop') setLogo(e.dataTransfer.files[0]);
  });
  function demoKey() {
    const key=location.hash.slice(1).toLowerCase();
    return key==='fusione'||Object.hasOwn(Q.themes,key)?key:'';
  }
  async function demo() {
    const key=demoKey();
    if(!key||$('studio').open||dialog.open||$('library').open) return;
    const example=Q.blank();
    if(key==='fusione') {
      example.fields.url.url='https://h4meln.github.io/qroom/';
      Object.assign(example.style,{logo:'bloom',artMode:'both',shape:'dots',ink:'#341355',
        plate:'outline',logoPad:10,slot:'off',detail:'fine',strength:86,logoSize:24});
    } else {
      const sites={xtwitter:'x.com',threads:'www.threads.com',telegram:'telegram.org',discord:'discord.com'};
      example.fields.url.url='https://'+(sites[key]||'www.'+key+'.com')+'/';
      Q.selectSocial(example.style,key);
      Q.applyTheme(example.style,key);
      Object.assign(example.style,{radius:42,logoSize:25});
    }
    if(await space.create(Q.social[key]?.title||'Fusione',{state:example,tab:'logo'},true)) openStudio();
  }
  document.body.inert=true;
  space.start(!!demoKey()).then(demo).finally(()=>{document.body.inert=false;});
  window.addEventListener('hashchange',demo);
})();
