/* Progetti locali. IndexedDB conserva anche le immagini. Il registro temporaneo
   copre il caso in cui la scheda si chiuda durante una scrittura. */
(() => {
  'use strict';
  const Q=Qroom,$=id=>document.getElementById(id);
  const scope='qroom.workspace.1:', last=scope+'last', pending=scope+'pending:', local=scope+'project:';
  const uid=()=>crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
  const fresh=name=>({id:uid(),name,rev:'',keep:false,date:Date.now()});
  const validId=id=>typeof id==='string'&&/^[a-z0-9-]{8,64}$/i.test(id);
  function ids(prefix) {
    return Object.keys(localStorage).filter(k=>k.startsWith(prefix)&&validId(k.slice(prefix.length)));
  }
  async function storage() {
    let db;
    try {
      db=await new Promise((resolve,reject)=>{
        const req=indexedDB.open('qroom-workspace',1);
        req.onupgradeneeded=()=>req.result.createObjectStore('projects',{keyPath:'id'});
        req.onblocked=req.onerror=()=>reject(new Error('Archivio non disponibile'));
        req.onsuccess=()=>resolve(req.result);
      });
    } catch {
      const read=id=>JSON.parse(localStorage.getItem(local+id));
      return {
        all:async()=>ids(local).map(k=>read(k.slice(local.length))),
        get:async id=>read(id),
        put:async (project,base)=>{
          const current=read(project.id);
          const entry=resolveConflict(project,base,current);
          localStorage.setItem(local+entry.id,JSON.stringify(entry));
          return entry;
        },
        remove:async id=>localStorage.removeItem(local+id)
      };
    }
    db.onversionchange=()=>db.close();
    function run(mode,request) {
      return new Promise((resolve,reject)=>{
        const tx=db.transaction('projects',mode);
        let value;
        tx.oncomplete=()=>resolve(value);
        tx.onabort=()=>reject(tx.error||new Error('Scrittura interrotta'));
        request(tx.objectStore('projects'),result=>{value=result;});
      });
    }
    return {
      get:id=>run('readonly',(store,done)=>store.get(id).onsuccess=e=>done(e.target.result)),
      all:()=>run('readonly',(store,done)=>store.getAll().onsuccess=e=>done(e.target.result)),
      put:(project,base)=>run('readwrite',(store,done)=>{
        store.get(project.id).onsuccess=e=>{
          const entry=resolveConflict(project,base,e.target.result);
          store.put(entry);done(entry);
        };
      }),
      remove:id=>run('readwrite',store=>store.delete(id))
    };
  }
  function resolveConflict(record,base,current) {
    // Una scheda con una revisione vecchia non deve sovrascrivere l'altra.
    if(current?.rev===record.rev) return current;
    if((current?.rev||'')!==base) return {...record,id:uid(),name:record.name.slice(0,42)+' · Altra versione'};
    return record;
  }
  function workspace({snapshot,unpack,restore,toast,backup,importFile}) {
    const win=$('library'),status=$('saveState');
    let active=fresh('Il mio QR'),db,timer,dirty='',inFlight=null,view=0,broken=false;
    const urls=[];
    const forgetImages=()=>{view++;while(urls.length) URL.revokeObjectURL(urls.pop());};
    function feedback(label,problem=false) {
      status.textContent=label;
      status.classList.toggle('unsaved',problem);
      const lab=$('draftStatus');
      if(lab) lab.textContent=label;
    }
    function showName() {
      $('projectName').textContent=active.name;
      $('projectName').parentElement.setAttribute('aria-label','Rinomina il progetto '+active.name);
    }
    function title() {
      showName();
      $('rememberWifi').checked=active.keep;
      feedback(active.rev?'Salvato su questo browser':'Salvataggio automatico locale');
    }
    function point(id) {
      try {localStorage.setItem(last,id);} catch { /* Il progetto rimane in IndexedDB. */ }
      try {sessionStorage.setItem(last,id);} catch { /* La scheda non dispone di memoria. */ }
    }
    function selected() {
      try {return sessionStorage.getItem(last)||localStorage.getItem(last);} catch {return null;}
    }
    function cleanHash() {
      if(!location.hash) return;
      try {history.replaceState(null,'',location.pathname+location.search);} catch { /* file locale */ }
    }
    function entry() {
      return {...active,data:snapshot(active.keep),date:Date.now(),rev:dirty};
    }
    function failure() {
      feedback('Non salvato · Esporta JSON',true);
      toast('Impossibile salvare nel browser. Esporta una copia JSON dal menu File.');
    }
    function changed() {
      cleanHash();
      dirty=uid();broken=false;
      feedback('Salvataggio…');
      clearTimeout(timer);
      timer=setTimeout(flush,150);
    }
    function journal() {
      if(!dirty) return;
      try {
        const record=entry();
        localStorage.setItem(pending+active.id,JSON.stringify({record,base:active.rev}));
        point(active.id);
      } catch { /* Può mancare lo spazio per la copia temporanea. */ }
      flush();
    }
    async function flush() {
      clearTimeout(timer);
      if(inFlight) {await inFlight;return broken?false:flush();}
      if(!dirty) return true;
      if(!db) {failure();return false;}
      const record=entry(),base=active.rev;
      inFlight=(async()=>{
        try {
          const saved=await db.put(record,base);
          if(saved.id!==active.id) {
            active.id=saved.id;
            active.name=saved.name;
            showName();
            toast('Il progetto è cambiato in un’altra scheda. Salvata una copia.');
          }
          active.rev=saved.rev;active.date=saved.date;
          point(active.id);
          if(dirty===record.rev) {
            dirty='';broken=false;feedback('Salvato su questo browser');
          }
          try {
            const k=pending+record.id;
            if(JSON.parse(localStorage.getItem(k))?.record?.rev===record.rev) localStorage.removeItem(k);
          } catch { /* Sarà ricontrollato alla riapertura. */ }
        } catch {broken=true;failure();}
        finally {inFlight=null;}
      })();
      await inFlight;
      if(broken) return false;
      return dirty?flush():true;
    }
    function activate(record,loaded) {
      const {id,name,rev,date,keep}=record;
      active={id,name,rev,date,keep:!!keep};dirty='';broken=false;
      if(rev) point(id);
      title();
      restore(loaded);
    }
    async function start(demo=false) {
      let record;
      try {
        db=await storage();
        let wanted=selected();
        let keys=[];
        try {keys=ids(pending);} catch { /* Archivio principale indipendente. */ }
        for(const key of keys) {
          try {
            const {record:r,base}=JSON.parse(localStorage.getItem(key));
            if(!validId(r.id)||key!==pending+r.id) continue;
            unpack(r.data);
            const saved=await db.put(r,base);
            if(wanted===r.id) wanted=saved.id;
            localStorage.removeItem(key);
          } catch { /* Non eliminare una bozza non recuperata. */ }
        }
        if(demo) return;
        if(validId(wanted)) record=await db.get(wanted);
        if(!record) record=(await db.all()).sort((a,b)=>b.date-a.date)[0];
        if(record) {activate(record,unpack(record.data));return;}
      } catch {
        restore();title();
        if(!db) failure();
        else feedback('Recupero non riuscito · Workspace',true);
        return;
      }
      title();restore();
    }
    async function create(name,loaded=null,temporary=false) {
      if(!(await flush())) return false;
      if(!name) {
        const names=new Set((db?await db.all().catch(()=>[]):[]).map(r=>r.name));
        name='Nuovo QR';
        for(let i=2;names.has(name);i++) name='Nuovo QR '+i;
      }
      if(!temporary) cleanHash();
      win.close();
      activate(fresh(name),loaded);
      if(!temporary) {changed();return flush();}
      return true;
    }
    async function open(id) {
      if(!(await flush())) return;
      const r=await db.get(id);
      if(!r) return list();
      const data=unpack(r.data);
      cleanHash();win.close();activate(r,data);
    }
    function panel(title,content,compact=false) {
      forgetImages();
      win.classList.toggle('compact',compact);
      win.innerHTML=`<div class="row"><h2 id="libraryTitle">${title}</h2><button class="plain icon-btn" aria-label="Chiudi workspace" data-lib="close">${Q.icon('x')}</button></div>${content}`;
      if(!win.open) win.showModal();
    }
    async function list() {
      if(!(await flush())) {backup();return;}
      if(!db) {backup();return;}
      const rows=(await db.all()).sort((a,b)=>b.date-a.date);
      panel('Workspace',`<p class="help">Progetti salvati solo su questo browser. Se cancelli i dati del sito li perderai. Esporta un JSON per conservarne una copia.</p>
        <div class="lib-actions"><button class="new-project" data-lib="new">${Q.icon('plus')}Nuovo QR</button>
        <button data-lib="import">${Q.icon('folder')}Importa JSON</button>
        <button data-lib="backup">${Q.icon('save')}Esporta JSON</button></div>
        <div class="lib-grid"></div>`);
      const grid=win.querySelector('.lib-grid');
      if(!rows.length) grid.innerHTML='<p class="help">Modifica il primo QR e lo ritroverai qui.</p>';
      const token=view;
      for(const r of rows) {
        if(!validId(r.id)) continue;
        const el=document.createElement('article');
        el.dataset.id=r.id;
        el.className='lib-card'+(active.id===r.id?' current':'');
        const op=(key,name,symbol)=>`<button class="plain icon-btn" data-lib="${key}" aria-label="${name}" title="${name}">${Q.icon(symbol)}</button>`;
        el.innerHTML=`<button data-lib="open"><span class="lib-art">${Q.icon('style')}</span><strong></strong><small></small></button>
          <div class="row"><span class="lib-type"></span>${op('rename','Rinomina','edit')}${op('copy','Duplica','copy')}${op('delete','Elimina','trash')}</div>`;
        el.querySelector('strong').textContent=r.name;
        el.querySelector('strong').title=r.name;
        el.querySelector('small').textContent=(r.id===active.id?'Aperto · ':'')+new Date(r.date).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'});
        grid.append(el);
        try {
          const {state,draft}=unpack(r.data);
          el.querySelector('.lib-type').textContent=draft?'In Studio':Q.names[state.kind][0];
          if(state.kind==='wifi') {el.querySelector('.lib-art').innerHTML=Q.icon('wifi');continue;}
          const payload=Q.content(state.kind,state.fields[state.kind]);
          const art=await Q.design(payload,draft?.style||state.style,220);
          if(view!==token||!win.open) return;
          const img=new Image();
          img.alt='';img.src=URL.createObjectURL(Q.svgBlob(art.svg));urls.push(img.src);
          el.querySelector('.lib-art').replaceChildren(img);
        } catch { /* Una bozza incompleta può essere riaperta. */ }
      }
    }
    async function rename(id=active.id,back=false) {
      const r=id===active.id?active:await db.get(id);
      if(!r) return list();
      panel('Rinomina progetto',`<label class="control">Nome del progetto<input id="renameQR" maxlength="60" autocomplete="off"></label>
        <div class="duo"><button data-lib="${back?'back':'close'}">Annulla</button><button class="new-project" id="confirmName">Salva nome</button></div>`,true);
      const field=$('renameQR');
      field.value=r.name;field.focus();field.select();
      field.oninput=()=>$('confirmName').disabled=!field.value.trim();
      field.onkeydown=e=>{if(e.key==='Enter') $('confirmName').click();};
      $('confirmName').onclick=async()=>{
        if(!field.value.trim()) return;
        try {
          if(id===active.id) {
            active.name=field.value.trim();title();changed();
            if(!(await flush())) return;
          } else await db.put({...r,name:field.value.trim(),date:Date.now(),rev:uid()},r.rev);
          if(back) await list();else win.close();
        } catch {failure();}
      };
    }
    async function confirmDelete(id) {
      const r=await db.get(id);
      if(!r) return list();
      panel('Elimina progetto',`<p id="deleteName"></p><div class="duo"><button data-lib="back">Annulla</button>
        <button data-id="${id}" data-lib="remove" class="danger">Elimina</button></div>`,true);
      $('deleteName').textContent='Eliminare “'+r.name+'” da questo browser? Non potrai annullare questa operazione.';
    }
    win.addEventListener('click',async e=>{
      const button=e.target.closest('button[data-lib]');
      if(!button) return;
      const id=button.closest('[data-id]')?.dataset.id;
      try {
        switch(button.dataset.lib) {
          case 'close':win.close();break;
          case 'new':await create();break;
          case 'open':await open(id);break;
          case 'back':await list();break;
          case 'import':win.close();importFile();break;
          case 'backup':win.close();backup();break;
          case 'rename':await rename(id,true);break;
          case 'copy':{
            const r=await db.get(id);
            if(!r) return list();
            const existing=new Set((await db.all()).map(row=>row.name));
            const base=r.name.slice(0,46)+' · Copia';
            let name=base;
            for(let i=2;existing.has(name);i++) name=base+' '+i;
            await create(name,unpack(r.data));
            break;
          }
          case 'delete':await confirmDelete(id);break;
          case 'remove':{
            await db.remove(id);
            try {localStorage.removeItem(pending+id);} catch { /* Nessun registro locale. */ }
            if(active.id===id) {
              const next=(await db.all()).sort((a,b)=>b.date-a.date)[0];
              if(next) {await open(next.id);return;}
              activate(fresh('Il mio QR'),null);
            }
            await list();break;
          }
        }
      } catch {toast('Operazione non riuscita. Riprova ad aprire il workspace.');}
    });
    win.addEventListener('close',()=>{forgetImages();win.replaceChildren();});
    $('rememberWifi').addEventListener('change',()=>{active.keep=$('rememberWifi').checked;changed();});
    window.addEventListener('pagehide',journal);
    document.addEventListener('visibilitychange',()=>{if(document.hidden) journal();});
    return {start,changed,create,rename,flush,list:()=>list().catch(failure),cleanHash,
      summary:()=>status.textContent};
  }
  Q.workspace=workspace;
})();
