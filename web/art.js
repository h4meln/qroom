/* Composizione del marchio e scelta della trama QR. Tutto resta sul dispositivo. */
(() => {
  'use strict';
  const Q=Qroom;
  const marks={
    bloom:`<g transform="translate(12 12)">${Array.from({length:10},(_,i)=>
      `<ellipse cy="-6.9" rx="3" ry="5.05" fill="${['#FF5B28','#FF823D','#FFA133','#FF523B','#FE365D','#E71870','#B41D94','#7B29D1','#922AD0','#F33173'][i]}" transform="rotate(${36*i})"/>`).join('')}<circle r="4.3" fill="#F9D240"/><circle r="2" fill="#45155A"/></g>`,
    summit:'<path fill="#123D8A" d="M12 1 24 22H0Z"/><path fill="#23C3B9" d="M0 22 12 1 8 16 15 11 20 22Z"/><path fill="#6BF4C8" d="M8 16 13.5 9 21 22Z"/>',
    sunset:'<circle cx="12" cy="12" r="11.9" fill="#412394"/><path fill="#FF6360" d="M.12 13a11.93 11.93 0 1 1 23.76 0Z"/><path fill="#FFD360" d="M5 13a7 7 0 0 1 14 0Z"/><path fill="#FF9192" d="M.4 15h23.2l-.8 2H1.2Zm2 4h19.2L20 20.5H4Z"/>'
  };
  const floral=Array.from({length:12},(_,i)=>{
    const at=(a,r)=>[50+Math.cos(a*Math.PI/6)*r,50+Math.sin(a*Math.PI/6)*r].map(v=>v.toFixed(2)).join(' ');
    return (i===0?'M'+at(0,40):'')+'Q'+at(i+.5,60)+' '+at(i+1,40);
  }).join('')+'Z';
  const plates={
    square:'M0 0H100V100H0Z',
    round:'M20 0H80Q100 0 100 20V80Q100 100 80 100H20Q0 100 0 80V20Q0 0 20 0Z',
    circle:'M50 0a50 50 0 1 0 0 100a50 50 0 1 0 0-100Z',
    hex:'M50 0 97 25 97 75 50 100 3 75 3 25Z',
    diamond:'M50 0 100 50 50 100 0 50Z',flower:floral,
    heart:'M50 96 9 54C-17 22 18-17 50 15 82-17 117 22 91 54Z'
  };
  function sourceSVG(s) {
    const key=s.logo;
    let path=marks[key] || Q.logos[key];
    if (Q.social[key]) path=Q.socialMark(key,s.socialTone,s);
    if (key==='type') {
      if (!s.initials.trim()) throw new Error('Inserisci da una a tre iniziali.');
      path=Q.label(s.initials.trim(),12,12,23,26,s.logoColor);
    }
    return `<g color="${s.logoColor}" fill="${s.logoColor}">${path}</g>`;
  }
  function pngElement(url) {
    return `<image width="100" height="100" preserveAspectRatio="none" xlink:href="${url}"/>`;
  }
  // Scontorno dal bordo: conserva le zone interne del logo dello stesso colore.
  function removeBackground(img,tolerance) {
    const {width:w,height:h,data:p}=img;
    const offsets=[0,w-1,w*(h-1),w*h-1].map(k=>k*4);
    const distance=(a,b)=>Math.max(Math.abs(p[a]-p[b]),Math.abs(p[a+1]-p[b+1]),Math.abs(p[a+2]-p[b+2]));
    const count=k=>offsets.filter(t=>distance(k,t)<=tolerance).length;
    const start=offsets.sort((a,b)=>count(b)-count(a))[0];
    const seen=new Uint8Array(w*h),queue=new Int32Array(w*h);
    let at=0,len=0;
    function inspect(k) {
      if (seen[k]) return;
      seen[k]=1;
      if (p[4*k+3] && distance(k*4,start)>tolerance) return;
      p[4*k+3]=0;queue[len++]=k;
    }
    for(let i=0;i<w;i++) {inspect(i);inspect(i+w*(h-1));}
    for(let i=0;i<h;i++) {inspect(w*i);inspect(w*i+w-1);}
    while(at<len) {
      const k=queue[at++];
      if(k%w) inspect(k-1);
      if(k%w<w-1) inspect(k+1);
      if(k>=w) inspect(k-w);
      if(k<w*(h-1)) inspect(k+w);
    }
  }
  function preprocess(img,s) {
    const w=img.naturalWidth,h=img.naturalHeight,ctx=Q.canvas(w,h,false);
    ctx.drawImage(img,0,0);
    const bitmap=ctx.getImageData(0,0,w,h);
    if(s.cut) {removeBackground(bitmap,s.tolerance);ctx.putImageData(bitmap,0,0);}
    let x0=w,y0=h,x1=-1,y1=-1;
    const palette=new Map();
    for(let i=0;i<w*h;i++) {
      const k=i*4, p=bitmap.data;
      if(p[k+3]<28) continue;
      const x=i%w,y=Math.floor(i/w);
      x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1);
      const key=(p[k]>>5)*64+(p[k+1]>>5)*8+(p[k+2]>>5);
      if (!palette.has(key)) palette.set(key,[0,0,0,0]);
      const el=palette.get(key);
      el[0]+=p[k];el[1]+=p[k+1];el[2]+=p[k+2];el[3]++;
    }
    if(x1<0) throw new Error('Immagine vuota. Riduci la tolleranza o disattiva lo scontorno.');
    const colors=[...palette.values()].sort((a,b)=>b[3]-a[3]).map(v=>
      '#'+v.slice(0,3).map(n=>Math.round(n/v[3]).toString(16).padStart(2,'0')).join('')).filter(c=>Q.contrast(c,'#FFFFFF')>1.3);
    const clip=s.trim||s.cut?[x0,y0,x1-x0+1,y1-y0+1]:[0,0,w,h];
    if(s.tint) {
      ctx.globalCompositeOperation='source-in';ctx.fillStyle=s.logoColor;ctx.fillRect(0,0,w,h);
    }
    return {image:ctx.canvas,clip,colors:colors.slice(0,6)};
  }
  let sourceCache;
  async function getSource(s) {
    const custom=s.logo==='custom';
    const key=custom?s.image:sourceSVG(s);
    const variant=custom?[s.trim,s.cut,s.tolerance,s.tint,s.logoColor].join('_'):'';
    if(sourceCache?.key===key && sourceCache.variant===variant) return sourceCache.value;
    const value=(async()=>{
      if(custom) {
        const bytes=Uint8Array.from(atob(key.split(',')[1]),c=>c.charCodeAt(0));
        return preprocess(await Q.imageFrom(new Blob([bytes],{type:'image/png'})),s);
      }
      const img=await Q.imageFrom(Q.svgBlob(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 24 24">${key}</svg>`));
      return {image:img,clip:[0,0,512,512],vector:key,colors:[]};
    })();
    sourceCache={key,variant,value};
    return value;
  }
  function layout(s,print) {
    const k=(print?s.printSize:s.logoSize)/100, ratio=print?1:s.logoRatio/100;
    const w=k*Math.min(1,ratio), h=k/Math.max(1,ratio);
    return {w,h,x:.5-w/2+(print?0:s.logoX/100),y:.5-h/2+(print?0:s.logoY/100)};
  }
  // Distanza in pixel dal bordo più vicino, condivisa da Sagoma e Incastro.
  function distanceField(ctx,fillHoles=false) {
    const {width:w,height:h}=ctx.canvas, pixels=ctx.getImageData(0,0,w,h).data;
    const dist=new Float32Array(w*h);
    if(fillHoles) {
      // Solo l'esterno è disponibile per i moduli. Restano vuoti anche gli
      // spazi interni di un fumetto, di un anello o delle lettere.
      const queue=new Int32Array(w*h), seen=new Uint8Array(w*h);
      let head=0,tail=0;
      const visit=k=>{
        if(seen[k]||pixels[k*4+3]>68) return;
        seen[k]=1;queue[tail++]=k;
      };
      visit(0);
      while(head<tail) {
        const k=queue[head++];
        if(k%w) visit(k-1);
        if(k%w<w-1) visit(k+1);
        if(k>=w) visit(k-w);
        if(k<seen.length-w) visit(k+w);
      }
      for(let k=0;k<seen.length;k++) if(!seen[k]) pixels[k*4+3]=255;
    }
    const d=Math.SQRT2;
    for(let k=0;k<dist.length;k++){
      if (pixels[k*4+3]>68) continue;
      const x=k%w;
      dist[k]=Math.min(x?dist[k-1]+1:1e4,k>=w?dist[k-w]+1:1e4,
        x&&k>=w?dist[k-w-1]+d:1e4,x<w-1&&k>=w?dist[k-w+1]+d:1e4);
    }
    for(let k=dist.length-1;k>=0;k--) {
      const x=k%w,below=k<dist.length-w;
      dist[k]=Math.min(dist[k],x<w-1?dist[k+1]+1:1e4,below?dist[k+w]+1:1e4,
        x&&below?dist[k+w-1]+d:1e4,x<w-1&&below?dist[k+w+1]+d:1e4);
    }
    return dist;
  }
  function outline(ctx,s) {
    const {width:w,height:h}=ctx.canvas;
    const dist=distanceField(ctx), radius=Math.min(w,h)*s.logoPad/100;
    const line=radius-Math.min(w,h)*s.strokeWidth/100;
    const inside=s.plateColor.slice(1).match(/../g).map(c=>parseInt(c,16));
    const edge=s.strokeColor.slice(1).match(/../g).map(c=>parseInt(c,16));
    const result=ctx.createImageData(w,h);
    for(let k=0;k<dist.length;k++){
      if (dist[k]>radius+1) continue;
      const color=dist[k]>line?edge:inside;
      result.data.set(color,k*4);
      result.data[k*4+3]=Math.min(1,radius+1-dist[k])*255;
    }
    const base=Q.canvas(w,h,false);
    base.putImageData(result,0,0);
    return base.canvas;
  }
  let artCache={};
  function paint(source,s,print) {
    const id=print?'imprint':'plate';
    const ratio=print?1:s.logoRatio/100;
    const cacheKey=[ratio,s.fit,s.rotation,s.flip,s.zoom,s.panX,s.panY,
      ...print?[]:[s.plate,s.logoPad,s.strokeWidth,s.plateColor,s.strokeColor]].join('/');
    if(artCache[id]?.key===cacheKey && artCache[id].src===source) return artCache[id].result;
    const w=Math.round(640*Math.min(1,ratio)),h=Math.round(640/Math.max(ratio,1));
    const ctx=Q.canvas(w,h,false), plate=print?'clear':s.plate;
    const path=plates[plate], pad=print?0:s.logoPad/100;
    const [, ,iw,ih]=source.clip;
    const scale=(s.fit==='cover'?Math.max:Math.min)(w/iw,h/ih)*(1-pad*2)*s.zoom/100;
    const dx=w*(.5+s.panX/100),dy=h*(.5+s.panY/100);
    const transform=`translate(${dx} ${dy}) rotate(${s.rotation}) scale(${s.flip?-1:1} 1)`;
    let svg='';
    ctx.save();
    if(path) {
      const m=new DOMMatrix().scale(w/100,h/100);
      const clip=new Path2D();
      clip.addPath(new Path2D(path),m);
      ctx.clip(clip);
      ctx.fillStyle=s.plateColor;ctx.fillRect(0,0,w,h);
      svg+=`<path fill="${s.plateColor}" d="${path}"/>`;
    }
    ctx.save();
    ctx.translate(dx,dy);ctx.rotate(s.rotation*Math.PI/180);ctx.scale(s.flip?-1:1,1);
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(source.image,...source.clip,-iw*scale/2,-ih*scale/2,iw*scale,ih*scale);
    ctx.restore();
    if(plate==='outline') {
      const base=outline(ctx,s);
      ctx.globalCompositeOperation='destination-over';
      ctx.drawImage(base,0,0);
      svg=pngElement(base.toDataURL());
    }
    if(path && s.strokeWidth) {
      ctx.scale(w/100,h/100);ctx.strokeStyle=s.strokeColor;ctx.lineWidth=s.strokeWidth*2;
      ctx.stroke(new Path2D(path));
    }
    ctx.restore();
    if(source.vector) {
      const crop=path||plates.square;
      const vector=source.vector.replaceAll('id="social"',`id="${id}Social"`).replaceAll('#social)',`#${id}Social)`);
      svg+=`<clipPath id="${id}Crop"><path d="${crop}"/></clipPath><g clip-path="url(#${id}Crop)"><g transform="scale(${100/w} ${100/h}) ${transform} scale(${scale*iw/24}) translate(-12 -12)">${vector}</g>`;
      if(path && s.strokeWidth) svg+=`<path d="${path}" fill="none" stroke="${s.strokeColor}" stroke-width="${2*s.strokeWidth}"/>`;
      svg+='</g>';
    } else {
      // Esporta solo la parte ritagliata, senza incorporare la foto originale.
      svg=pngElement(ctx.canvas.toDataURL());
    }
    const result={svg,image:ctx.canvas};
    artCache[id]={key:cacheKey,src:source,result};
    return result;
  }

  const versionCache=new Map();
  let lastPayload;
  function variants(payload,minimum) {
    if(payload!==lastPayload) {versionCache.clear();lastPayload=payload;}
    if(versionCache.has(minimum)) return versionCache.get(minimum);
    if(new TextEncoder().encode(payload).length>1273) throw new Error('Troppi dati per la correzione H. Riduci il testo o rimuovi il logo.');
    const qr=qrcode(0,'H');
    qr.addData(payload,'Byte');
    const choices=[];
    let reserved;
    try {
      for(let i=0;i<8;i++) {
        const grid=qr.make(i,minimum);
        choices.push(grid.cells);
        reserved=grid.reserved;
      }
    } catch {throw new Error('Troppi dati per un QR con logo. Riduci il testo.');}
    const n=reserved.length;
    const result={n,choices,reserved};
    if(versionCache.size>=2) versionCache.delete(versionCache.keys().next().value);
    versionCache.set(minimum,result);
    return result;
  }
  function shapePath(n,include) {
    let path='';
    for(let y=0;y<n;y++) {
      for(let x=0;x<n;) {
        if (!include(x,y)) {x++;continue;}
        const start=x++;
        while(x<n && include(x,y)) x++;
        path+=`M${start*100} ${y*100}h${(x-start)*100}v100H${start*100}Z`;
      }
    }
    return path;
  }
  // Ritaglia la griglia, non l'immagine. Non alterare le otto matrici in cache.
  function fitCells(grid,layer,s) {
    if (!layer||s.slot==='off') return null;
    const {n,reserved}=grid, {x,y,w,h,paint}=layer;
    const step=n<=65?12:8;
    const left=Math.max(0,Math.floor(x*n)-4),top=Math.max(0,Math.floor(y*n)-4);
    const cols=Math.min(n-left,Math.ceil((x+w)*n)-left+4);
    const rows=Math.min(n-top,Math.ceil((y+h)*n)-top+4);
    const patch=Q.canvas(cols*step,rows*step,false);
    patch.drawImage(paint.image,(x*n-left)*step,(y*n-top)*step,w*n*step,h*n*step);
    const dist=distanceField(patch,true);
    const fit=new Uint8Array(n*n).fill(100);
    let protectedCount=0;
    for(let v=0;v<rows;v++) for(let u=0;u<cols;u++) {
      const i=left+u, j=top+v;
      const pixel=(v*step+step/2)*cols*step+u*step+step/2;
      const margin=dist[pixel]/step-s.clearance/100;
      if(reserved[j][i]) {
        if(margin<.25) protectedCount++;
        continue;
      }
      if(s.slot==='grid') {
        if(margin<.60) fit[j*n+i]=0;
      } else if(margin<.97) {
        fit[j*n+i]=margin<.30?0:Math.min(96,Math.round(46+73*(margin-.30)));
      }
    }
    return {fit,protectedCount};
  }
  function imprint(grid,art,style) {
    const {n,choices,reserved}=grid;
    const space=fitCells(grid,art.find(layer=>!layer.print),style);
    const fit=space?.fit;
    const thumb=Q.canvas(n,n,false);
    thumb.imageSmoothingQuality='high';
    for (const layer of art) {
      const {x,y,w,h,paint,opacity}=layer;
      thumb.globalAlpha=opacity;
      thumb.drawImage(paint.image,x*n,y*n,w*n,h*n);
    }
    const pixels=thumb.getImageData(0,0,n,n).data;
    const costs=choices.map(cells=>{
      let cost=0;
      for(let k=0;k<n*n;k++){
        const x=k%n,y=Math.floor(k/n);
        if(reserved[y][x]) continue;
        if(fit && fit[k]<100 && cells[y][x]) cost+=(100-fit[k])*2.4;
        if (!pixels[4*k+3]) continue;
        const light=(.2126*pixels[k*4]+.7152*pixels[k*4+1]+.0722*pixels[k*4+2])/255;
        cost+=(cells[y][x]?light:1-light)*pixels[k*4+3];
      }
      return cost;
    });
    const mask=style.mask==='auto'?costs.indexOf(Math.min(...costs)):Number(style.mask);
    const cells=choices[mask];
    let svg='';
    for (const layer of art) {
      const {x,y,w,h,paint,opacity,print}=layer;
      const id=print?'imprintArea':'centerArea';
      const allowed=print?(x,y)=>!reserved[y][x]&&(!fit||fit[y*n+x]===100):
        (x,y)=>!reserved[y][x]||(!fit&&x>=9&&y>=9&&x<n-9&&y<n-9);
      const clip=shapePath(n,allowed);
      svg+=`<clipPath id="${id}"><path d="${clip}"/></clipPath><g clip-path="url(#${id})"><g opacity="${opacity}" transform="translate(${x*n*100} ${y*n*100}) scale(${w*n} ${h*n})">${paint.svg}</g>`;
      if(print) {
        // Il centro di ogni modulo rimane del suo colore originale anche sopra la foto.
        let dark='',light='';
        const side=style.strength>85?62:56, inset=(100-side)/2;
        for(let row=0;row<n;row++) for(let col=0;col<n;col++){
          if(!pixels[(row*n+col)*4+3] || reserved[row][col]) continue;
          const part=`M${col*100+inset} ${row*100+inset}h${side}v${side}h-${side}Z`;
          if(cells[row][col]) dark+=part;else light+=part;
        }
        svg+=`<path fill="url(#ink)" d="${dark}"/><path fill="${style.bg}" d="${light}"/>`;
      }
      svg+='</g>';
    }
    let omitted=0;
    if(fit) cells.forEach((row,j)=>row.forEach((ink,i)=>{if(ink&&!fit[j*n+i]) omitted++;}));
    return {cells,svg,mask,fit,omitted,protectedCount:space?.protectedCount||0};
  }
  async function design(payload,style,width=1024) {
    const s={...style};
    if(s.logo==='none') return Q.render(payload,s,width);
    const source=await getSource(s);
    let grid=variants(payload,s.artMode==='center'?3:s.detail==='fine'?11:6);
    // Nelle versioni 7–13 un allineatore si trova esattamente al centro.
    // Scegli una griglia con spazio centrale quando il logo lo occuperebbe.
    if(s.slot!=='off'&&s.artMode!=='imprint'&&grid.n>=45&&grid.n<=69) {
      const box=layout(s,false);
      if(Math.abs(s.logoX/100)<box.w/2+2.5/grid.n && Math.abs(s.logoY/100)<box.h/2+2.5/grid.n)
        grid=variants(payload,14);
    }
    const layers=[];
    if(s.artMode!=='center') layers.push({...layout(s,true),print:true,paint:paint(source,s,true),opacity:s.strength*.0085});
    if(s.artMode!=='imprint') layers.push({...layout(s,false),print:false,paint:paint(source,s,false),opacity:1});
    const result=Q.render(payload,s,width,'ink',imprint(grid,layers,s));
    result.colors=source.colors;
    return result;
  }
  Object.assign(Q,{marks,plates,design,layout});
})();
