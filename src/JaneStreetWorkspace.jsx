import React,{useEffect,useRef,useState} from 'react';
import {createPortal,flushSync} from 'react-dom';
import {boundedLayer,defaultLayer,materialMode,scaledImage} from './janeStreetSheets.js';

import {importPuzzleFiles} from './janeStreetImport.js';
import {restoreWorkspace} from './janeStreetWork.js';
const SIZE=1800;
const local=path=>import.meta.env.BASE_URL+path;
const fileName=(sheet,month)=>'jane-street-'+month+'-'+sheet.id+'.'+(sheet.localUrl?'png':sheet.path.split('.').pop());
const sheetUrl=sheet=>sheet.localUrl||local(sheet.path);
const palette={rose:[208,65,101],blue:[40,105,220],green:[22,136,95],violet:[123,64,196],amber:[202,112,28]};
const tintedCache=new WeakMap();
function tinted(im,tint){if(!palette[tint])return im;let cache=tintedCache.get(im);if(!cache){cache=new Map();tintedCache.set(im,cache)}if(cache.has(tint))return cache.get(tint);const c=document.createElement('canvas');const ratio=Math.min(1,1800/Math.max(im.naturalWidth,im.naturalHeight));c.width=Math.max(1,Math.round(im.naturalWidth*ratio));c.height=Math.max(1,Math.round(im.naturalHeight*ratio));const ctx=c.getContext('2d');ctx.drawImage(im,0,0,c.width,c.height);const pix=ctx.getImageData(0,0,c.width,c.height),rgb=palette[tint];for(let i=0;i<pix.data.length;i+=4){const l=(pix.data[i]*.2126+pix.data[i+1]*.7152+pix.data[i+2]*.0722)/255;for(let k=0;k<3;k++)pix.data[i+k]=Math.round(rgb[k]+(255-rgb[k])*l)}ctx.putImageData(pix,0,0);cache.set(tint,c);return c;}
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
  const [extra,setExtra]=useState([]),[grid,setGrid]=useState(false),[importing,setImporting]=useState(false);
  const urls=useRef([]),mounted=useRef(true),fileInput=useRef(null);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;urls.current.forEach(url=>URL.revokeObjectURL(url));urls.current=[]}},[]);
  const sheets=React.useMemo(()=>[...(materials.sheets.length?materials.sheets:photos),...extra],[materials.sheets,photos,extra]);
  const mode=materialMode(sheets);
  const [initial]=useState(()=>restoreWorkspace(initialProgress,sheets));
  const [selected,setSelected]=useState(initial.selected);
  const [view,setView]=useState(initial.view);
  const [active,setActive]=useState(initial.active);
  const [layers,setLayers]=useState(initial.layers);
  const [blend,setBlend]=useState(initial.blend);
  useEffect(()=>{onProgressChange?.({selected,view,active,layers,blend});},[selected,view,active,layers,blend,onProgressChange]);
  const [images,setImages]=useState({});
  const [failed,setFailed]=useState([]);
  const [printOverlay,setPrintOverlay]=useState('');
  const [notice,setNotice]=useState('');
  const canvas=useRef(null), drag=useRef(null);
  const activeId=selected.includes(active)?active:selected[0];
  const loaded=selected.length>0&&selected.every(id=>images[id]);
  useEffect(()=>{
    let alive=true;
    for(const sheet of sheets){
      const bitmap=new Image();
      bitmap.onload=()=>{if(alive)setImages(prev=>({...prev,[sheet.id]:bitmap}));};
      bitmap.onerror=()=>{if(alive)setFailed(prev=>[...prev,sheet.id]);};
      bitmap.src=sheetUrl(sheet);
    }
    return()=>{alive=false;};
  },[sheets]);
  useEffect(()=>{
    if(view!=='layers'||!canvas.current)return;
    const ctx=canvas.current.getContext('2d');
    if(!ctx)return;
    ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
    ctx.fillStyle='#fff';ctx.fillRect(0,0,SIZE,SIZE);
    const widths=Object.values(images).map(im=>im.naturalWidth);
    const heights=Object.values(images).map(im=>im.naturalHeight);
    for(const id of selected){
      const sheet=sheets.find(s=>s.id===id);if(!sheet)continue;const im=images[sheet.id];if(!im)continue;
      const layer=layers[sheet.id], dim=scaledImage(im.naturalWidth,im.naturalHeight,Math.max(1,...widths),Math.max(1,...heights),SIZE,layer.scale);
      ctx.save();
      ctx.globalAlpha=layer.opacity/100;ctx.globalCompositeOperation=blend;
      ctx.translate(SIZE/2+layer.x*SIZE/100,SIZE/2+layer.y*SIZE/100);
      ctx.rotate(layer.rotation*Math.PI/180);
      ctx.scale(layer.flipX?-1:1,layer.flipY?-1:1);ctx.drawImage(tinted(im,layer.tint),-dim.width/2,-dim.height/2,dim.width,dim.height);ctx.restore();
    }
  },[view,selected,layers,images,sheets,blend]);
  const update=(id,changes)=>setLayers(prev=>({...prev,[id]:boundedLayer(prev[id]||defaultLayer(),changes)}));
  const toggle=id=>setSelected(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  const beginDrag=event=>{
    if(!activeId)return;
    const bounds=event.currentTarget.getBoundingClientRect();
    drag.current={id:activeId,startX:event.clientX,startY:event.clientY,x:layers[activeId].x,y:layers[activeId].y,w:bounds.width,h:bounds.height};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag=event=>{
    const d=drag.current;if(!d)return;
    update(d.id,{x:d.x+100*(event.clientX-d.startX)/Math.max(d.w,1),y:d.y+100*(event.clientY-d.startY)/Math.max(d.h,1)});
  };
  const moveLayer=direction=>setSelected(prev=>{const idx=prev.indexOf(activeId),to=idx+direction;if(idx<0||to<0||to>=prev.length)return prev;const copy=[...prev];[copy[idx],copy[to]]=[copy[to],copy[idx]];return copy});
  const useSheet=id=>{setSelected(prev=>prev.includes(id)?prev:[...prev,id]);setActive(id);setView("layers")};
  const importFiles=async files=>{if(importing||!files?.length)return;const room=12-sheets.length;if(room<=0){setNotice("This desk has 12 layers. Remove an imported layer first.");return}setImporting(true);setNotice("Preparing local files…");try{const {result,errors}=await importPuzzleFiles(files,room);if(!mounted.current)return;const added=result.map(({label,blob})=>{const localUrl=URL.createObjectURL(blob);urls.current.push(localUrl);return {id:"import-"+crypto.randomUUID(),label,localUrl,path:"import.png"}});if(added.length){setExtra(prev=>[...prev,...added]);setLayers(prev=>({...prev,...Object.fromEntries(added.map(s=>[s.id,defaultLayer()]))}));setSelected(prev=>[...prev,...added.map(s=>s.id)]);setActive(added[0].id);setView("layers")}setNotice([added.length?added.length+" local layer(s) added.":"No layers added.",...errors].join(" "))}catch{if(mounted.current)setNotice("Unable to import. Try a PNG, JPEG, or printable PDF.")}finally{if(mounted.current)setImporting(false)}};
  const addPhoto=photo=>{if(sheets.some(s=>s.id===photo.id)){useSheet(photo.id);return}if(sheets.length>=12){setNotice("The desk is full.");return}setExtra(prev=>[...prev,photo]);setLayers(prev=>({...prev,[photo.id]:defaultLayer()}));setSelected(prev=>[...prev,photo.id]);setActive(photo.id);setView("layers")};
  const removeImport=id=>{const sheet=extra.find(s=>s.id===id);if(!sheet)return;if(sheet.localUrl)URL.revokeObjectURL(sheet.localUrl);setExtra(prev=>prev.filter(s=>s.id!==id));setSelected(prev=>prev.filter(x=>x!==id));setImages(prev=>{const next={...prev};delete next[id];return next});};
  const reset=()=>{setLayers(Object.fromEntries(sheets.map(s=>[s.id,defaultLayer()])));setBlend('multiply');};
  const saveOverlay=()=>{
    if(!canvas.current||!loaded)return;
    canvas.current.toBlob(blob=>{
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
      <div className="jsp-lab-guide"><div><h4>Make this puzzle your own</h4><p>Choose a sheet, move it on the desk, rotate or mirror it, adjust opacity, and compare colored layers. No solutions are revealed.</p></div><div className="jsp-import-box" onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();importFiles(e.dataTransfer.files)}}><button type="button" onClick={()=>fileInput.current?.click()} disabled={importing}>{importing?"Importing…":"Import PDF / images"}</button><input ref={fileInput} type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.gif,.bmp" multiple hidden onChange={e=>{importFiles(e.target.files);e.target.value=""}}/><small>Drop files here · up to 12 total layers · local to this session</small></div></div>
      <div className="jsp-material-actions">
        {materials.pdf&&<a className="jsp-inline-button" href={materials.pdf} target="_blank" rel="noopener noreferrer">Original Printable PDF</a>}
        {sheets.length>0&&<button type="button" onClick={()=>openPrint('selection')} disabled={!loaded}>Print Selected ({selected.length})</button>}
        {sheets.length>0&&<button className="jsp-lab-primary" type="button" aria-pressed={view==='layers'} onClick={()=>setView(v=>v==='layers'?'sheets':'layers')}>{view==='layers'?'Back to Sheets':'Layer Sheets'}</button>}
      </div>
      {mode==='source'&&<p className="muted">No sheet previews available yet. Download materials from Jane Street and import them here; text-only puzzles can use your own diagrams.</p>}
      {photos.length>0&&<details className="jsp-reference">
        <summary>Original Puzzle {photos.length===1?'Photograph':'Images'}</summary>
        <div className="jsp-photo-grid">{photos.map(photo=><figure key={photo.id}>
          <a href={photo.source||local(photo.path)} target="_blank" rel="noopener noreferrer"><img loading="lazy" src={local(photo.path)} alt={photo.label}/></a>
          <figcaption><a href={local(photo.path)} download={fileName(photo,materials.month)}>Save Image</a> <button type="button" onClick={()=>addPhoto(photo)}>Use photo on desk</button></figcaption>
        </figure>)}</div>
      </details>}
      {sheets.length>0&&<>
        <div className="jsp-selection-row">
          <span className="muted">{selected.length} of {sheets.length} selected</span>
          {mode==='multiple'&&<div><button type="button" onClick={()=>setSelected(sheets.map(s=>s.id))}>Select All</button><button type="button" onClick={()=>setSelected([])}>Clear Selection</button></div>}
        </div>
        <div className={'jsp-sheet-grid'+(view==='layers'?' jsp-compact-sheets':'')}>
          {sheets.map(sheet=><article className={'jsp-sheet'+(selected.includes(sheet.id)?' jsp-sheet-selected':'')} key={sheet.id}>
            <label><input type="checkbox" checked={selected.includes(sheet.id)} onChange={()=>toggle(sheet.id)}/> {sheet.label}</label>
            <a href={sheetUrl(sheet)} target="_blank" rel="noopener noreferrer" aria-label={'View '+sheet.label}><img src={sheetUrl(sheet)} alt={sheet.label+' preview'} loading="lazy"/></a>
            <a className="jsp-save-sheet" download={fileName(sheet,materials.month)} href={sheetUrl(sheet)}>Save {sheet.path.endsWith('.png')?'PNG':'Image'}</a><button className="jsp-sheet-use" type="button" onClick={()=>useSheet(sheet.id)}>Move / edit sheet</button>{extra.some(s=>s.id===sheet.id)&&<button type="button" onClick={()=>removeImport(sheet.id)}>Remove extra layer</button>}
          </article>)}
        </div>
      </>}
      {failed.length>0&&<p className="muted" role="status">Some previews could not load. Open the original source or printable PDF.</p>}
      {view==='layers'&&sheets.length>0&&<section className="jsp-layer-workspace" aria-label="Layered puzzle workspace">
        <div className="jsp-layer-title"><div><h4>Layer Workspace</h4><p className="muted">Drag the active sheet on the desk, or use the sliders and controls. Nothing is aligned for you.</p></div><button onClick={reset} type="button">Reset Layers</button></div>
        <div className="jsp-layer-layout">
          <div className={"jsp-canvas-frame"+(grid?" jsp-grid-on":"")}>
            <canvas width={SIZE} height={SIZE} ref={canvas} aria-label="Selected puzzle sheets layered on a white canvas" onPointerDown={beginDrag} onPointerMove={moveDrag} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} onLostPointerCapture={()=>{drag.current=null;}}/>
            {!selected.length&&<p className="jsp-empty-canvas">Select one or more sheets.</p>}
          </div>
          <div className="jsp-layer-controls">
            <label>Active Sheet<select aria-label="Active Sheet" value={activeId||''} onChange={e=>setActive(e.target.value)} disabled={!selected.length}>{selected.length===0?<option value="">No sheets selected</option>:sheets.filter(s=>selected.includes(s.id)).map(s=><option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
            {activeId&&<>
              <CanvasRange label="Opacity" value={layers[activeId].opacity} min={0} max={100} unit="%" onChange={opacity=>update(activeId,{opacity})}/>
              <CanvasRange label="Scale" value={layers[activeId].scale} min={20} max={200} unit="%" onChange={scale=>update(activeId,{scale})}/>
              <CanvasRange label="Rotation" value={layers[activeId].rotation} min={-180} max={180} unit="°" onChange={rotation=>update(activeId,{rotation})}/>
              <CanvasRange label="Horizontal Position" value={layers[activeId].x} min={-100} max={100} unit="%" onChange={x=>update(activeId,{x})}/>
              <CanvasRange label="Vertical Position" value={layers[activeId].y} min={-100} max={100} unit="%" onChange={y=>update(activeId,{y})}/>
            </>}
            <div className="jsp-manipulation"><button type="button" onClick={()=>setGrid(v=>!v)} aria-pressed={grid}>Grid</button><button type="button" disabled={!activeId} onClick={()=>update(activeId,{flipX:!layers[activeId].flipX})}>Flip horizontal</button><button type="button" disabled={!activeId} onClick={()=>update(activeId,{flipY:!layers[activeId].flipY})}>Flip vertical</button><button type="button" disabled={!activeId} onClick={()=>moveLayer(1)}>Bring forward</button><button type="button" disabled={!activeId} onClick={()=>moveLayer(-1)}>Send backward</button></div>{activeId&&<div className="jsp-color-controls"><span>Ink color</span><div>{["original",...Object.keys(palette)].map(t=><button key={t} type="button" className="jsp-ink-swatch" style={{"--ink":t==="original"?"#242a35":"rgb("+palette[t].join(",")+")"}} aria-label={"Ink "+t} title={t} aria-pressed={(layers[activeId].tint||"original")===t} onClick={()=>update(activeId,{tint:t})}>{t==="original"?"Original":t}</button>)}</div></div>}<label>Blend Mode<select aria-label="Blend Mode" value={blend} onChange={e=>setBlend(e.target.value)}><option value="multiply">Multiply (white paper blends)</option><option value="source-over">Normal (translucent)</option><option value="difference">Difference (compare)</option><option value="screen">Screen (lighten)</option></select></label>
            <div className="jsp-material-actions"><button type="button" onClick={saveOverlay} disabled={!loaded}>Save Layered PNG</button><button type="button" onClick={printLayer} disabled={!loaded}>Print Layered View</button></div>
          </div>
        </div>
      </section>}
      {notice&&<p role="status" className="muted">{notice}</p>}
      <p className="muted jsp-foot">Original materials by Jane Street. Preview images preserve the source sheets; the layer workspace belongs to this newspaper.</p>
    </div>
    {createPortal(<div className="jsp-print-target" aria-hidden="true">
      <div data-selection-print>{sheets.filter(s=>selected.includes(s.id)).map(s=><div className="jsp-print-page" key={s.id}><img src={local(s.path)} alt={s.label}/><p>Jane Street · {materials.title} · {materials.month} · {s.label}</p></div>)}</div>
      {printOverlay&&<div data-layer-print className="jsp-print-page"><img src={printOverlay} alt="Your layered puzzle workspace"/><p>Jane Street · {materials.title} · Layered view</p></div>}
    </div>,document.body)}
  </details>;
}
