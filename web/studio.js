/* Studio logo. Le modifiche restano in una bozza fino ad Applica. */
(() => {
  'use strict';
  const Q=Qroom, {icon}=Q, $=id=>document.getElementById(id);
  const win=$('studio');
  const freshImage={fit:'contain',zoom:100,rotation:0,panX:0,panY:0,flip:false,cut:false,trim:false,tint:false,tolerance:30};
  const names={
    ...Q.titles,
    center:'Centro',imprint:'Impronta',both:'Fusione',source:'Logo',form:'Forma',edit:'Ritaglio',texture:'Trama',
    bloom:'Fiore',summit:'Vetta',sunset:'Tramonto',type:'Iniziali',heart:'Cuore',star:'Stella',wifi:'Wi-Fi',
    link:'Link',bolt:'Fulmine',globe:'Globo',coffee:'Caffè',music:'Musica',
    square:'Quadrato',round:'Morbido',circle:'Cerchio',hex:'Esagono',diamond:'Rombo',flower:'Petali',
    outline:'Sagoma',clear:'Trasparente',contain:'Adatta',cover:'Riempi',normal:'Normale',fine:'Fine',
    move:'Sposta',crop:'Ritaglia',auto:'Auto'
  };
  const labels=['Normale','Piccolo','Sfocato'];
  const explain=[
    'Lettura a 8 pixel per modulo',
    'Lettura a 3 pixel per modulo',
    'Lettura a 5 pixel per modulo con sfocatura simulata'
  ];
  const limit=(key,value)=>Math.min(Q.limits[key][1],Math.max(Q.limits[key][0],Math.round(value)));
  const next=()=>new Promise(resolve=>requestAnimationFrame(resolve));
  async function probe(drawing,payload,stop=()=>false,fast=false) {
    const source=await Q.imageFrom(Q.svgBlob(drawing.svg));
    const checks=[];
    for(const scale of [8,3,5]) {
      if(stop()) return [];
      const w=Math.round(drawing.count*scale/drawing.gridWidth);
      const h=Math.round(w*drawing.height/drawing.width);
      const ctx=Q.canvas(w,h);
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,0,0,w,h);
      if(scale===5) {
        const small=Q.canvas(Math.round(w*.45),Math.round(h*.45));
        small.imageSmoothingQuality='high';
        small.drawImage(ctx.canvas,0,0,small.canvas.width,small.canvas.height);
        ctx.drawImage(small.canvas,0,0,w,h);
      }
      let pass=false;
      try {
        pass=Q.matches(jsQR(ctx.getImageData(0,0,w,h).data,w,h,{inversionAttempts:'dontInvert'}),payload);
      } catch { /* Nessun risultato utilizzabile per questa prova. */ }
      checks.push(pass);
      if(fast&&!pass) break;
      await next();
    }
    return checks;
  }
  function launch(payload,initial,apply,{resume,onDraft,onCancel,summary}={}) {
    let s={...resume?.style||initial}, pane=resume?.pane||'source', tool=resume?.tool||(s.artMode==='imprint'?'crop':'move');
    let ticket=0, timer, objectURL, drag, drawing, image=resume?.image||s.image, finding=false, fileTicket=0, lens=false;
    let applied=false;
    const remember=()=>onDraft?.({style:{...s},pane,tool,image});
    const controller=new AbortController();
    const on=(target,name,fn,opts={})=>target.addEventListener(name,fn,{...opts,signal:controller.signal});
    const b=(key,value,body=names[value],name=names[value],current=s[key])=>
      `<button type="button" data-choice="${key}" data-option="${value}" aria-pressed="${current===value}" aria-label="${name}" title="${name}">${body}</button>`;
    const action=(act,text,symbol='',css='')=>`<button data-cmd="${act}" class="${css}">${symbol?icon(symbol):''}${text}</button>`;
    const row=(name,body,extra='')=>`<div class="lab-unit"><div class="row"><strong>${name}</strong>${extra}</div>${body}</div>`;
    const segment=(key,values=Q.choices[key])=>`<div class="segment">${values.map(v=>b(key,v)).join('')}</div>`;
    const range=(key,title,suffix='%',extra='')=>{
      const [min,max]=Q.limits[key];
      return `<div class="lab-unit"><div class="row"><label for="s-${key}" class="label">${title}</label><span class="lab-val">${extra}<output id="v-${key}">${s[key]}</output>${suffix}</span></div><input id="s-${key}" type="range" min="${min}" max="${max}" data-prop="${key}" value="${s[key]}"></div>`;
    };
    const toggle=(key,name)=>`<label class="toggle"><input data-prop="${key}" type="checkbox" ${s[key]?'checked':''}>${name}</label>`;
    const color=(key,title)=>`<label class="color-chip"><input type="color" data-prop="${key}" value="${s[key]}">${title}</label>`;
    const hint=text=>`<p class="help">${text}</p>`;
    win.innerHTML=`<div class="lab-top row"><h2 id="studioTitle">${icon('studio')} Studio logo</h2><span id="draftStatus"></span>
      <button class="plain icon-btn" data-cmd="cancel" aria-label="Chiudi Studio logo">${icon('x')}</button></div>
      <div class="lab-body">
        <section class="lab-view" aria-label="Composizione">
          <div class="lab-mode" id="labMode"></div>
          <div class="lab-stage">
            <img id="proof" draggable="false" alt="QR personalizzato. Trascina o usa i tasti freccia per spostare il logo." tabindex="0" hidden>
            <button type="button" class="lab-lens" data-cmd="lens" title="Ingrandisci il logo per ritagliare" aria-label="Lente sul logo" aria-pressed="false">${icon('loupe')}</button>
            <div id="labMessage" role="status" hidden></div>
          </div>
          <div id="labMove"></div>
          <div class="lab-audit"><div class="row"><strong id="score" role="status">Verifica in corso…</strong><span id="maskInfo"></span></div><div id="checks"></div></div>
        </section>
        <section class="lab-settings" aria-label="Regolazioni">
          <div id="labPanes"></div>
          <div id="labPanel"></div>
        </section>
      </div>
      <div class="lab-foot"><button class="plain" data-cmd="reset">${icon('reset')}Ripristina</button>
      <div id="labNote" role="status"></div>
      ${action('cancel','Annulla','','secondary')}<button id="applyLogo" class="primary" data-cmd="apply" disabled>${icon('check')}Applica</button></div>
      <input id="studioFile" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" hidden>`;
    const proof=$('proof'), panel=$('labPanel');
    $('draftStatus').textContent=summary?.()||'';
    function magnify() {
      const button=win.querySelector('.lab-lens');
      button.hidden=s.artMode==='imprint';
      if(button.hidden || tool==='move') lens=false;
      button.setAttribute('aria-pressed',String(lens));
      button.title=lens?'Torna al QR intero':'Ingrandisci il logo per ritagliare';
      if (!lens||!drawing) {proof.style.transform='';return;}
      const {gridWidth,gridTop,width,height}=drawing;
      const scale=Math.min(9,.70/(gridWidth*s.logoSize/100));
      const x=-gridWidth*s.logoX, y=50-(gridTop*100+gridWidth*(50+s.logoY))*width/height;
      proof.style.transform=`scale(${scale}) translate(${x}%,${y}%)`;
    }
    function navigation() {
      const printed=s.artMode==='imprint';
      if(printed){tool='crop';if(pane==='form') pane='texture';}
      $('labMode').innerHTML=segment('artMode');
      $('labPanes').innerHTML=['source',...printed?[]:['form'],'edit','texture']
        .map(v=>b('pane',v,names[v],names[v],pane)).join('');
      $('labMove').innerHTML=`<div class="lab-bar">${printed?'':b('tool','move',icon('move')+'Sposta','Sposta logo',tool)}
        ${b('tool','crop',icon('crop')+'Ritaglia','Ritaglia immagine',tool)}
        ${action('home','Centra','focus','plain')}</div>
        <p class="help">${tool==='move'?'Trascina sul QR per posizionare il logo.':'Trascina per inquadrare. Usa la rotella per lo zoom.'}</p>`;
      proof.alt=tool==='move'?'Sposta il logo con il trascinamento o i tasti freccia':'Trascina o usa i tasti freccia per regolare il ritaglio';
      magnify();
    }
    function palette(colors) {
      if(!$('autoColors')) return;
      $('autoColors').innerHTML=colors.length?row('Colori dall’immagine',`<div class="from-image">${colors.map(c=>
        `<button title="Usa ${c} nel QR" aria-label="Usa ${c} nel QR" data-ink="${c}" style="--swatch:${c}"></button>`).join('')}</div>`)+
        hint('Scegli una tinta per i moduli. I colori chiari vengono scuriti per il contrasto.'):'';
    }
    function options(resetScroll=false) {
      navigation();
      const scroll=resetScroll?0:panel.scrollTop;
      let html='';
      const central=s.artMode!=='imprint',print=s.artMode!=='center';
      if(pane==='source') {
        html+=`<button class="lab-upload" data-cmd="upload">${image?'<img id="artThumb" alt="">':icon('upload')}
          <span>${image?'Sostituisci immagine':'Carica o trascina un’immagine'}<small>PNG, JPG, SVG, WebP · 5 MB</small></span></button>`;
        if(image&&s.logo!=='custom') html+=action('useImage','Riusa la mia immagine','image','plain accent');
        if(s.logo==='custom') {
          html+=toggle('cut','Rimuovi sfondo uniforme')+(s.cut?range('tolerance','Tolleranza',''):toggle('trim','Rifila margini trasparenti'));
        }
        if(s.logo==='type') html+='<label class="control">Iniziali<input id="initials" type="text" data-prop="initials" maxlength="3"></label>';
        const sizing=(central?range('logoSize','Dimensione logo','%',action('find','Trova misura','spark','plain accent find')):'')+
          (print?range('printSize','Ampiezza impronta')+range('strength','Intensità'):'');
        if(!Q.social[s.logo]) html+=sizing;
        if(s.logo==='custom') html+=toggle('tint','Applica una tinta')+(s.tint?color('logoColor','Tinta logo'):'')+'<div id="autoColors"></div>';
        if(Q.logos[s.logo]||s.logo==='type') html+=`<div class="chips">${color('logoColor','Simbolo')}${s.plate==='clear'?'':color('plateColor','Base')}</div>`;
        const icons=[...Object.keys(Q.marks),'type',...Object.keys(Q.logos)];
        html+=row('Social',`<div class="lab-symbols">${Q.socialTiles('lab-',b)}</div>`,
          Q.social[s.logo]?`<span class="lab-val">${Q.social[s.logo].title}</span>`:'');
        html+=Q.suggestion(s);
        if(Q.social[s.logo]) {
          html+=sizing+row('Colore dell’icona',segment('socialTone'));
          if(s.socialTone==='custom') html+=color('logoColor','Tinta dell’icona');
          html+=hint('L’icona cambia solo il disegno. Dopo Applica, inserisci il tuo link in Contenuto.');
        }
        html+=row('Simboli',`<div class="lab-symbols">${icons.map(key=>b('logo',key,key==='type'?'<b>Aa</b>':
          `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${Q.marks[key]||Q.logos[key]}</svg>`)).join('')}</div>`);
        html+=hint(print?'La trama segue i toni del disegno. I centri dei moduli conservano i colori del QR.':
          '“Trova misura” prova larghezze dal 42% all’8% a passi di due punti e sceglie la prima che supera le tre letture.');
      }
      if(pane==='form') {
        html+=row('Spazio per il logo',segment('slot'));
        if(s.slot!=='off') html+=range('clearance','Distanza dai moduli','% di un modulo');
        html+=hint(s.slot==='off'?'Il logo si sovrappone alla trama.':
          (s.slot==='grid'?'La griglia lascia liberi moduli interi. ':'I moduli si riducono lungo il contorno. ')+
          (s.plate==='clear'?'La base trasparente segue il profilo del logo.':'Scegli Trasparente per seguire il profilo del logo.')+
          (s.logo==='custom'&&!s.cut?' Se la foto ha un fondo pieno, rimuovilo nella scheda Logo.':''));
        const shapes=['outline','clear','round','circle','square','hex','diamond','flower','heart'];
        html+=row('Forma della base',`<div class="lab-shapes">${shapes.map(k=>b('plate',k,
          (k==='clear'?icon('blank'):k==='outline'?`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">${Q.logos.star}</svg>`:
          `<svg viewBox="0 0 100 100" fill="currentColor"><path d="${Q.plates[k]}"/></svg>`)+names[k])).join('')}</div>`);
        html+=range('logoRatio','Proporzioni')+range('logoPad',s.plate==='outline'?'Spessore sagoma':'Spazio interno');
        if(s.plate!=='clear') html+=range('strokeWidth','Bordo')+
          `<div class="chips">${color('plateColor','Base')}${color('strokeColor','Bordo')}</div>`;
        if(s.plate==='outline') html+=hint('La sagoma segue i bordi visibili. Per un risultato migliore usa un PNG trasparente o rimuovi lo sfondo.');
      }
      if(pane==='edit') {
        html+=row('Inquadratura',segment('fit'))+range('zoom','Zoom')+range('rotation','Rotazione','°')+
          `<div class="duo">${b('flip',String(!s.flip),icon('flip')+'Specchia','Specchia',String(false))}${action('clearCrop','Azzera','reset')}</div>`+
          range('panX','Ritaglio orizzontale')+range('panY','Ritaglio verticale');
        if(central) html+=range('logoX','Posizione orizzontale')+range('logoY','Posizione verticale');
      }
      if(pane==='texture') {
        html+=row('Trama dei moduli',`<div class="lab-masks">${Q.choices.mask.map((v,i)=>b('mask',v,i?String(i):'Auto',i?'Trama '+i:'Trama automatica')).join('')}</div>`);
        html+=hint('Auto confronta otto trame QR valide e sceglie quella che segue meglio i toni del disegno. Ogni trama contiene gli stessi dati.');
        if(print) html+=row('Densità minima',segment('detail'))+range('printSize','Ampiezza impronta')+range('strength','Intensità');
        else html+=action('tryPrint','Prova Impronta','layers');
        html+=`<div class="chips">${color('ink','Moduli')}${color('bg','Sfondo')}</div>`;
        html+=hint('Le prove simulano una scansione normale, una in piccolo e una sfocata. Prima di stampare prova il QR reale con più telefoni.');
      }
      panel.innerHTML=html;
      if($('initials')) $('initials').value=s.initials;
      if($('artThumb')) $('artThumb').src=image;
      if(s.logo==='custom'&&drawing) palette(drawing.colors||[]);
      panel.scrollTop=scroll;
    }
    function sync(key) {
      const input=$('s-'+key);
      if(input) {input.value=s[key];$('v-'+key).textContent=s[key];}
    }
    function audit(results=[]) {
      const score=results.filter(Boolean).length;
      $('score').textContent=results.length?score+' su 3 letture riuscite':'Verifica in corso…';
      $('score').className=results.length?score===3?'pass':'caution':'';
      $('checks').innerHTML=labels.map((v,i)=>`<span class="${results.length?results[i]?'pass':'caution':''}" title="${explain[i]}">${icon(results.length?results[i]?'ok':'warn':'scan')}${v}</span>`).join('');
    }
    const note=text=>$('labNote').textContent=text;
    function failure(e) {
      proof.hidden=true;
      $('labMessage').textContent=e.message||'Anteprima non disponibile.';
      $('labMessage').hidden=false;
      $('applyLogo').disabled=true;
      $('score').textContent='Controlla le impostazioni';
      $('maskInfo').textContent='';
    }
    function display(d) {
      drawing=d;
      magnify();
      const prev=objectURL;
      objectURL=URL.createObjectURL(Q.svgBlob(d.svg));
      proof.src=objectURL;
      if(prev) URL.revokeObjectURL(prev);
      proof.hidden=false;
      $('labMessage').hidden=true;
      $('maskInfo').textContent='Trama '+(d.mask+1)+' · H'+(d.omitted?' · '+d.omitted+' liberi':'');
      $('maskInfo').title=d.omitted?'Moduli scuri rimossi per fare spazio al logo':'Correzione degli errori H';
      if(s.logo==='custom') palette(d.colors);
    }
    async function update(message='',record=true) {
      if(record) remember();
      const token=++ticket;
      const stale=()=>token!==ticket||!win.open;
      clearTimeout(timer);
      note(message);
      finding=false;
      $('applyLogo').disabled=true;
      audit();
      await next();
      if(stale()) return;
      try {
        const d=await Q.design(payload,s,920);
        if(stale()) return;
        display(d);
        timer=setTimeout(async()=>{
          try {
            const checks=await probe(d,payload,stale);
            if(stale()) return;
            audit(checks);
            $('applyLogo').disabled=false;
            if(d.contrast<3) note('Contrasto basso. Scurisci i moduli.');
            else if(d.protectedCount) note('Il logo è vicino a un riferimento del QR. Riducilo o spostalo per evitare tagli.');
            else if(!message&&checks.includes(false)) note('Prova a ridurre dimensione o intensità.');
          } catch(e) {if(!stale()) failure(e);}
        },130);
      } catch(e) {if(!stale()) failure(e);}
    }
    async function findSize() {
      if(finding) {update('Ricerca interrotta.');return;}
      const token=++ticket,stale=()=>token!==ticket||!win.open;
      finding=true;
      clearTimeout(timer);$('applyLogo').disabled=true;
      audit();
      try {
        for(let size=42;size>=8;size-=2) {
          if(stale()) return;
          note('Prova al '+size+'%…');
          const d=await Q.design(payload,{...s,logoSize:size},920);
          if(stale()) return;
          if(d.protectedCount) {await next();continue;}
          const all=await probe(d,payload,stale,true);
          if(stale()) return;
          if(all.length===3&&all.every(Boolean)) {
            s.logoSize=size;sync('logoSize');
            update('Misura trovata · '+size+'%');
            return;
          }
          await next();
        }
        if(!stale()) update('Nessuna misura ha superato tutte le prove.');
      } catch(e) {if(!stale()) {finding=false;failure(e);}}
    }
    function pickLogo(logo) {
      Object.assign(s,freshImage,{logo,image:logo==='custom'?image:''});
      if(logo==='custom') Object.assign(s,{plate:'clear',slot:'contour'});
      if(Q.social[logo]) Q.selectSocial(s,logo);
      pane='source';options(true);update();
    }
    async function load(file) {
      if(!file) return;
      const id=++fileTicket;
      try {
        const data=await Q.loadLogo(file);
        if(!win.open||id!==fileTicket) return;
        image=data;pickLogo('custom');
      } catch(e) {if(win.open&&id===fileTicket) note(e.message);}
    }
    function center() {
      const keys=tool==='crop'?['panX','panY']:['logoX','logoY'];
      for (const k of keys) {s[k]=0;sync(k);}
      update();
    }
    on(win,'click',e=>{
      const el=e.target.closest('button');
      if(!el||el.disabled) return;
      const {cmd,choice:key,option:value,ink}=el.dataset;
      if(cmd==='cancel') {win.close();return;}
      if(cmd==='apply') {applied=true;win.close();apply({...s});return;}
      if(cmd==='upload') {$('studioFile').click();return;}
      if(cmd==='lens') {lens=!lens;tool='crop';if(lens) pane='edit';options(true);remember();return;}
      if(cmd==='useImage') {pickLogo('custom');return;}
      if(cmd==='find') {findSize();return;}
      if(el.dataset.theme) Q.applyTheme(s,el.dataset.theme,el.dataset.part);
      if(cmd==='home') {center();return;}
      if(cmd==='reset') {s={...initial};image=s.image;pane='source';tool='move';}
      if(cmd==='clearCrop') Object.assign(s,{zoom:100,rotation:0,panX:0,panY:0,flip:false,fit:'contain'});
      if(cmd==='tryPrint') {s.artMode='imprint';tool='crop';}
      if(key==='pane') {pane=value;tool=pane==='edit'||s.artMode==='imprint'?'crop':'move';options(true);remember();return;}
      if(key==='tool') {tool=value;navigation();remember();return;}
      if(key==='logo') {pickLogo(value);return;}
      if(key==='flip') s.flip=!s.flip;
      else if(key) {
        s[key]=value;
        if(key==='artMode') tool=value==='imprint'?'crop':'move';
      }
      if(ink) {
        let channels=ink.slice(1).match(/../g).map(c=>parseInt(c,16));
        const hex=()=>'#'+channels.map(c=>c.toString(16).padStart(2,'0')).join('');
        for(let i=0;i<16 && Q.contrast(hex(),s.bg)<4.5;i++) channels=channels.map(c=>Math.floor(c*.88));
        Object.assign(s,{ink:hex(),gradient:'solid',separate:false});
      }
      options();update();
    });
    on(win,'input',e=>{
      const el=e.target,k=el.dataset.prop;
      if(!k) return;
      s[k]=el.type==='range'?+el.value:el.type==='checkbox'?el.checked:el.value;
      if(el.type==='range') sync(k);
      if(el.type==='checkbox') options();
      update();
    });
    on($('studioFile'),'change',e=>{load(e.target.files[0]);e.target.value='';});
    for(const name of ['dragover','drop']) on(win,name,e=>{
      if(!e.dataTransfer.types.includes('Files')) return;
      e.preventDefault();
      if(name==='drop') load(e.dataTransfer.files[0]);
    });
    on(win,'paste',e=>{
      if(!e.clipboardData.files.length) return;
      e.preventDefault();load(e.clipboardData.files[0]);
    });
    const axes=()=>tool==='move'?['logoX','logoY']:['panX','panY'];
    function nudge(x,y) {
      const keys=axes();
      const coords=[x,y].map((v,i)=>limit(keys[i],v));
      if(keys.every((k,i)=>s[k]===coords[i])) return;
      keys.forEach((k,i)=>{s[k]=coords[i];sync(k);});
      update();
    }
    on(proof,'pointerdown',e=>{
      if(!drawing || e.button!==0) return;
      const [x,y]=axes();
      const grid=proof.getBoundingClientRect().width*drawing.gridWidth;
      const {w,h}=Q.layout(s,s.artMode==='imprint');
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,a:s[x],b:s[y],dx:grid*(tool==='crop'?w:1),dy:grid*(tool==='crop'?h:1)};
      proof.setPointerCapture(e.pointerId);
      proof.classList.add('moving');
    });
    on(proof,'pointermove',e=>{
      if(drag?.id!==e.pointerId) return;
      nudge(drag.a+(e.clientX-drag.x)*100/drag.dx,drag.b+(e.clientY-drag.y)*100/drag.dy);
    });
    on(proof,'lostpointercapture',()=>{drag=null;proof.classList.remove('moving');});
    on(proof,'dblclick',center);
    on(proof,'keydown',e=>{
      const dir={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
      if(!dir) return;
      e.preventDefault();
      const [a,b]=axes(), step=e.shiftKey?5:1;
      nudge(s[a]+step*dir[0],s[b]+step*dir[1]);
    });
    on(proof,'wheel',e=>{
      if(e.ctrlKey||e.metaKey) return;
      e.preventDefault();
      const k=tool==='move'?'logoSize':'zoom';
      s[k]=limit(k,s[k]-Math.sign(e.deltaY)*(tool==='move'?1:5));
      sync(k);update();
    },{passive:false});
    on(win,'close',()=>{
      ticket++;fileTicket++;clearTimeout(timer);controller.abort();
      if(objectURL) URL.revokeObjectURL(objectURL);
      win.replaceChildren();
      if(!applied) onCancel?.();
    });
    options();
    win.showModal();
    update('',false);
  }
  Object.assign(Q,{openStudio:launch,freshImage,probe});
})();
