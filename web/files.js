/* Conversione, rilettura e salvataggio senza inviare il contenuto alla rete. */
(() => {
  'use strict';
  const Q=Qroom;
  function canvas(w,h,white=true) {
    const c=document.createElement('canvas');
    c.width=w; c.height=h;
    const ctx=c.getContext('2d',{willReadFrequently:true});
    if (white) {ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);}
    return ctx;
  }
  async function imageFrom(blob) {
    const img=new Image(), link=URL.createObjectURL(blob);
    try {
      img.src=link;
      await img.decode();
      return img;
    } catch {throw new Error('Immagine non leggibile. Prova con un altro file.');}
    finally {URL.revokeObjectURL(link);}
  }
  async function localSVG(file) {
    // Non inserire mai il markup ricevuto nella pagina o nell'SVG esportato.
    const text=await file.text();
    const error='Usa un SVG autonomo senza script, animazioni o risorse esterne, oppure un PNG.';
    if(/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet|@import/i.test(text)) throw new Error(error);
    const doc=new DOMParser().parseFromString(text,'image/svg+xml');
    const root=doc.documentElement;
    if (root.localName!=='svg'||root.namespaceURI!=='http://www.w3.org/2000/svg'||
        doc.querySelector('parsererror,script,foreignObject,animate,animateMotion,animateTransform,set,image,filter')||
        /url\(\s*['"]?(?!#)[^)]/i.test(text.replace(/url\(\s*['"]?#[-\w:.]+['"]?\s*\)/gi,''))) throw new Error(error);
    for (const el of doc.querySelectorAll('*')) for (const attr of el.attributes) {
      if (/^on/i.test(attr.localName)|| (attr.localName==='href'&&!attr.value.startsWith('#'))) throw new Error(error);
    }
    if (!root.hasAttribute('viewBox')) {
      const w=parseFloat(root.getAttribute('width')),h=parseFloat(root.getAttribute('height'));
      if (!(w>0 && h>0)) throw new Error('L’SVG deve indicare le dimensioni o un viewBox.');
      root.setAttribute('viewBox',`0 0 ${w} ${h}`);
    }
    const [, ,w,h]=root.getAttribute('viewBox').trim().split(/[\s,]+/).map(Number);
    if(!(w>0&&h>0&&Number.isFinite(w+h))) throw new Error(error);
    const k=640/Math.max(w,h);
    root.setAttribute('width',Math.max(1,Math.round(w*k)));
    root.setAttribute('height',Math.max(1,Math.round(h*k)));
    return svgBlob(new XMLSerializer().serializeToString(root));
  }
  async function loadLogo(file) {
    if (!file || file.size>5*1024*1024 || !['image/png','image/webp','image/jpeg','image/svg+xml'].includes(file.type))
      throw new Error('Usa un PNG, JPG, WebP o SVG fino a 5 MB.');
    const img=await imageFrom(file.type==='image/svg+xml'?await localSVG(file):file);
    const scale=Math.min(1,640/Math.max(img.naturalWidth,img.naturalHeight));
    const ctx=canvas(Math.max(1,Math.round(img.naturalWidth*scale)),Math.max(1,Math.round(img.naturalHeight*scale)),false);
    ctx.drawImage(img,0,0,ctx.canvas.width,ctx.canvas.height);
    return ctx.canvas.toDataURL('image/png');
  }
  const svgBlob=svg=>new Blob([svg],{type:'image/svg+xml;charset=utf-8'});
  const encode=(ctx,fmt)=>new Promise((resolve,reject)=>ctx.canvas.toBlob(
    b=>b?resolve(b):reject(new Error('Immagine troppo grande per il dispositivo. Riduci la dimensione.')),
    fmt==='jpg'?'image/jpeg':'image/png',.97));
  function verify(source,drawing,payload) {
    // Si legge l'immagine prodotta, compresi sfondi, logo e cornice.
    for (const w of new Set([Math.min(1200,(drawing.count+8)*7),Math.min(1400,(drawing.count+8)*4),Math.min(1500,drawing.width)])) {
      const h=Math.round(w*drawing.height/drawing.width);
      const ctx=canvas(w,h);
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(source,0,0,w,h);
      const pixels=ctx.getImageData(0,0,w,h).data;
      try {
        const scan=jsQR(pixels,w,h,{inversionAttempts:'dontInvert'});
        if (Q.matches(scan,payload)) return true;
      } catch { /* Prova un'altra scala di lettura. */ }
    }
    return false;
  }
  async function output(drawing,payload,format) {
    const svg=svgBlob(drawing.svg);
    let blob=svg;
    let img=await imageFrom(svg);
    if (format!=='svg') {
      const ctx=canvas(drawing.width,drawing.height,format==='jpg');
      ctx.drawImage(img,0,0);
      blob=await encode(ctx,format);
      img=await imageFrom(blob);
    }
    return {blob,verified:verify(img,drawing,payload)};
  }
  function save(blob,name) {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(blob);
    link.download=name;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  }
  Object.assign(Q,{output,loadLogo,save,canvas,imageFrom,svgBlob});
})();
