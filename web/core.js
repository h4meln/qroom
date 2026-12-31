/* qroom · modello e contenuti. Funziona anche aprendo index.html da disco. */
(() => {
  'use strict';
  const utf8 = new TextEncoder();
  const social=globalThis.QroomSocial;
  qrcode.stringToBytes = s => Array.from(utf8.encode(s));

  const types = {
    url: {url:'https://example.com'},
    text: {text:''},
    wifi: {ssid:'', security:'WPA', password:'', hidden:false},
    contact: {first:'', last:'', phone:'', email:'', org:'', site:''},
    email: {email:'', subject:'', body:''},
    sms: {phone:'', body:''}
  };
  const presets = [
    ['Inchiostro', '#15213D','#15213D','fluid','round','square','solid','#F0F2FB'],
    ['Iris', '#3344C7','#9D28BF','dots','circle','circle','linear','#EFEAFF'],
    ['Menta', '#006859','#078570','round','leaf','leaf','solid','#DDF7ED'],
    ['Corallo', '#AE1859','#E35328','square','square','square','linear','#FFE7E6'],
    ['Oceano', '#042D7D','#008AAC','vertical','round','round','linear','#E1F2FF'],
    ['Ambra', '#97420C','#D06A00','horizontal','soft','circle','solid','#FFF0D6']
  ];
  const base = {
    shape:'fluid', eye:'round', core:'square', gap:0, radius:30,
    ink:'#15213D', end:'#5135CE', mid:'#BE1160', threeTone:false, bg:'#FFFFFF', gradient:'solid', angle:45,
    separate:false, outer:'#15213D', inner:'#15213D',
    individual:false, trOuter:'#15213D', trInner:'#15213D', blOuter:'#15213D', blInner:'#15213D',
    logo:'none', image:'', logoSize:24, plate:'clear', logoColor:'#15213D', plateColor:'#FFFFFF',
    slot:'contour', clearance:60, socialTone:'brand',
    artMode:'center', logoX:0, logoY:0, logoRatio:100, logoPad:5, strokeWidth:0, strokeColor:'#5745E8',
    fit:'contain', zoom:100, rotation:0, panX:0, panY:0, flip:false, trim:false, cut:false,
    tolerance:30, tint:false, initials:'QR', printSize:92, strength:70, detail:'normal', mask:'auto',
    frame:'none', caption:'SCANSIONAMI', frameColor:'#15213D', textColor:'#FFFFFF',
    border:4, ecc:'M'
  };
  const choices = {
    shape:['square','round','dots','fluid','horizontal','vertical'],
    eye:['square','soft','round','circle','leaf','petal','bubble','camera','screen'],
    core:['square','soft','round','circle','leaf','petal','receiver','lens',
      'letterF','plane','play','note','inMark','cross','waves','pad','pin','loop'],
    gradient:['solid','linear','radial'], ecc:['L','M','Q','H'],
    logo:['none','custom','heart','star','wifi','link','bolt','globe','coffee','music','bloom','summit','sunset','type',...Object.keys(social)],
    slot:['contour','grid','off'],socialTone:['brand','ink','custom'],
    plate:['square','round','circle','hex','diamond','flower','heart','outline','clear'],
    artMode:['center','imprint','both'],fit:['contain','cover'],detail:['normal','fine'],
    mask:['auto','0','1','2','3','4','5','6','7'],
    frame:['none','edge','bottom','top','tag','line'],
    security:['WPA','WEP','nopass']
  };
  const limits = {gap:[0,20],radius:[6,48],angle:[0,360],logoSize:[8,42],border:[4,12],
    logoX:[-20,20],logoY:[-20,20],logoRatio:[50,280],logoPad:[0,28],strokeWidth:[0,9],
    zoom:[30,400],rotation:[-180,180],panX:[-100,100],panY:[-100,100],tolerance:[0,110],
    printSize:[35,100],strength:[15,100],clearance:[0,150]};
  const colors = Object.keys(base).filter(k => String(base[k]).startsWith('#'));
  const formats = ['png','svg','jpg'];
  const sizes = [512,1024,1536,2048,3072,4096];
  const fail = msg => { throw new Error(msg); };

  function preset(i) {
    const [,ink,end,shape,eye,core,gradient] = presets[i];
    return {...base,ink,end,shape,eye,core,gradient,outer:ink,inner:ink,frameColor:ink,logoColor:ink};
  }
  function blank() {
    return {kind:'url',fields:structuredClone(types),style:{...base},format:'png',size:1024};
  }
  // I file importati non possono impostare proprietà arbitrarie o contenere URL per il logo.
  function readFields(source, defaults) {
    const out = {...defaults};
    for (const [k,d] of Object.entries(defaults)) {
      if (!Object.hasOwn(source,k)) continue;
      const v = source[k];
      const invalid = () => fail('File non valido. Controlla il campo ' + k + '.');
      if (typeof v !== typeof d) invalid();
      if (Object.hasOwn(choices,k) && !choices[k].includes(v)) invalid();
      if (Object.hasOwn(limits,k) && (!Number.isInteger(v) || v<limits[k][0] || v>limits[k][1])) invalid();
      if (colors.includes(k) && !/^#[a-fA-F0-9]{6}$/.test(v)) invalid();
      if (k === 'image') {
        if (v && (v.length>3000000 || !/^data:image\/png;base64,iVBORw0KGgo[A-Za-z0-9+/=]+$/.test(v))) invalid();
      } else if (typeof v === 'string' && (v.length>(k==='caption'?36:k==='initials'?3:5000) || /[\u0000]/.test(v))) invalid();
      out[k] = v;
    }
    return out;
  }
  function loadProject(data, current) {
    if (!data || !/^qroom(?:-style)?\/[1-4]$/.test(data.schema) || typeof data.schema!=='string' || !data.style)
      fail('Scegli un progetto o uno stile di qroom.');
    const saved=data.style.core==='handset'?{...data.style,core:'receiver'}:data.style;
    const style = readFields(saved,base);
    if(/\/[12]$/.test(data.schema) && style.logo!=='none') {
      style.slot='off';
      if(!Object.hasOwn(data.style,'plate')) style.plate='round';
      if(!Object.hasOwn(data.style,'logoPad')) style.logoPad=10;
    }
    if (style.logo==='custom' && !style.image) fail('Il logo del progetto è mancante.');
    if (data.schema.endsWith('/1') && style.plate==='circle') style.logoPad=16;
    if (data.schema.startsWith('qroom-style/')) return {...current,style};
    const out = blank();
    if (typeof data.kind!=='string' || !Object.hasOwn(types,data.kind) || !data.fields || !formats.includes(data.format) ||
        !sizes.includes(data.size)) fail('Il progetto è incompleto.');
    out.kind = data.kind;
    out.fields[out.kind] = readFields(data.fields, types[out.kind]);
    return {...out,style,format:data.format,size:data.size};
  }
  function saveProject(state, styleOnly=false) {
    const {style,kind,fields,format,size} = state;
    const clean = {...style, image:style.logo==='custom'?style.image:''};
    if (styleOnly) return {schema:'qroom-style/4',style:clean};
    const active = {...fields[kind]};
    if (kind==='wifi' && active.security==='nopass') active.password = '';
    return {schema:'qroom/4',kind,fields:active,style:clean,format,size};
  }

  function url(raw) {
    let v = raw.trim().replace(/^(["'])(.*)\1$/,'$2').trim();
    if (!v) fail('Inserisci un indirizzo per creare il QR.');
    if (/[\s\\\u0000-\u001f\u007f]/.test(v)) fail('Controlla gli spazi e le barre nell’indirizzo.');
    if (!/^https?:\/\//i.test(v)) {
      if (/^[a-z][\w+.-]*:\/\//i.test(v) || /^https?:/i.test(v))
        fail('Per un sito usa http o https. Per altri schemi scegli Testo.');
      v = 'https://' + v.replace(/^\/\//,'');
    }
    let parsed;
    try { parsed = new URL(v); } catch { fail('Controlla l’indirizzo e la porta.'); }
    const host = parsed.hostname;
    if (!/^https?:\/\/[^/?#]/i.test(v) || parsed.username || parsed.password || host.startsWith('.') ||
        host.includes('..') || (!host.includes('.') && !host.includes(':') && host!=='localhost'))
      fail('Inserisci un dominio valido, per esempio example.com.');
    // Non restituire parsed.href. Potrebbe modificare URL firmati o aggiungere una barra.
    return v;
  }
  const phone = value => {
    const v = value.replace(/[ ()-]/g,'');
    if (!/^\+?\d+$/.test(v)) fail('Inserisci un numero di telefono valido.');
    return v;
  };
  const email = value => {
    const v = value.trim();
    if (!/^[^\s@?&#,;]+@[^\s@?&#,;]+\.[^\s@?&#,;]+$/.test(v)) fail('Inserisci un indirizzo e-mail valido.');
    return v;
  };
  const wifi = s => s.replace(/[\\;,":]/g,'\\$&');
  const card = s => s.trim().replace(/[\\;,]/g,'\\$&').replace(/\r?\n/g,'\\n');
  function fold(line) {
    let out = '', n = 0;
    for (const c of line) {
      const len = utf8.encode(c).length;
      if (n+len>75) { out += '\r\n '; n=1; }
      out += c;
      n += len;
    }
    return out;
  }
  function content(kind, f) {
    for (const [k,v] of Object.entries(f)) {
      if (typeof v==='string' && !['body','text'].includes(k) && /[\r\n]/.test(v))
        fail('Usa una sola riga per questo campo.');
    }
    switch (kind) {
      case 'url': return url(f.url);
      case 'text': return f.text.trim() ? f.text : fail('Scrivi il testo da inserire nel QR.');
      case 'wifi': {
        if (!f.ssid) fail('Inserisci il nome della rete.');
        if (f.security!=='nopass' && !f.password) fail('Inserisci la password della rete.');
        const pw = f.security==='nopass'?'':'P:'+wifi(f.password)+';';
        return 'WIFI:T:'+f.security+';S:'+wifi(f.ssid)+';'+pw+(f.hidden?'H:true;':'')+';';
      }
      case 'email': {
        const qs = ['subject','body'].filter(k => f[k]).map(k => k+'='+encodeURIComponent(f[k]));
        const dest = encodeURIComponent(email(f.email)).replace('%40','@').replace(/%2B/g,'+');
        return 'mailto:'+dest+(qs.length?'?'+qs.join('&'):'');
      }
      case 'sms': return 'sms:'+phone(f.phone)+(f.body?'?body='+encodeURIComponent(f.body):'');
      case 'contact': {
        const first=card(f.first), last=card(f.last);
        if (!first && !last) fail('Inserisci il nome o il cognome del contatto.');
        const lines=['BEGIN:VCARD','VERSION:3.0',`N:${last};${first};;;`,'FN:'+ [first,last].filter(Boolean).join(' ')];
        if (f.org.trim()) lines.push('ORG:'+card(f.org));
        if (f.phone.trim()) lines.push('TEL;TYPE=CELL:'+phone(f.phone));
        if (f.email.trim()) lines.push('EMAIL:'+email(f.email));
        if (f.site.trim()) lines.push('URL:'+url(f.site));
        return [...lines,'END:VCARD',''].map(fold).join('\r\n');
      }
      default: fail('Tipo di contenuto sconosciuto.');
    }
  }
  let last;
  function matrix(payload,ecc) {
    if (last && last.payload===payload && last.ecc===ecc) return last.modules;
    if (utf8.encode(payload).length>2953) fail('Contenuto troppo lungo. Riduci il testo.');
    const qr=qrcode(0,ecc);
    qr.addData(payload,'Byte');
    try { qr.make(); } catch { fail('Troppi dati per questo livello di correzione. Riduci il testo o rimuovi il logo.'); }
    const n=qr.getModuleCount();
    const modules=Array.from({length:n},(_,r)=>Array.from({length:n},(_,c)=>qr.isDark(r,c)));
    last={payload,ecc,modules};
    return modules;
  }
  function contrast(a,b) {
    function luminance(hex) {
      const [r,g,b] = hex.slice(1).match(/../g).map(c=>parseInt(c,16)/255)
        .map(n=>n<0.04045?n/12.92:((n+0.055)/1.055)**2.4);
      return .2126*r + .7152*g + .0722*b;
    }
    return (luminance(b)+.05)/(luminance(a)+.05);
  }
  function matches(decoded,payload) {
    const bytes=utf8.encode(payload);
    return !!decoded && decoded.binaryData.length===bytes.length && bytes.every((x,i)=>decoded.binaryData[i]===x);
  }
  function socialMark(key,tone='brand',s=base,id='social') {
    const {w,h,d,ink}=social[key];
    const scale=23/(['whatsapp','instagram'].includes(key)?448:Math.max(w,h));
    const gradient=key==='instagram' && tone==='brand';
    const fill=tone==='ink'?s.ink:tone==='custom'?s.logoColor:gradient?'url(#'+id+')':ink;
    const palette=gradient?`<linearGradient id="${id}" x1="0%" y1="100%" x2="95%" y2="0%"><stop stop-color="#FFB322"/><stop offset=".38" stop-color="#FF254A"/><stop offset=".74" stop-color="#C020A9"/><stop offset="1" stop-color="#6548EB"/></linearGradient>`:'';
    return palette+`<path fill="${fill}" transform="translate(12 12) scale(${scale}) translate(${-w/2} ${-h/2})" d="${d}"/>`;
  }
  function selectSocial(s,logo) {
    Object.assign(s,{logo,image:'',plate:'clear',logoPad:3,slot:'contour',
      socialTone:'brand',strokeWidth:0,logoRatio:100});
  }
  // Le tinte più luminose del marchio vengono scurite per la trama del QR.
  function theme(eye,core,ink,end=ink,mid,angle=45) {
    return {corners:{eye,core},colors:{ink,end,mid:mid||base.mid,threeTone:!!mid,angle,
      gradient:ink===end?'solid':'linear',bg:'#FFFFFF',separate:false,individual:false}};
  }
  const themes={
    whatsapp:theme('bubble','receiver','#064D3C'),
    instagram:theme('camera','lens','#BA4905','#5227BA','#BC0B6D',315),
    facebook:theme('round','letterF','#0644C0','#1266C9'),
    telegram:theme('circle','plane','#083D85','#007594'),
    youtube:theme('screen','play','#D30617','#930624'),
    tiktok:theme('soft','note','#00666E','#BA0948','#121220'),
    linkedin:theme('soft','inMark','#034476','#0966B2'),
    xtwitter:theme('square','cross','#101116'),
    spotify:theme('circle','waves','#102621','#047537'),
    discord:theme('round','pad','#4833B9','#4454CF'),
    pinterest:theme('circle','pin','#B70020','#D00528'),
    threads:theme('round','loop','#15151B','#383143')
  };
  function applyTheme(s,key,part='all') {
    const {corners,colors}=themes[key];
    if(part!=='colors') Object.assign(s,corners);
    if(part!=='corners') Object.assign(s,colors);
  }
  globalThis.Qroom = {types,presets,base,preset,blank,choices,limits,colors,formats,sizes,social,socialMark,selectSocial,themes,applyTheme,
    restoreFields:(fields)=>Object.fromEntries(Object.keys(types).map(k=>[k,readFields(fields[k]||{},types[k])])),
    content,matrix,loadProject,saveProject,contrast,matches};
})();

