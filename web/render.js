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
    if(style==='camera') {
      const shell=pathRect(offset,offset,w,w,offset===0?207:105);
      return shell+(offset===100?'M520 132a44 44 0 1 1 0 88a44 44 0 1 1 0-88Z':'');
    }
    if(style==='screen') return pathRect(offset,offset+16,w,w-32,offset===0?153:61);
    if (style==='bubble') {
      return offset===0 ?
        'M350 0A350 350 0 1 1 178 655L0 700 46 524A350 350 0 0 1 350 0Z':
        'M350 100A250 250 0 1 1 193 545L139 560 154 505A250 250 0 0 1 350 100Z';
    }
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
  // Sagome compatte per la zona di 3 × 3 moduli. I dettagli seguono il colore del foglio.
  const glyphs={
    receiver:{
      d:'M269 177Q205 177 205 241V300A195 195 0 0 0 400 495H459Q523 495 523 431V353Q523 329 499 323L447 301Q434 296 424 306L379 336Q369 331 364 321L394 276Q404 266 399 253L377 201Q371 177 347 177Z'
    },
    lens:{
      d:'M350 198a152 152 0 1 1 0 304a152 152 0 1 1 0-304ZM279 261a26 26 0 1 0 52 0a26 26 0 1 0-52 0Z'
    },
    letterF:{
      d:'M261 521V415H205Q194 415 194 404V296Q194 285 205 285H261Q261 179 380 179H489V245H471Q451 245 451 285H509L489 415H451V521Z'
    },
    plane:{
      d:'M184 300 488 179Q535 160 525 214L467 489Q459 532 420 509L283 416Q271 408 259 404L186 380Q139 363 152 331Q157 313 184 300Z',
      transform:'translate(350 350) scale(0.88 0.88) translate(-350 -350)',
      detail:'M190 388 466 228 277 415',width:34,opacity:0.44
    },
    play:{
      d:'M191 250Q191 161 276 187L492 292Q564 350 492 408L276 513Q191 539 191 450Z'
    },
    note:{
      d:'M230 171H430Q454 267 517 272V375Q473 375 454 353V405C454 562 185 557 185 397Q185 301 230 288Z',
      detail:'M221 338Q241 311 293 312V202',width:21,opacity:0.32
    },
    inMark:{
      d:'M193 291H288V435H277V502H193ZM187 228a42 42 0 1 0 84 0a42 42 0 1 0 -84 0ZM288 195H385V217C430 161 507 185 507 281V502H431V445Q431 419 412 419Q393 419 393 445V502H299V435H288Z',
      detail:'M288 289V438M412 425V327Q412 297 383 325',width:22,opacity:0.3
    },
    cross:{
      d:'M182 194H311L360 254 408 194H529L441 344 539 506H402L344 439 289 506H164L256 355Z',
      detail:'M260 230 441 470',width:40,opacity:0.44
    },
    waves:{
      d:'M221 210Q344 170 485 228C525 248 530 306 495 322L440 302Q497 327 508 346Q528 388 484 401L440 387Q510 417 480 475Q462 506 413 483Q349 453 249 483Q194 492 201 429L290 404Q195 429 184 381Q177 344 200 339L290 309Q161 343 184 258Q190 223 221 210Z',
      detail:'M185 324Q354 265 511 338M194 416Q340 357 495 415',width:34,opacity:0.36
    },
    pad:{
      d:'M236 220L295 195 312 216Q350 209 388 216L405 195 464 220Q531 301 518 438Q477 476 428 493L407 467Q350 483 293 467L272 493Q223 476 182 438Q169 301 236 220ZM250 396a28 28 0 1 0 56 0a28 28 0 1 0 -56 0ZM394 396a28 28 0 1 0 56 0a28 28 0 1 0 -56 0Z'
    },
    pin:{
      d:'M246 530Q239 492 269 385L240 379Q188 421 195 303C229 126 520 145 514 319Q511 479 353 451Q320 524 264 543Q237 551 246 530Z',
      detail:'M252 411C168 231 417 176 449 288C482 400 352 442 374 337Q398 272 343 290Q316 299 321 344L293 461',width:38,opacity:0.36
    },
    loop:{
      d:'M495 258Q502 279 483 283L396 315Q471 310 500 349C529 369 512 514 348 514C227 514 194 431 194 350C194 258 238 182 348 182Q458 182 495 258Z',
      detail:'M447 277C409 189 238 192 245 356C249 535 512 465 451 360C425 314 287 318 301 379C314 435 412 406 393 311Q376 254 310 301',width:32,opacity:0.34
    }
  };
  function coreMark(kind,which,color,bg) {
    const glyph=glyphs[kind];
    if(!glyph) return `<path fill="${color}" d="${eyePath(kind,200,which)}"/>`;
    const {d,detail,width,opacity,transform}=glyph;
    let mark=`<path fill="${color}" fill-rule="evenodd" d="${d}"/>`;
    if(detail) mark+=`<path d="${detail}" fill="none" stroke="${bg}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${opacity}"/>`;
    return transform?`<g transform="${transform}">${mark}</g>`:mark;
  }
  function eye(x,y,which,s) {
    const aligned=!s.separate&&s.gradient!=='solid'&&which!==0;
    const ref=aligned?'inkEye'+which:'ink';
    const defs=aligned?`<defs><${s.gradient}Gradient id="${ref}" xlink:href="#ink" gradientTransform="translate(${-x} ${-y})"/></defs>`:'';
    const color=(key)=>!s.separate?`url(#${ref})`:s.individual&&which?
      s[(which===1?'tr':'bl')+key]:s[key.toLowerCase()];
    const ring=eyePath(s.eye,0,which)+eyePath(s.eye,100,which);
    return defs+`<g transform="translate(${x} ${y})"><path fill-rule="evenodd" fill="${color('Outer')}" d="${ring}"/>${coreMark(s.core,which,color('Inner'),s.bg)}</g>`;
  }
  function finder(n,x,y) {
    return (x<7 && y<7) || (x>=n-7 && y<7) || (x<7 && y>=n-7);
  }
  function drawCells(modules,style,sample=false,fit=null) {
    const n=modules.length, gap=Math.round(style.gap/2), size=100-2*gap;
    const {shape}=style;
    const check=(x,y)=>modules[y]?.[x] && (!fit||fit[y*n+x]===100) && (sample || !finder(n,x,y));
    let path='';
    for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
      if(!modules[y][x]||(!sample&&finder(n,x,y))) continue;
      if(fit&&fit[y*n+x]!==100) {
        if(fit[y*n+x]===0) continue;
        const side=Math.min(fit[y*n+x],size),off=(100-side)/2;
        path+=pathRect(x*100+off,y*100+off,side,side,Math.round(side*.46));
        continue;
      }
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
    const mid=s.threeTone&&s.gradient!=='solid'?`<stop offset=".48" stop-color="${s.mid}"/>`:'';
    return `<defs><${f} ${attrs} ${dim}><stop stop-color="${s.ink}"/>${mid}<stop offset="1" stop-color="${end}"/></${f}></defs>`;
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
    if(Q.social[s.logo]&&!Q.social[s.logo].original) svg+='<metadata>Icon: Font Awesome Free 6.7.2 by Fonticons, Inc. · CC BY 4.0 · https://fontawesome.com · https://creativecommons.org/licenses/by/4.0/ · scaled and recolored</metadata>';
    svg+=`<g transform="translate(${pad+rim} ${pad+rim+ty})"><path fill="url(#ink)" d="${drawCells(cells,s,false,art?.fit)}"/>`;
    svg+=eye(0,0,0,s)+eye(n-700,0,1,s)+eye(0,n-700,2,s)+(art?art.svg:logo(s,n))+'</g></svg>';
    if (uid!=='ink') svg=svg.replaceAll('#ink','#'+uid).replaceAll('id="ink','id="'+uid);
    const ink=[s.ink];
    if (s.gradient!=='solid') ink.push(s.end);
    if (s.gradient!=='solid'&&s.threeTone) ink.push(s.mid);
    if (s.separate) ink.push(s.outer,s.inner,...s.individual?[s.trOuter,s.trInner,s.blOuter,s.blInner]:[]);
    return {svg,ecc,count,width,height,mask:art?.mask,omitted:art?.omitted||0,protectedCount:art?.protectedCount||0,gridWidth:n/w,gridTop:(pad+rim+ty)/w,
      contrast:Math.min(...ink.map(c=>Q.contrast(c,s.bg)))};
  }
  Object.assign(Q,{render,eyePath,coreMark,drawCells,logos,label});
})();

