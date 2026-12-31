/* qroom · SVG autonomo. Un modulo corrisponde a 100 unità del disegno. */
(() => {
  'use strict';
  const Q=globalThis.Qroom;
  const logos={
    heart:'<path d="M12 21 3 12C-3 5 6-2 12 5 18-2 27 5 21 12Z"/>',
    star:'<path d="m12 1 3.4 7 7.6 1-5.5 5.3 1.3 7.7-6.8-3.6L5.2 22l1.3-7.7L1 9l7.6-1Z"/>',
    bolt:'<path d="M14 1 3 14h7L8 23 21 9h-8Z"/>',
    wifi:'<path fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" d="M2 8q10-8 20 0M5.5 12q6.5-5.5 13 0M9 16q3-2.6 6 0"/><circle cx="12" cy="20" r="1.6"/>',
    link:'<path fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" d="m10 7 3-3a5 5 0 0 1 7 7l-3 3m-3 3-3 3a5 5 0 0 1-7-7l3-3m1 8 8-8"/>',
    globe:'<g stroke="currentColor" stroke-width="2" fill="none"><circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.3" ry="10"/><path d="M2 12h20"/></g>',
    coffee:'<path d="M2 8h15v2h2a4 4 0 0 1 0 8h-3q-1 4-6.5 4Q2 22 2 15Zm15 4v4h2a2 2 0 1 0 0-4Z" fill-rule="evenodd"/><path fill="none" stroke="currentColor" stroke-width="2" d="M6 1v5m4-5v5m4-5v5"/>',
    music:'<path d="M8 5 22 2v14a4 3.5 0 1 1-2.5-3.25V7L10.5 9v10A4 3.5 0 1 1 8 15.75Z"/>'
  };
  function rect(x,y,w,h,r=0) {
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  }
  // Tracciati composti per non lasciare linee bianche tra moduli adiacenti.
  function pathRect(x,y,w,h,a=0,b=a,c=a,d=a) {
    if (!a&&!b&&!c&&!d) return `M${x} ${y}h${w}v${h}h-${w}Z`;
    const r=x+w, t=y+h;
    return `M${x+a} ${y}H${r-b}Q${r} ${y} ${r} ${y+b}V${t-c}Q${r} ${t} ${r-c} ${t}H${x+d}Q${x} ${t} ${x} ${t-d}V${y+a}Q${x} ${y} ${x+a} ${y}Z`;
  }
  function eyePath(style,offset,which) {
    const w=700-2*offset, r=Math.round(w*.43);
    if (style==='circle') {
      const t=w/2;
      return `M350 ${offset}a${t} ${t} 0 1 0 0 ${w}a${t} ${t} 0 1 0 0 -${w}Z`;
    }
    const a=offset===0?192:offset===100?102:74;
    const radii={
      square:[0], soft:[Math.round(a*.46)], round:[a],
      leaf: which===0?[0,r,r,r]:which===1?[r,0,r,r]:[r,r,r,0],
      petal: which===0?[r,0,r,0]:[0,r,0,r]
    };
    return pathRect(offset,offset,w,w,...radii[style]);
  }
  function eye(x,y,which,s) {
    const color=(key)=>!s.separate?'url(#ink)':s.individual&&which?
      s[(which===1?'tr':'bl')+key]:s[key.toLowerCase()];
    const ring=eyePath(s.eye,0,which)+eyePath(s.eye,100,which);
    return `<g transform="translate(${x} ${y})"><path fill-rule="evenodd" fill="${color('Outer')}" d="${ring}"/><path fill="${color('Inner')}" d="${eyePath(s.core,200,which)}"/></g>`;
  }
  function finder(n,x,y) {
    return (x<7 && y<7) || (x>=n-7 && y<7) || (x<7 && y>=n-7);
  }
  function drawCells(modules,style,sample=false) {
    const n=modules.length, gap=Math.round(style.gap/2), size=100-2*gap;
    const {shape}=style;
    const check=(x,y)=>modules[y]?.[x] && (sample || !finder(n,x,y));
    let path='';
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      if (!check(x,y)) continue;
      const X=x*100+gap,Y=y*100+gap;
      const r=Math.min(style.radius, size/2);
      if (shape==='square' || (!sample && (x===6 || y===6))) {
        path+=pathRect(X,Y,size,size);
      } else if (shape==='dots') {
        const a=Math.min(size/2,47);
        path+=`M${x*100+50} ${y*100+50-a}a${a} ${a} 0 1 0 0 ${a*2}a${a} ${a} 0 1 0 0 -${a*2}Z`;
      } else if (shape==='round') path+=pathRect(X,Y,size,size,r);
      else {
        const side=shape!=='vertical', up=shape!=='horizontal';
        const l=side && check(x-1,y), h=side && check(x+1,y);
        const t=up && check(x,y-1), b=up && check(x,y+1);
        const v=shape==='fluid'?r:45;
        const gx=side?0:Math.max(gap,7), gy=up?0:Math.max(gap,7);
        path+=pathRect(100*x+gx,100*y+gy,100-2*gx,100-2*gy,
          l||t?0:v, t||h?0:v, h||b?0:v, b||l?0:v);
      }
    }
    return path;
  }
  function gradient(s,n) {
    const a=s.angle*Math.PI/180, x=Math.cos(a)*.5, y=Math.sin(a)*.5;
    const attrs=`id="ink" gradientUnits="userSpaceOnUse"`;
    const f=s.gradient==='radial'?'radialGradient':'linearGradient';
    const dim=s.gradient==='radial'?`cx="${n/2}" cy="${n/2}" r="${n*.65}"`:
      `x1="${n*(.5-x)}" y1="${n*(.5-y)}" x2="${n*(.5+x)}" y2="${n*(.5+y)}"`;
    const end=s.gradient==='solid'?s.ink:s.end;
    return `<defs><${f} ${attrs} ${dim}><stop stop-color="${s.ink}"/><stop offset="1" stop-color="${end}"/></${f}></defs>`;
  }
  function label(text,x,y,width,height,fill) {
    const {units,letters}=globalThis.QRLetters;
    let pos=0, paths='';
    for (const char of text.normalize('NFC')) {
      const glyph=Object.hasOwn(letters,char)?letters[char]:null;
      if (!glyph) throw new Error('La cornice supporta caratteri latini, numeri e segni comuni.');
      paths+=`<path transform="translate(${pos})" d="${glyph[1]}"/>`;
      pos+=glyph[0]+38;
    }
    const scale=Math.min(height/units,width/pos);
    return `<g fill="${fill}" transform="translate(${x-pos*scale/2} ${y+units*.36*scale}) scale(${scale} -${scale})">${paths}</g>`;
  }
  function logo(s,n) {
    if (s.logo==='none') return '';
    const span=n*s.logoSize/100, offset=(n-span)/2, r={square:0,round:span*.2,circle:span*.5}[s.plate];
    const side=span*(s.plate==='circle'?.68:.79), mark=(span-side)/2;
    const content=s.logo==='custom'?
      `<image x="${mark}" y="${mark}" width="${side}" height="${side}" xlink:href="${s.image}" preserveAspectRatio="xMidYMid meet"/>`:
      `<g transform="translate(${mark} ${mark}) scale(${side/24})" color="${s.logoColor}" fill="${s.logoColor}">${logos[s.logo]}</g>`;
    return `<g transform="translate(${offset} ${offset})" fill="${s.plateColor}">${rect(0,0,span,span,r)}${content}</g>`;
  }
  function render(payload,s,width=1024,uid='ink',art=null) {
    const ecc=s.logo==='none'?s.ecc:'H';
    const cells=art?.cells||Q.matrix(payload,ecc), count=cells.length,n=count*100, pad=s.border*100;
    const frame=s.frame, stripe=['top','bottom','tag','line'].includes(frame);
    const line=frame==='line', tag=frame==='tag';
    const rim=['none','tag','line'].includes(frame)?0:Math.round((n+2*pad)*.032);
    const w=n+2*pad+2*rim, band=stripe?Math.round(w*.174):0,h=w+band;
    const height=Math.round(width*h/w), ty=frame==='top'?band:0;
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${w} ${h}">`;
    svg+=gradient(s,n);
    if (rim) svg+=`<g fill="${s.frameColor}">${rect(0,0,w,h,w*.075)}</g>`;
    svg+=`<g fill="${s.bg}">${rect(rim,ty+rim,w-rim*2,line?h:w-rim*2,rim?rim*1.6:0)}</g>`;
    if (stripe) {
      if (!s.caption.trim()) throw new Error('Inserisci il testo della cornice.');
      if (tag) svg+=`<g fill="${s.frameColor}">${rect(w*.08,w,w*.84,band,band/2)}</g>`;
      const y=ty?(band+rim)/2:w+(band-rim)/2;
      svg+=label(s.caption.trim(),w/2,y,w*(tag?.71:.87),band*.48,line?s.frameColor:s.textColor);
    }
    svg+=`<g transform="translate(${pad+rim} ${pad+rim+ty})"><path fill="url(#ink)" d="${drawCells(cells,s)}"/>`;
    svg+=eye(0,0,0,s)+eye(n-700,0,1,s)+eye(0,n-700,2,s)+(art?art.svg:logo(s,n))+'</g></svg>';
    if (uid!=='ink') svg=svg.replaceAll('#ink)','#'+uid+')').replace('id="ink"','id="'+uid+'"');
    const ink=[s.ink];
    if (s.gradient!=='solid') ink.push(s.end);
    if (s.separate) ink.push(s.outer,s.inner,...s.individual?[s.trOuter,s.trInner,s.blOuter,s.blInner]:[]);
    return {svg,ecc,count,width,height,mask:art?.mask,gridWidth:n/w,gridTop:(pad+rim+ty)/w,
      contrast:Math.min(...ink.map(c=>Q.contrast(c,s.bg)))};
  }
  Object.assign(Q,{render,eyePath,drawCells,logos,label});
})();

