import React,{useEffect,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {boundedLayer,defaultLayer,materialMode,scaledImage} from './janeStreetSheets.js';

import {importPuzzleFiles} from './janeStreetImport.js';
import {restoreWorkspace,normalizeMarks} from './janeStreetWork.js';
const SIZE=1800;
const local=path=>import.meta.env.BASE_URL+path;
const fileName=(sheet,month)=>'jane-street-'+month+'-'+sheet.id+'.'+(sheet.extension||sheet.path.split('.').pop());
const sheetUrl=sheet=>sheet.localUrl||local(sheet.path);
const palette={rose:[208,65,101],blue:[40,105,220],green:[22,136,95],violet:[123,64,196],amber:[202,112,28]};
// Find printed registration lines independently of unequal PDF margins.
const frames=new WeakMap();
function frame(im){
 if(frames.has(im))return frames.get(im);
 const c=document.createElement('canvas'),ratio=Math.min(1,1100/Math.max(im.naturalWidth,im.naturalHeight));
 const w=c.width=Math.round(im.naturalWidth*ratio),h=c.height=Math.round(im.naturalHeight*ratio);
 const ctx=c.getContext('2d');ctx.drawImage(im,0,0,w,h);
 const p=ctx.getImageData(0,0,w,h).data,rows=new Uint16Array(h),cols=new Uint16Array(w);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=4*(y*w+x);if(p[i+3]>120&&p[i]+p[i+1]+p[i+2]<630){rows[y]++;cols[x]++}}
 const edges=(a,length)=>{const threshold=Math.max(.28*length,.78*Math.max(...a));return [a.findIndex(v=>v>=threshold),a.findLastIndex(v=>v>=threshold)]};
 const [l,r]=edges(cols,h),[t,b]=edges(rows,w);
 const box=r-l>w*.26&&b-t>h*.26?[l/w,t/h,(r-l)/w,(b-t)/h]:null;
 frames.set(im,box);return box
}
const tintedCache=new WeakMap();
function tinted(im,tint){if(!palette[tint])return im;let cache=tintedCache.get(im);if(!cache){cache=new Map();tintedCache.set(im,cache)}if(cache.has(tint))return cache.get(tint);const c=document.createElement('canvas');const ratio=Math.min(1,4096/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*ratio));c.height=Math.max(1,Math.round(im.naturalHeight*ratio));const ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);const pix=ctx.getImageData(0,0,c.width,c.height),rgb=palette[tint];for(let i=0;i<pix.data.length;i+=4){const l=(pix.data[i]*.2126+pix.data[i+1]*.7152+pix.data[i+2]*.0722)/255;for(let k=0;k<3;k++)pix.data[i+k]=Math.round(rgb[k]+(255-rgb[k])*l)}ctx.putImageData(pix,0,0);cache.set(tint,c);return c;}
const formatNumber=(number,unit)=>Math.round(number)+unit;

function openPrint(dialogKind){
  const body=document.body;
  const cleanup=()=>{body.classList.remove('jsp-print-mode');body.removeAttribute('data-jsp-print');};
  body.classList.add('jsp-print-mode');
  body.dataset.jspPrint=dialogKind;
  window.addEventListener('afterprint',cleanup,{once:true});
  try {window.print();} catch {cleanup();}
}
function CanvasRange({label,value,min,max,unit='',onChange}){
  return <label className="jsp-range"><span>{label} <output>{formatNumber(value,unit)}</output></span><input aria-label={label} type="range" min={min} max={max} step="1" value={value} onChange={event=>onChange(Number(event.target.value))}/></label>;
}

export default function JaneStreetWorkspace({materials,initialProgress,onProgressChange}) {
  const photos=materials.photos;
  const [tool,setTool]=useState('move'),[ink,setInk]=useState('#cd3461'),[inkOpacity,setInkOpacity]=useState(100),[penWidth,setPenWidth]=useState(5),[typed,setTyped]=useState(''),[fontSize,setFontSize]=useState(40),[marks,setMarks]=useState(()=>normalizeMarks(initialProgress?.marks)),[sequence,setSequence]=useState(''),[slot,setSlot]=useState(''),[filter,setFilter]=useState('');
  const [extra,setExtra]=useState([]),[grid,setGrid]=useState(false),[importing,setImporting]=useState(false);
  const urls=useRef([]),mounted=useRef(true),fileInput=useRef(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current=[]}},[]);
  const sheets=React.useMemo(()=>[...(materials.sheets.length?materials.sheets:photos),...extra],[materials.sheets,photos,extra]);
  const mode=materialMode(sheets);
  const [initial]=useState(()=>restoreWorkspace(initialProgress,sheets));
  const [selected,setSelected]=useState(initial.selected);
  const [view,setView]=useState(initial.view);
  const [register,setRegister]=useState(initial.register);
  const [active,setActive]=useState(initial.active);
  const [layers,setLayers]=useState(initial.layers);
  const [blend,setBlend]=useState(initial.blend);
  useEffect(()=>{onProgressChange?.({selected,view,active,layers,blend,register,marks:normalizeMarks(marks)});},[selected,view,active,layers,blend,register,marks,onProgressChange]);
  const [images,setImages]=useState({});
  const [failed,setFailed]=useState([]);
  const [printOverlay,setPrintOverlay]=useState('');
  const [notice,setNotice]=useState('');
  const canvas=useRef(null), drag=useRef(null);
  const [focus,pick]=useState(-1),[history,record]=useState({past:[],future:[]});
  const snapshot=()=>({marks,layers,selected,active,blend,register});
  const savePoint=()=>{const now=snapshot();record(h=>({past:[...h.past.slice(-39),now],future:[]}))};
  function replay(back){
    const {past,future}=history, next=back?past.at(-1):future[0];if(!next)return;
    record(back?{past:past.slice(0,-1),future:[snapshot(),...future]}:{past:[...past,snapshot()],future:future.slice(1)});
    setMarks(next.marks);setLayers(next.layers);setSelected(next.selected);setActive(next.active);setBlend(next.blend);setRegister(next.register===true);pick(-1)
  }
  function box(m){
    if(m.text!=null){const c=canvas.current.getContext('2d');c.save();c.font=m.size+'px sans-serif';const lines=m.text.split('\n'),w=Math.max(...lines.map(l=>c.measureText(l).width));c.restore();return [m.x,m.y,w,lines.length*m.size*1.25]}
    let x=SIZE,y=SIZE,r=0,b=0;for(const [a,v] of m.points){x=Math.min(a,x);y=Math.min(v,y);r=Math.max(r,a);b=Math.max(b,v)}
    return [x,y,Math.max(1,r-x),Math.max(1,b-y)]
  }
  function transform(m,x,y,f){
    const [a,b]=box(m);
    return m.text!=null?{...m,x,y,size:m.size*f}:{...m,width:m.width*f,points:m.points.map(([u,v])=>[x+(u-a)*f,y+(v-b)*f])}
  }
  const activeId=selected.includes(active)?active:selected[0];
  const loaded=(selected.length>0||marks.length>0)&&selected.every(id=>images[id]);
  useEffect(()=>{
    let alive=true;
    for(const sheet of sheets){
      if(images[sheet.id])continue;
      const bitmap=new Image();
      bitmap.onload=()=>{if(alive)setImages(prev=>({...prev,[sheet.id]:bitmap}));};
      bitmap.onerror=()=>{if(alive)setFailed(prev=>[...prev,sheet.id]);};
      bitmap.src=sheetUrl(sheet);
    }
    return()=>{alive=false;};
  },[sheets]);
  const paint=(target)=>{
    const ctx=target.getContext('2d');
    if(!ctx)return;
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.save();ctx.scale(target.width/SIZE,target.height/SIZE);ctx.fillStyle='#fff';ctx.fillRect(0,0,SIZE,SIZE);
    const pages=register?materials.sheets.filter(s=>s.id.startsWith('page-')):[];
    const registered=pages.length>1&&pages.every(s=>images[s.id]&&frame(images[s.id]));
    for(const id of selected){
      const sheet=sheets.find(s=>s.id===id);if(!sheet)continue;const im=images[sheet.id];if(!im)continue;
      const layer=layers[sheet.id], dim=scaledImage(im.naturalWidth,im.naturalHeight,im.naturalWidth,im.naturalHeight,SIZE,layer.scale);
      ctx.save();
      ctx.globalAlpha=layer.opacity/100;ctx.globalCompositeOperation=blend;
      ctx.translate(SIZE/2+layer.x*SIZE/100,SIZE/2+layer.y*SIZE/100);
      ctx.rotate(layer.rotation*Math.PI/180);
      ctx.scale(layer.flipX?-1:1,layer.flipY?-1:1);let x=-dim.width/2,y=-dim.height/2;
      if(registered&&pages.some(s=>s.id===id)){
        const [l,t,w,h]=frame(im),ref=images[pages[0].id],f=frame(ref);
        const rw=f[2]*ref.naturalWidth,rh=f[3]*ref.naturalHeight;
        const unit=SIZE*.84*layer.scale/100/Math.max(rw,rh);
        dim.width=unit*rw/w;dim.height=unit*rh/h;
        x=-(l+w/2)*dim.width;y=-(t+h/2)*dim.height;
      }
      ctx.drawImage(tinted(im,layer.tint),x,y,dim.width,dim.height);ctx.restore();
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';for(const m of marks){ctx.globalAlpha=(m.opacity??100)/100;ctx.strokeStyle=m.color;ctx.fillStyle=m.color;ctx.lineWidth=m.width;ctx.lineCap='round';ctx.lineJoin='round';if(m.text!==undefined){ctx.font=m.size+'px sans-serif';ctx.textBaseline='top';m.text.split('\n').forEach((line,i)=>ctx.fillText(line,m.x,m.y+i*m.size*1.25));}else if(m.points.length){ctx.beginPath();ctx.moveTo(...m.points[0]);for(const point of m.points)ctx.lineTo(...point);if(m.points.length===1)ctx.lineTo(m.points[0][0]+.1,m.points[0][1]);ctx.stroke();}}ctx.restore();
  };
  useEffect(()=>{if(view==='layers'&&canvas.current)paint(canvas.current)},[view,selected,layers,images,sheets,blend,marks,register]);
  const update=(id,changes)=>setLayers(prev=>({...prev,[id]:boundedLayer(prev[id]||defaultLayer(),changes)}));
  const toggle=id=>{savePoint();setSelected(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);}
  const beginDrag=event=>{
    const bounds=event.currentTarget.getBoundingClientRect();const point=[SIZE*(event.clientX-bounds.left)/bounds.width,SIZE*(event.clientY-bounds.top)/bounds.height];
    if(drag.current)return;if(tool!=='move'&&marks.length>=120){setNotice('Annotation limit reached. Export your work before clearing writing.');return;}if(tool==='draw'&&marks.reduce((n,m)=>n+(m.points?.length||0),0)>=6000){setNotice('Drawing limit reached. Export your work before clearing writing.');return;}pick(-1);if(tool==='text'){if(!typed.trim()){setNotice('Type a label first, then tap the desk.');return}savePoint();setMarks(prev=>[...prev,{text:typed,color:ink,opacity:inkOpacity,size:fontSize,x:point[0],y:point[1]}]);setTyped('');return}
    if(tool==='draw'){savePoint();setMarks(prev=>[...prev,{color:ink,opacity:inkOpacity,width:penWidth,points:[point]}]);drag.current={drawing:true,bounds};event.currentTarget.setPointerCapture(event.pointerId);return}
    const pad=SIZE*12/bounds.width;
    for(let i=marks.length-1;i>=0;i--){
      const [x,y,w,h]=box(marks[i]),[u,v]=point;
      const resize=i===focus&&Math.hypot(u-x-w,v-y-h)<=pad*1.7;
      if(resize||(u>=x-pad&&u<=x+w+pad&&v>=y-pad&&v<=y+h+pad)){
        pick(i);drag.current={i,m:marks[i],x,y,w,h,resize,point,bounds};event.currentTarget.setPointerCapture(event.pointerId);return
      }
    }
    if(!activeId)return;
    drag.current={id:activeId,startX:event.clientX,startY:event.clientY,x:layers[activeId].x,y:layers[activeId].y,w:bounds.width,h:bounds.height};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag=event=>{
    const d=drag.current;if(!d)return;
    if(d.drawing){const b=d.bounds,point=[SIZE*(event.clientX-b.left)/b.width,SIZE*(event.clientY-b.top)/b.height];setMarks(prev=>{if(!prev.length)return prev;const last=prev.at(-1);if(last.points.length>=1000||prev.reduce((n,m)=>n+(m.points?.length||0),0)>=6000)return prev;return [...prev.slice(0,-1),{...last,points:[...last.points,point]}]});return}
    if(!d.saved){savePoint();d.saved=true}
    if(d.m){
      const dx=SIZE*(event.clientX-d.bounds.left)/d.bounds.width-d.point[0],dy=SIZE*(event.clientY-d.bounds.top)/d.bounds.height-d.point[1];
      const ratio=d.resize?Math.min(Math.max(.1,1+(dx*d.w+dy*d.h)/(d.w*d.w+d.h*d.h)),(SIZE-d.x)/d.w,(SIZE-d.y)/d.h):1;
      const x=d.resize?d.x:Math.max(0,Math.min(SIZE-d.w,d.x+dx)),y=d.resize?d.y:Math.max(0,Math.min(SIZE-d.h,d.y+dy));
      const changed=transform(d.m,x,y,Math.max(.01,ratio));setMarks(list=>list.map((m,i)=>i===d.i?changed:m));return
    }
    update(d.id,{x:d.x+100*(event.clientX-d.startX)/Math.max(d.w,1),y:d.y+100*(event.clientY-d.startY)/Math.max(d.h,1)});
  };
  const moveLayer=direction=>setSelected(prev=>{const idx=prev.indexOf(activeId),to=idx+direction;if(idx<0||to<0||to>=prev.length)return prev;const copy=[...prev];[copy[idx],copy[to]]=[copy[to],copy[idx]];return copy});
  const useSheet=id=>{setSelected(prev=>prev.includes(id)?prev:[...prev,id]);setActive(id);setView("layers");requestAnimationFrame(()=>canvas.current?.closest(".jsp-layer-workspace")?.scrollIntoView({block:"start"}))};
  const importFiles=async files=>{if(importing||!files?.length)return;const room=60-sheets.length;if(room<=0){setNotice("This desk has 60 layers. Remove an imported layer first.");return}record({past:[],future:[]});setImporting(true);setNotice("Preparing local files…");try{const {result,errors}=await importPuzzleFiles(files,room,Math.max(0,120_000_000-Object.values(images).reduce((n,im)=>n+im.naturalWidth*im.naturalHeight,0)));if(!mounted.current)return;const added=result.map(({label,blob})=>{const localUrl=URL.createObjectURL(blob);urls.current.push(localUrl);return {id:"import-"+crypto.randomUUID(),label,localUrl,path:"import.png",extension:blob.type==="image/jpeg"?"jpg":blob.type==="image/webp"?"webp":blob.type==="image/gif"?"gif":blob.type==="image/bmp"?"bmp":"png"}});if(added.length){setExtra(prev=>[...prev,...added]);setLayers(prev=>({...prev,...Object.fromEntries(added.map(s=>[s.id,defaultLayer()]))}));setSelected(prev=>[...prev,...added.map(s=>s.id)]);setActive(added[0].id);setView("layers")}setNotice([added.length?added.length+" local layer(s) added.":"No layers added.",...errors].join(" "))}catch{if(mounted.current)setNotice("Unable to import. Try a PNG, JPEG, or printable PDF.")}finally{if(mounted.current)setImporting(false)}};
  const addPhoto=photo=>{if(sheets.some(s=>s.id===photo.id)){useSheet(photo.id);return}if(sheets.length>=60){setNotice("The desk is full.");return}setExtra(prev=>[...prev,photo]);setLayers(prev=>({...prev,[photo.id]:defaultLayer()}));setSelected(prev=>[...prev,photo.id]);setActive(photo.id);setView("layers")};
  const removeImport=id=>{record({past:[],future:[]});const sheet=extra.find(s=>s.id===id);if(!sheet)return;if(sheet.localUrl){URL.revokeObjectURL(sheet.localUrl);urls.current=urls.current.filter(url=>url!==sheet.localUrl)}setLayers(prev=>{const next={...prev};delete next[id];return next});setFailed(prev=>prev.filter(x=>x!==id));setExtra(prev=>prev.filter(s=>s.id!==id));setSelected(prev=>prev.filter(x=>x!==id));setImages(prev=>{const next={...prev};delete next[id];return next});};
  const reset=()=>{savePoint();setLayers(Object.fromEntries(sheets.map(s=>[s.id,defaultLayer()])));setRegister(false);setBlend('source-over');};
  const saveOverlay=()=>{
    if(!canvas.current||!loaded)return;
    const exportCanvas=document.createElement('canvas');exportCanvas.width=exportCanvas.height=3600;paint(exportCanvas);exportCanvas.toBlob(blob=>{
      if(!blob){setNotice('Could not save this image. Try Print Layered View instead.');return;}
      const url=URL.createObjectURL(blob),anchor=document.createElement('a');
      anchor.href=url;anchor.download='jane-street-'+materials.month+'-layered.png';
      document.body.appendChild(anchor);anchor.click();anchor.remove();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
    },'image/png');
  };
  const printLayer=()=>{
    if(!loaded||!canvas.current)return;
    try {
      flushSync(()=>setPrintOverlay(canvas.current.toDataURL('image/png')));
      const image=document.querySelector('.jsp-print-target [data-layer-print] img');
      if(image?.complete)openPrint('layer');
      else if(image)image.addEventListener('load',()=>openPrint('layer'),{once:true});
      else setNotice('The layered preview could not be prepared for printing.');
    } catch {setNotice('The layered preview could not be prepared for printing.');}
  };
  return <details className="jsp-materials" open>
    <summary>Interactive Puzzle Lab · Puzzle Materials {sheets.length>0&&<span className="muted">({sheets.length} {sheets.length===1?'sheet':'sheets'})</span>}</summary>
    <div className="jsp-workspace">
      <div className="jsp-lab-guide"><div><h4>How the desk works</h4><p>A layer is a sheet you can move without changing the original. Check sheets in the library to include them, then choose Layer Sheets. Import only if you need another file.</p></div><div className="jsp-import-box" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();importFiles(e.dataTransfer.files)}}><button type="button" onClick={()=>fileInput.current?.click()} disabled={importing}>{importing?"Importing…":"Import PDF / images"}</button><input ref={fileInput} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp" multiple hidden onChange={e=>{importFiles(e.target.files);e.target.value=""}}/><small>Drop files here · up to 60 total layers · local to this session</small></div></div>
      <div className="jsp-material-actions">
        {materials.pdf&&<a className="jsp-inline-button" href={materials.pdf} target="_blank" rel="noopener noreferrer">Original Printable PDF</a>}
        {sheets.length>0&&<button type="button" onClick={()=>openPrint('selection')} disabled={!loaded}>Print Selected ({selected.length})</button>}
        {<button className="jsp-lab-primary" type="button" aria-pressed={view==='layers'} onClick={()=>setView(v=>v==='layers'?'sheets':'layers')}>{view==='layers'?'Back to Sheets':'Layer Sheets'}</button>}
      </div>
      {mode==='source'&&<p className="muted">Open the original puzzle for its complete wording. Import its materials if available, or use this desk as blank scratch paper.</p>}
      {photos.length>0&&<details className="jsp-reference">
        <summary>Original Puzzle {photos.length===1?'Photograph':'Images'}</summary>
        <div className="jsp-photo-grid">{photos.map(photo=><figure key={photo.id}>
          <a href={photo.source||local(photo.path)} target="_blank" rel="noopener noreferrer"><img loading="lazy" src={local(photo.path)} alt={photo.label}/></a>
          <figcaption><a href={local(photo.path)} download={fileName(photo,materials.month)}>Save Image</a> <button type="button" onClick={()=>addPhoto(photo)}>Use photo on desk</button></figcaption>
        </figure>)}</div>
      </details>}
      {sheets.length>0&&<details className="jsp-guide jsp-sheet-library"><summary>Sheet library · {sheets.length} available</summary>
        <div className="jsp-selection-row">
          <span className="muted">{selected.length} of {sheets.length} selected</span>
          {mode==='multiple'&&<div><button type="button" onClick={()=>setSelected(sheets.map(s=>s.id))}>Select All</button><button type="button" onClick={()=>setSelected([])}>Clear Selection</button></div>}
        </div>
        <div className={'jsp-sheet-grid'+(view==='layers'?' jsp-compact-sheets':'')}>
          {sheets.map(sheet=><article className={'jsp-sheet'+(selected.includes(sheet.id)?' jsp-sheet-selected':'')} key={sheet.id}>
            <label><input type="checkbox" checked={selected.includes(sheet.id)} onChange={()=>toggle(sheet.id)}/> {sheet.label}</label>
            <a href={sheetUrl(sheet)} target="_blank" rel="noopener noreferrer" aria-label={'View '+sheet.label}><img src={sheetUrl(sheet)} alt={sheet.label+' preview'} loading="lazy"/></a>
            <a className="jsp-save-sheet" download={fileName(sheet,materials.month)} href={sheetUrl(sheet)}>Save {sheet.path.endsWith('.png')?'PNG':'Image'}</a><button className="jsp-sheet-use" type="button" onClick={()=>useSheet(sheet.id)}>Move / edit sheet</button>{extra.some(s=>s.id===sheet.id)&&<button type="button" onClick={()=>removeImport(sheet.id)}>Delete extra layer</button>}
          </article>)}
        </div>
      </details>}
      {failed.length>0&&<p className="muted" role="status">Some previews could not load. Open the original source or printable PDF.</p>}
      {view==='layers'&&<section className="jsp-layer-workspace" aria-label="Layered puzzle workspace">
        <div className="jsp-layer-title"><div><h4>Layer Workspace</h4><p className="muted">Move layers lets you drag a sheet. Write / draw adds pen marks. Type text adds a note. Select a mark and drag its blue corner to resize it.</p></div><div className="jsp-material-actions"><button className="jsp-history" type="button" disabled={!history.past.length} onClick={()=>replay(true)}>Undo</button><button className="jsp-history" type="button" disabled={!history.future.length} onClick={()=>replay(false)}>Redo</button><button type="button" onClick={()=>{savePoint();setSelected(sheets.map(s=>s.id));setLayers(Object.fromEntries(sheets.map(s=>[s.id,defaultLayer()])));setRegister(true);setBlend('multiply');setTool('move')}}>Align all</button><button onClick={reset} type="button">Reset Layers</button></div></div>
        <div className="jsp-annotation-toolbar" aria-label="Writing tools">
          <div className="jsp-material-actions">{[['move','Move layers'],['draw','Write / draw'],['text','Type text']].map(([id,label])=><button key={id} type="button" aria-pressed={tool===id} onClick={()=>setTool(id)}>{label}</button>)}<button type="button" disabled={!marks.length} onClick={()=>{if(confirm('Clear all writing and typed labels?')){savePoint();pick(-1);setMarks([])}}}>Clear writing</button></div>
          <div className="jsp-annotation-settings"><label>Writing color<input type="color" value={ink} onChange={e=>setInk(e.target.value)}/></label>{tool!=='move'&&<label>Mark opacity {inkOpacity}%<input type="range" min="10" max="100" value={inkOpacity} onChange={e=>setInkOpacity(+e.target.value)}/></label>}{marks.length>0&&tool!=='move'&&<button type="button" onClick={()=>setMarks(p=>p.map((v,i)=>i===p.length-1?{...v,color:ink,opacity:inkOpacity}:v))}>Apply color/opacity to last mark</button>}{tool==='draw'&&<label>Pen width<input type="range" min="2" max="20" value={penWidth} onChange={e=>setPenWidth(Number(e.target.value))}/></label>}{tool==='text'&&<><label>Text to place<input value={typed} maxLength={300} placeholder="Type, then tap the desk" onChange={e=>setTyped(e.target.value)}/></label><label>Text size<input type="number" min="16" max="120" value={fontSize} onChange={e=>setFontSize(Math.max(16,Math.min(120,Number(e.target.value)||16)))}/></label></>}</div>
          <small>{tool==='draw'?'Drag with your finger or mouse to write.':tool==='text'?'Enter text and tap where you want it to appear.':'Drag writing directly, or drag empty space to move the active sheet.'} Writing and imported files stay in this session; export your finished desk to keep them.</small>
        </div>
        <div className="jsp-layer-layout">
          <div className={"jsp-canvas-frame"+(grid?" jsp-grid-on":"")}>
            <canvas width={SIZE} height={SIZE} ref={canvas} aria-label="Selected puzzle sheets layered on a white canvas" style={{cursor:tool==="move"?"grab":"crosshair"}} onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}/>
            {tool==='move'&&marks[focus]&&canvas.current&&(()=>{const [x,y,w,h]=box(marks[focus]);return <span aria-hidden="true" className="jsp-selection" style={{left:x/18+'%',top:y/18+'%',width:w/18+'%',height:h/18+'%'}}/>})()}
            {!selected.length&&!marks.length&&tool==='move'&&<p className="jsp-empty-canvas">Select a sheet or choose Write / draw to start on blank paper.</p>}
          </div>
          <div className="jsp-layer-controls" onPointerDownCapture={e=>{if(e.target.closest('button,input[type=range],select'))savePoint()}} onKeyDownCapture={e=>{if(e.target.type==='range')savePoint()}}>
            <div className="jsp-stack"><h5>Layer stack · bottom to top</h5><label>Find layer<input value={filter} placeholder="Name or number" onChange={e=>setFilter(e.target.value)}/></label><div className="jsp-stack-list">{selected.map((id,i)=>({id,i,label:sheets.find(s=>s.id===id)?.label||id})).filter(x=>(String(x.i+1)+' '+x.label).toLowerCase().includes(filter.toLowerCase())).map(({id,i,label})=><button key={id} type="button" aria-pressed={activeId===id} onClick={()=>{setActive(id);setTool('move')}}><span>{i+1}</span>{label}</button>)}</div><label>Stack position (1 = bottom)<input type="number" min="1" max={selected.length||1} value={slot} placeholder={String(selected.indexOf(activeId)+1)} onChange={e=>setSlot(e.target.value)}/></label><button disabled={!activeId||!slot} type="button" onClick={()=>{const pos=Math.trunc(Number(slot));if(pos<1||pos>selected.length){setNotice('Enter a valid layer position.');return}setSelected(prev=>{const next=prev.filter(id=>id!==activeId);next.splice(pos-1,0,activeId);return next});setSlot('')}}>Move to position</button><label>Stack order by number<input placeholder="e.g. 3, 1, 2" value={sequence} onChange={e=>setSequence(e.target.value)}/></label><button type="button" disabled={!sequence.trim()} onClick={()=>{const nums=sequence.trim().split(/[\s,]+/).map(Number);if(nums.some(n=>!Number.isInteger(n)||n<1||n>selected.length)||new Set(nums).size!==nums.length){setNotice('Use unique numbers from the current stack.');return}const ids=nums.map(n=>selected[n-1]);setSelected(prev=>[...prev.filter(id=>!ids.includes(id)),...ids]);setSequence('');setNotice('Stack reordered, bottom to top.')}}>Apply stack order</button><small>Listed layers move to the top in the typed order; unlisted layers stay underneath.</small><div className="jsp-material-actions"><button type="button" disabled={!activeId} onClick={()=>update(activeId,{x:0,y:0})}>Center active</button><button type="button" disabled={!selected.length} onClick={()=>setLayers(prev=>({...prev,...Object.fromEntries(selected.map(id=>[id,boundedLayer(prev[id],{x:0,y:0})]))}))}>Center all</button>{extra.some(s=>s.id===activeId)&&<button type="button" onClick={()=>removeImport(activeId)}>Delete layer</button>}</div></div>
            <label>Active Sheet<select aria-label="Active Sheet" value={activeId||''} onChange={e=>setActive(e.target.value)} disabled={!selected.length}>{selected.length===0?<option value="">No sheets selected</option>:sheets.filter(s=>selected.includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
            {activeId&&<>
              <CanvasRange label="Opacity" value={layers[activeId].opacity} min={0} max={100} unit="%" onChange={opacity=>update(activeId,{opacity})}/>
              <CanvasRange label="Scale" value={layers[activeId].scale} min={20} max={200} unit="%" onChange={scale=>update(activeId,{scale})}/>
              <CanvasRange label="Rotation" value={layers[activeId].rotation} min={-180} max={180} unit="°" onChange={rotation=>update(activeId,{rotation})}/>
              <CanvasRange label="Horizontal Position" value={layers[activeId].x} min={-100} max={100} unit="%" onChange={x=>update(activeId,{x})}/>
              <CanvasRange label="Vertical Position" value={layers[activeId].y} min={-100} max={100} unit="%" onChange={y=>update(activeId,{y})}/>
            </>}
            <div className="jsp-manipulation"><button type="button" onClick={()=>setGrid(v=>!v)} aria-pressed={grid}>Grid</button><button type="button" disabled={!activeId} onClick={()=>update(activeId,{flipX:!layers[activeId].flipX})}>Flip horizontal</button><button type="button" disabled={!activeId} onClick={()=>update(activeId,{flipY:!layers[activeId].flipY})}>Flip vertical</button><button type="button" disabled={!activeId} onClick={()=>moveLayer(1)}>Bring forward</button><button type="button" disabled={!activeId} onClick={()=>moveLayer(-1)}>Send backward</button></div>{activeId&&<div className="jsp-color-controls"><span>Active layer ink color</span><div>{["original",...Object.keys(palette)].map(t=><button key={t} type="button" className="jsp-ink-swatch" style={{"--ink":t==="original"?"#242a35":"rgb("+palette[t].join(",")+")"}} aria-label={"Ink "+t} title={t} aria-pressed={(layers[activeId].tint||"original")===t} onClick={()=>update(activeId,{tint:t})}>{t==="original"?"Original":t}</button>)}</div></div>}<label>Blend Mode<select aria-label="Blend Mode" value={blend} onChange={e=>setBlend(e.target.value)}><option value="multiply">Multiply (white paper blends)</option><option value="source-over">Normal (translucent)</option><option value="difference">Difference (compare)</option><option value="screen">Screen (lighten)</option></select></label>
            <div className="jsp-material-actions"><button type="button" onClick={saveOverlay} disabled={!loaded}>Save Layered PNG</button><button type="button" onClick={printLayer} disabled={!loaded}>Print Layered View</button></div>
          </div>
        </div>
      </section>}
      {notice&&<p role="status" className="muted">{notice}</p>}
      <p className="muted jsp-foot">Original materials by Jane Street. Preview images preserve the source sheets; the layer workspace belongs to this newspaper.</p>
    </div>
    {createPortal(<div className="jsp-print-target" aria-hidden="true">
      <div data-selection-print>{sheets.filter(s=>selected.includes(s.id)).map(s=><div className="jsp-print-page" key={s.id}><img src={sheetUrl(s)} alt={s.label}/><p>Jane Street · {materials.title} · {materials.month} · {s.label}</p></div>)}</div>
      {printOverlay&&<div data-layer-print className="jsp-print-page"><img src={printOverlay} alt="Your layered puzzle workspace"/><p>Jane Street · {materials.title} · Layered view</p></div>}
    </div>,document.body)}
  </details>;
}

