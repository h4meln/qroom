/* Controlli dell'editor. I valori digitati sono assegnati via proprietà del DOM. */
(() => {
  'use strict';
  const Q=Qroom, {icon}=Q;
  const $=id=>document.getElementById(id);
  const names={
    url:['Link','link'], text:['Testo','text'], wifi:['Wi-Fi','wifi'],
    contact:['Contatto','contact'], email:['E-mail','email'], sms:['SMS','sms']
  };
  const tabs={style:['Stile','style'],color:['Colori','paint'],logo:['Logo','image'],frame:['Cornice','frame'],advanced:['Opzioni','sliders']};
  const titles={
    bubble:'Fumetto',handset:'Cornetta con disco',receiver:'Cornetta',camera:'Fotocamera',lens:'Obiettivo',screen:'Schermo',
    letterF:'Facebook',plane:'Aeroplano',play:'Riproduci',note:'Nota',inMark:'LinkedIn',cross:'X',waves:'Onde',
    pad:'Controller',pin:'Pinterest',loop:'Threads',contour:'Incastro',grid:'A griglia',off:'Sovrapposto',
    brand:'Originale',ink:'Come il QR',custom:'A scelta',
    square:'Quadrato',soft:'Morbido',round:'Arrotondato',circle:'Cerchio',leaf:'Foglia',petal:'Petalo',
    dots:'Punti',fluid:'Fluido',horizontal:'Orizzontale',vertical:'Verticale',
    heart:'Cuore',star:'Stella',wifi:'Wi-Fi',link:'Link',bolt:'Fulmine',globe:'Globo',coffee:'Caffè',music:'Musica',
    none:'Nessuna',edge:'Bordo',top:'Sopra',bottom:'Sotto',tag:'Etichetta',line:'Testo',
    solid:'Tinta unita',linear:'Lineare',radial:'Radiale'
  };
  const press=b=>`aria-pressed="${!!b}"`;
  function menu(items,current,key) {
    return Object.entries(items).map(([v,[text,i]])=>`<button data-${key}="${v}" ${press(current===v)}>${icon(i)}${text}</button>`).join('');
  }
  function showFields({kind,fields}) {
    $('kinds').innerHTML=menu(names,kind,'kind');
    const f=fields[kind];
    const input=(key,title,placeholder,type='text',half=false)=>`<label class="${half?'half':''}">${title}<input type="${type}" maxlength="5000" autocomplete="off" data-field="${key}" placeholder="${placeholder}"></label>`;
    const area=(key,title,placeholder)=>`<label>${title}<textarea data-field="${key}" rows="3" maxlength="5000" placeholder="${placeholder}"></textarea></label>`;
    const tel=input('phone','Telefono','+39 333 1234567','tel',kind==='contact');
    const email=input('email','Indirizzo e-mail','nome@esempio.it','email',kind==='contact');
    const options={
      url:`<div><label class="label" for="url">Indirizzo web</label><div class="address">${icon('globe')}<input id="url" type="url" inputmode="url" autocomplete="off" maxlength="5000" data-field="url" placeholder="esempio.it/pagina" spellcheck="false"><button class="plain icon-btn" data-action="clear" title="Cancella indirizzo" aria-label="Cancella indirizzo">${icon('x')}</button></div></div>`,
      text:area('text','Testo','Scrivi una frase o incolla il contenuto da codificare'),
      email:email+input('subject','Oggetto','Facoltativo')+area('body','Messaggio','Facoltativo'),
      sms:tel+area('body','Messaggio','Facoltativo'),
      contact:input('first','Nome','Luca','text',true)+input('last','Cognome','Rossi','text',true)+tel+email+input('org','Organizzazione','Facoltativa','text',true)+input('site','Sito web','Facoltativo','text',true),
      wifi:input('ssid','Nome della rete','SSID','text',true)+
        '<label class="half">Sicurezza<select data-field="security"><option value="WPA">WPA / WPA2 / WPA3</option><option>WEP</option><option value="nopass">Aperta</option></select></label>'+
        (f.security==='nopass'?'':input('password','Password','Password di rete','password'))+
        '<label class="toggle"><input type="checkbox" data-field="hidden">Rete nascosta</label><p class="help">Chiunque legga il QR potrà vedere i dati della rete.</p>'
    };
    $('fields').innerHTML=options[kind];
    $('rememberRow').hidden=kind!=='wifi'||f.security==='nopass';
    for (const el of $('fields').querySelectorAll('[data-field]'))
      el[el.type==='checkbox'?'checked':'value']=f[el.dataset.field];
  }
  const demo=[[1,1,0,1],[0,1,0,0],[1,0,1,1],[1,1,0,1]];
  const swatches=['#101010','#15213D','#314ACE','#6D2ECC','#9E1E68','#B81B34','#A84807','#006759','#10517B','#374A21'];
  const samples=Q.presets.map((_,i)=>Q.render('qroom',{...Q.preset(i),border:0,bg:Q.presets[i][7]},64,'sample'+i).svg);
  function example(key,v) {
    let path='';
    if (key==='shape') path=Q.drawCells(demo,{...Q.base,shape:v,radius:36},true);
    else if (key==='eye') path=Q.eyePath(v,0,0)+Q.eyePath(v,100,0)+Q.eyePath('square',200,0);
    else return `<svg aria-hidden="true" viewBox="155 155 390 390">${Q.coreMark(v,0,'currentColor','#FFFFFF')}</svg>`;
    return `<svg aria-hidden="true" viewBox="0 0 ${key==='shape'?'400 400':'700 700'}" fill="currentColor"><path fill-rule="evenodd" d="${path}"/></svg>`;
  }
  function socialTiles(prefix,button) {
    return Object.entries(Q.social).map(([key,item])=>button('logo',key,
      `<svg aria-hidden="true" viewBox="0 0 24 24">${Q.socialMark(key,'brand',Q.base,prefix+key)}</svg>`,item.title)).join('');
  }
  const same=(s,part)=>Object.keys(part).every(k=>s[k]===part[k]);
  function cornerTile(key) {
    const {colors:{ink},corners:{eye,core}}=Q.themes[key];
    return `<svg viewBox="0 0 700 700" aria-hidden="true"><path fill="${ink}" fill-rule="evenodd" d="${Q.eyePath(eye,0,0)+Q.eyePath(eye,100,0)}"/>${Q.coreMark(core,0,ink,'#FFFFFF',ink)}</svg>`;
  }
  function suggestion(s) {
    const key=s.logo,t=Q.themes[key];
    if(!t) return '';
    const name=Q.social[key].title, eyes=same(s,t.corners),colors=same(s,t.colors);
    const c=t.colors, ramp=[c.ink,...c.threeTone?[c.mid]:[],c.end].join(',');
    const choose=(part,label,body,on)=>`<button data-theme="${key}" data-part="${part}" aria-label="${label} ${name}" ${press(on)}>${body}${label}${on?icon('check'):''}</button>`;
    return `<div class="suggestion"><div class="row"><strong>Tema ${name}</strong>${choose('all','Applica tutto','',eyes&&colors)}</div>
      <div class="duo">${choose('corners','Angoli',cornerTile(key),eyes)}${choose('colors','Colori',`<i style="background:linear-gradient(115deg,${ramp})"></i>`,colors)}</div></div>`;
  }
  function thumb(v) {
    const y=v==='top'?9:1;
    const tag=['none','edge'].includes(v)?'':`<rect x="${v==='tag'?4:1}" y="${v==='top'?1:34}" width="${v==='tag'?26:32}" height="8" rx="3" fill="currentColor"/><path stroke="white" d="M11 ${v==='top'?5:38}h12"/>`;
    return `<svg aria-hidden="true" viewBox="0 0 34 44">${v==='none'?'':`<rect x="1" y="${y}" width="32" height="32" rx="4" fill="none" stroke="currentColor" stroke-width="${v==='line'?0:2}"/>`}${tag}<g transform="translate(5 ${y+4}) scale(.06)"><path fill="currentColor" d="${Q.drawCells(demo,Q.base,true)}"/></g></svg>`;
  }
  function showTools(state,tab) {
    $('tabs').innerHTML=menu(tabs,tab,'tab');
    const s=state.style;
    const group=(title,body,cls='',note='')=>`<div><div class="row"><strong>${title}</strong>${note?`<span class="small-text">${note}</span>`:''}</div><div class="${cls}">${body}</div></div>`;
    const choose=(key,v,body,title=titles[v])=>`<button data-key="${key}" data-val="${v}" title="${title}" aria-label="${title}" ${press(s[key]===v)}>${body}</button>`;
    const options=(key,title)=>group(title,Q.choices[key].map(v=>choose(key,v,example(key,v))).join(''),key==='shape'?'choices':'choices eyes',titles[s[key]]);
    const segment=(key,title,values=Q.choices[key])=>group(title,values.map(v=>choose(key,v,titles[v]||v,titles[v]||v)).join(''),'segment');
    const toggle=(key,title)=>`<label class="toggle"><input type="checkbox" data-style="${key}" ${s[key]?'checked':''}>${title}</label>`;
    const range=(key,title,suffix='%',min=Q.limits[key][0],max=Q.limits[key][1])=>`<label class="control"><span class="row">${title}<span class="small-text"><output id="out-${key}">${s[key]}</output>${suffix}</span></span><input type="range" min="${min}" max="${max}" value="${s[key]}" data-style="${key}"></label>`;
    const color=(key,title)=>`<div><strong>${title}</strong><div class="fieldbox"><input type="color" aria-label="${title}" value="${s[key]}" data-style="${key}"><input type="text" spellcheck="false" maxlength="7" aria-label="${title}, codice esadecimale" value="${s[key]}" data-hex="${key}"></div></div>`;
    const duo=(a,b)=>`<div class="duo">${a}${b}</div>`;
    let html='';
    if (tab==='style') {
      const tiles=Q.presets.map(([name,,,,,,,bg],i)=>{
        const p=Q.preset(i);
        const on=['shape','eye','core','ink','gradient','bg'].every(k=>s[k]===p[k])&&(s.gradient==='solid'||s.end===p.end)&&!s.separate;
        return `<button data-preset="${i}" style="--sample:${bg}" aria-label="${name}" title="${name}" ${press(on)}>${samples[i]}${on?'<span class="selected">'+icon('check')+'</span>':''}</button>`;
      }).join('');
      html=group('Stili pronti',tiles,'choices presets')+options('shape','Forma dei moduli')+options('eye','Forma degli angoli')+
        options('core','Centro degli angoli')+
        group('Angoli social',Object.keys(Q.themes).map(key=>`<button data-theme="${key}" data-part="corners"
          title="Angoli ${Q.social[key].title}" aria-label="Angoli ${Q.social[key].title}" ${press(same(s,Q.themes[key].corners))}>${cornerTile(key)}</button>`).join(''),'choices social-eyes');
      if(!['horizontal','vertical'].includes(s.shape)) html+=`<details><summary>Dettagli delle forme</summary><div>
        ${['round','fluid'].includes(s.shape)?range('radius','Arrotondamento'):''}
        ${['square','round','dots'].includes(s.shape)?range('gap','Spazio tra i moduli'):''}</div></details>`;
    }
    if (tab==='color') {
      html=segment('gradient','Riempimento')+
        duo(color('ink',s.gradient==='solid'?'Codice':'Inizio'),s.gradient==='solid'?color('bg','Sfondo'):color('end','Fine'))+
        group('Colori rapidi',swatches.map(c=>`<button title="${c}" aria-label="Usa ${c}" data-swatch="${c}" style="--swatch:${c}"></button>`).join(''),'palette')+
        (s.gradient!=='solid'?duo(color('bg','Sfondo'),s.gradient==='linear'?range('angle','Angolo','°'):''):'')+
        (s.gradient!=='solid'?toggle('threeTone','Sfumatura a tre colori')+(s.threeTone?color('mid','Colore intermedio'):''):'')+
        toggle('separate','Colori personalizzati per gli angoli');
      if (s.separate) {
        html+=toggle('individual','Regola ogni angolo separatamente');
        for (const [prefix,name] of [['','In alto a sinistra'],['tr','In alto a destra'],['bl','In basso a sinistra']]) {
          if (!s.individual && prefix) break;
          if (s.individual) html+=`<strong>${name}</strong>`;
          html+=duo(color(prefix?prefix+'Outer':'outer','Anello'),color(prefix?prefix+'Inner':'inner','Centro'));
        }
      }
    }
    if (tab==='logo') {
      html=`<div class="logo-actions"><button class="drop" id="drop" data-action="logo">${s.logo==='custom'?'<img alt="" id="customLogo">':icon('upload')}${s.logo==='custom'?'Sostituisci logo':'Carica o trascina'}<span class="help">PNG, JPG, SVG, WebP · 5 MB</span></button><button class="studio-open" data-action="studio">${icon('studio')}Apri Studio logo<span>Ritaglio, sagoma e impronta</span></button></div>`+
        group('Social',socialTiles('main-',choose),'choices socials',Q.social[s.logo]?.title)+
        suggestion(s)+
        group('Simboli',choose('logo','none',icon('blank'),'Senza logo')+Object.entries(Q.logos).map(([key,path])=>
          choose('logo',key,`<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">${path}</svg>`)).join(''),'logos');
      if (s.logo!=='none') {
        const mode={center:'Centro',imprint:'Impronta',both:'Fusione'}[s.artMode];
        html+=`<div class="row"><strong>${mode}</strong><button class="plain accent" data-key="logo" data-val="none">Rimuovi logo</button></div>`;
        if(Q.social[s.logo]) {
          html+='<p class="help">L’icona cambia solo il disegno. Inserisci il link del profilo in Contenuto.</p>';
          html+=segment('socialTone','Colore dell’icona');
          if(s.socialTone==='custom') html+=color('logoColor','Tinta dell’icona');
        }
        if(s.artMode!=='imprint') {
          html+=range('logoSize','Dimensione centrale')+segment('slot','Spazio per il logo');
          if(s.slot!=='off') html+=range('clearance','Distanza dai moduli','% di un modulo');
        }
        if(s.artMode!=='center') html+=range('strength','Intensità impronta');
        if(s.artMode!=='imprint'&&(s.plate!=='clear'||Q.logos[s.logo]||s.logo==='type'||s.tint))
          html+=duo(s.plate!=='clear'?color('plateColor','Sfondo del logo'):'',Q.logos[s.logo]||s.logo==='type'||s.tint?color('logoColor','Simbolo'):'');
      }
      html+='<p class="help">Con un logo la correzione passa a H. In Studio logo puoi provare tre condizioni di lettura e cercare la dimensione più grande che supera i test.</p>';
    }
    if (tab==='frame') {
      html=group('Tipo di cornice',Q.choices.frame.map(v=>choose('frame',v,thumb(v)+titles[v])).join(''),'frames');
      if (s.frame!=='none') {
        if (s.frame!=='edge') html+='<label class="control">Testo della cornice<input maxlength="36" data-style="caption" placeholder="SCANSIONAMI"></label>';
        html+=duo(color('frameColor',s.frame==='line'?'Testo':'Cornice'),['edge','line'].includes(s.frame)?'':color('textColor','Testo'));
      } else html+='<p class="help">Aggiungi un bordo o un invito alla scansione. La scritta rimane fuori dal codice e viene inclusa nel file scaricato.</p>';
    }
    if (tab==='advanced') {
      html=range('border','Margine di sicurezza',' moduli')+
        (s.logo==='none'?segment('ecc','Correzione degli errori'):'<strong>Correzione H attiva per il logo</strong>')+
        '<p class="help">L, M, Q e H offrono protezione crescente. Un livello più alto rende il QR più denso. Mantieni almeno quattro moduli liberi sul perimetro.</p>'+
        '<div class="duo"><button data-action="optimize">Ottimizza lettura</button><button data-action="styleReset">Ripristina stile</button></div>'+
        '<button data-action="saveStyle">'+icon('save')+'Salva solo lo stile</button>';
    }
    $('tools').innerHTML=html;
    const cap=document.querySelector('[data-style=caption]');
    if (cap) cap.value=s.caption;
    if ($('customLogo')) $('customLogo').src=s.image;
  }
  function showFormats(state) {
    $('formats').innerHTML=Q.formats.map(v=>`<button data-format="${v}" ${press(state.format===v)}>${v.toUpperCase()}</button>`).join('');
    $('size').innerHTML=Q.sizes.map(n=>`<option value="${n}">${n} px</option>`).join('');
    $('size').value=state.size;
    $('size').disabled=state.format==='svg';
    if (state.format==='svg') $('size').innerHTML='<option>Vettoriale</option>';
  }
  Object.assign(Q,{showFormats,showFields,showTools,names,suggestion,socialTiles,titles});
})();
