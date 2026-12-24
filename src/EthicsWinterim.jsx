import GoogleMark from './GoogleMark.jsx';
import {createPortal} from 'react-dom'
import {Placement} from './CompactNavigation.jsx';
import React,{useEffect,useRef,useState} from 'react';
import {BookOpen,CalendarDays,Search,FileText,Heart,LayoutGrid,List,RefreshCw} from 'lucide-react';
import {pairRows,sharedLink,accountStorage,requireAccount,getAccountSnapshot,subscribeAccount,readEthicsResources} from './accountStorage.js';
import './ethicsWinterim.css';
import readerStyles from './ethicsWinterim.css?inline';
import './toolbelt/toolbelt.css';
import ExportShelf from './toolbelt/ExportShelf.jsx';
const AssignmentPDFEditor=React.lazy(()=>import('./toolbelt/Documents.jsx').then(m=>({default:m.PDFStudio})));
// Course Schedule from the Winterim 2027 ENGR 3040-OL1 & OL2 syllabus.
// Each row is its own assignment, including separate discussion posts and readings.
// The third entry is the old grouped checkbox index, used only for progress compatibility.
const dates=[
 ['2026-12-22',[
  ['1','Checklist',0],['1','Discussion 1 Class Profile',1],['2a','Discussion 2 Initial Post',2],['3a','Discussion 3 Initial Post',2]
 ]],
 ['2026-12-26',[
  ['2','Read Chapter 1',0],['2','Discussion 2',1],['3','Read Chapter 2',0],['3','Discussion 3',1],['3','Case Study 1 Prep',2]
 ]],
 ['2026-12-29',[
  ['4a','Discussion 4 Initial Post',0],['5a','Discussion 5 Initial Post',0]
 ]],
 ['2027-01-02',[
  ['4','Read Chapter 3, Sections 3.1 - 3.7',0],['4','Case Study 1/Discussion 4',1],['4','Individual Response 1 Draft',2],
  ['5','Read Chapter 3, Sections 3.8 - 3.12',0],['5','Case Study 1 Summary',3],['5','Discussion 5',4]
 ]],
 ['2027-01-05',[
  ['6a','Discussion 6 Initial Post',0],['7a','Discussion 7 Initial Post',0]
 ]],
 ['2027-01-09',[
  ['6','Read Chapter 4',0],['6','Discussion 6',1],['6','Individual Response 1 Final',2],['6','Final Research Topic',3],
  ['7','Read Chapter 5',0],['7','Scenario',4],['7','Discussion 7',5]
 ]],
 ['2027-01-12',[
  ['8a','Discussion 8 Initial Post',0]
 ]],
 ['2027-01-15',[
  ['8','Read Chapter 6',0],['8','Discussion 8',1],['8','Case Study 2',2],['9','Read Chapter 7.1-7.3, Chapter 8',0],
  ['9','Individual Response 2 Final',3],['9','Final Research Paper',4]
 ]]
];
const assignmentId=(date,task)=>date+':assignment:'+task[0]+':'+task[1];
const assignmentDone=(done,date,task)=>done[assignmentId(date,task)]??!!done[date+':'+task[2]];
const key='solafliy:ethics-winterim-2027';
const today=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const difference=(date,from)=>Math.round((Date.parse(date)-Date.parse(from))/86400000);
const nice=date=>new Date(date+'T12:00:00').toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});
function PdfReader(){
 const [win,pop]=useState(null),[pane,show]=useState(''),[blocked,warn]=useState(false)
 const filePicker=useRef(null),toolToggle=useRef(null),shell=useRef(null),reading=useRef(false)
 function closePane(){show('');toolToggle.current?.focus({preventScroll:true})}
 useEffect(()=>{
   if(!pane)return
   const host=win||window
   function esc(e){if(e.key==='Escape'){e.preventDefault();closePane()}}
   host.addEventListener('keydown',esc)
   return()=>host.removeEventListener('keydown',esc)
 },[win,pane])
 function detach(){
  const child=window.open('','_blank','popup,width=850,height=940,resizable=yes')
  if(!child){warn(true);return}
  warn(false);child.document.title='ENGR 3040 · Reader'
  const sheet=child.document.createElement('style')
  sheet.textContent='*{box-sizing:border-box}button,input{color:inherit}button{cursor:pointer}a{color:#abd9ed}'+readerStyles
  child.document.head.appendChild(sheet)
  child.document.body.style.cssText='padding:0;margin:0;overflow:hidden;background:#131f2d'
  child.addEventListener('pagehide',()=>pop(null),{once:true})
  pop(child)
 }
 useEffect(()=>{if(!win)return;const close=()=>{if(!win.closed)win.close()};window.addEventListener('pagehide',close);return()=>{window.removeEventListener('pagehide',close);close()}},[win])

 const [book,Book]=useState(''),[zoom,Zoom]=useState(1)
 const [loading,Loading]=useState(true),[attempt,retry]=useState(0),[count,progress]=useState(0);
 useEffect(()=>{
 let active=true
 sharedLink('book').then(x=>{if(active)Book(x)}).catch(()=>{})
 async function parts(query){
  for(let i=0;i<3&&active;i++){
   try{return await pairRows('paper_course_parts',query)}
   catch(e){if(i===2||[401,403].includes(e.status))throw e;await new Promise(ok=>setTimeout(ok,400*(i+1)))}
  }
 }
 async function openCourse(){
 Loading(true);progress(0);M('')
 try{
 const manifest=await parts('?select=part&order=part.asc')
 if(!active)return
 if(!manifest.length||manifest.some((row,i)=>row.part!==i))throw Error()
 const binary=new Array(manifest.length);let cursor=0,received=0
 async function worker(){
  while(active&&cursor<manifest.length){
   const start=cursor;cursor+=3;
   const rows=await parts('?select=body,part&order=part.asc&offset='+start+'&limit=3')
   if(!active)return
   if(rows.length!==Math.min(3,manifest.length-start))throw Error()
   rows.forEach((row,i)=>{if(row.part!==start+i||!row.body)throw Error();binary[row.part]=Uint8Array.from(atob(row.body),c=>c.charCodeAt(0))})
   received+=rows.length;progress(Math.floor(100*received/manifest.length))
  }
 }
 await Promise.all([worker(),worker(),worker()])
 if(active)await load(new File(binary,'Ethics, Technology, and Engineering.pdf',{type:'application/pdf'}))
 }catch{if(active)M('The private copy could not load. Retry or use the Drive preview below.')}
 finally{if(active)Loading(false)}
 }
 openCourse();return()=>{active=false}
 },[attempt])
 const [pdf,P]=useState(null),[name,N]=useState(''),[page,G]=useState(1),[q,Q]=useState(''),[hits,H]=useState([]),[outline,O]=useState([]),[message,M]=useState(''),[busy,B]=useState(false);
 const canvas=useRef(null),docRef=useRef(null),gen=useRef(0),searchGen=useRef(0);
 useEffect(()=>()=>{gen.current++;searchGen.current++;docRef.current?.destroy()},[]);
 async function load(file){if(!file)return;if(file.size>150*1024*1024){M('Choose a PDF under 150 MB.');return;}const g=++gen.current;searchGen.current++;B(true);M('Opening PDF…');H([]);O([]);P(null);await docRef.current?.destroy();docRef.current=null;try{const lib=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');lib.GlobalWorkerOptions.workerSrc=worker.default;const d=await lib.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise;if(g!==gen.current){d.destroy();return;}docRef.current=d;P(d);N(file.name);G(1);const list=await d.getOutline();if(g===gen.current)O(list||[]);M('Ready to search.');}catch{if(g===gen.current)M('Unable to open this PDF. Check that it is a valid, unlocked PDF.');}finally{if(g===gen.current)B(false)}}
 // PDF.js registers embedded fonts in the opener. Paint there even for a portal.
 useEffect(()=>{
   const target=canvas.current
   if(!pdf||!target)return
   delete target.dataset.rendered
   let live=true,task
   pdf.getPage(page).then(async p=>{
     if(!live)return
     const size=p.getViewport({scale:1})
     const viewport=p.getViewport({scale:Math.min(2.4,Math.sqrt(8000000/(size.width*size.height)))})
     const buffer=document.createElement('canvas')
     buffer.width=Math.ceil(viewport.width)
     buffer.height=Math.ceil(viewport.height)
     task=p.render({canvasContext:buffer.getContext('2d'),viewport})
     await task.promise
     if(!live||canvas.current!==target)return
     target.width=buffer.width
     target.height=buffer.height
     target.getContext('2d').drawImage(buffer,0,0)
     target.dataset.rendered=String(page)
   }).catch(()=>{if(live)M('This page could not be drawn. Try reloading the textbook.')})
   return()=>{live=false;task?.cancel()}
 },[pdf,page,win])
 async function search(){if(!pdf||!q.trim())return;const s=++searchGen.current,term=q.toLowerCase().trim().replace(/\s+/g,' ');
 const direct=term.match(/^(?:(pdf|printed)\s+)?(?:page\s*|p\.?\s*)?(\d+)$/)
 if(direct){const n=Number(direct[2])+(direct[1]==='printed'&&pdf.numPages===378?14:0);if(n>0&&n<=pdf.numPages){H([]);G(n);M('PDF page '+n)}else M('Page outside this book.');return}
 const chapter=term.match(/^(?:read\s+)?(?:chapter|ch\.?|section)\s*(\d+(?:\.\d+)*)(?:\s*[-–].*)?$/)
 if(chapter){const flatten=items=>items.flatMap(x=>[x,...flatten(x.items||[])]);const item=flatten(outline).find(x=>x.title.trim().startsWith(chapter[1]+' '));if(item){H([]);await jump(item);M(item.title);return}}
 B(true);H([]);let matches=[],textPages=0;try{for(let i=1;i<=pdf.numPages;i++){const p=await pdf.getPage(i),txt=(await p.getTextContent()).items.map(x=>x.str||'').join(' ').replace(/\s+/g,' ');if(s!==searchGen.current)return;if(txt.trim())textPages++;let idx=txt.toLowerCase().indexOf(term);if(idx>=0){if(!matches.length)show("hits");matches.push({page:i,excerpt:txt.slice(Math.max(0,idx-45),idx+term.length+65)});H([...matches]);}}M(textPages?matches.length+' matching pages.':'No selectable text found. A scanned PDF needs OCR first.')}catch{if(s===searchGen.current)M('Search interrupted.')}finally{if(s===searchGen.current)B(false)}}
 async function jump(item){try{const dest=typeof item.dest==='string'?await pdf.getDestination(item.dest):item.dest;if(dest){const n=typeof dest[0]==='number'?dest[0]:await pdf.getPageIndex(dest[0]);G(n+1)}}catch{M('That chapter destination is unavailable.')}}
 const chapters=(items,depth=0)=>items.flatMap((item,i)=>[<button key={depth+'-'+i+'-'+item.title} onClick={()=>jump(item)}>{item.title.trim().replace(/\s+/g,' ')}</button>,...chapters(item.items||[],depth+1)]);
 useEffect(()=>{
  if(win||!pdf||!shell.current)return
  const el=shell.current,nav=document.querySelector('.cam-topic-nav')
  function measure(){el.style.setProperty('--reader-top',((nav?.getBoundingClientRect().height||0)+12)+'px')}
  measure();const obs=new ResizeObserver(measure);if(nav)obs.observe(nav)
  function align(){
   const top=el.getBoundingClientRect().top
   const target=(nav?.getBoundingClientRect().height||0)+12
   window.scrollBy({top:top-target,behavior:'instant'})
   const offset=Math.max(target,Math.ceil(el.getBoundingClientRect().top))
   el.style.setProperty('--reader-top',offset+'px')
  }
  const id=reading.current?requestAnimationFrame(align):0
  return()=>{obs.disconnect();cancelAnimationFrame(id)}
 },[win,pdf,pane])
 const reader=<section onFocusCapture={()=>{reading.current=true}} ref={shell} className="book-shell" data-ready={!!pdf} data-window={!!win} aria-label="Textbook Reader">
 <div className="book-bar">
 <div className="reader-title"><BookOpen size={16}/><strong>ENGR 3040</strong></div>
 {pdf&&<><form className="ethics-search" onSubmit={e=>{e.preventDefault();show('');search()}}><input aria-label="Search book" placeholder="Ford Pinto, chapter 3, page 102…" value={q} onChange={e=>Q(e.target.value)}/><button disabled={busy||!q.trim()}>Search</button></form>
 <div className="reader-turn"><button aria-label="Previous Page" disabled={page<=1} onClick={()=>G(page-1)}>‹</button>
 <input type="number" key={page} aria-label="Page" min="1" max={pdf.numPages} defaultValue={page} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}} onBlur={e=>{const n=Number(e.target.value);if(Number.isInteger(n)&&n>0&&n<=pdf.numPages)G(n);else e.target.value=page}}/> / {pdf.numPages}
 <button aria-label="Next Page" disabled={page>=pdf.numPages} onClick={()=>G(page+1)}>›</button></div>
 <div className="book-zoom"><button aria-label="Zoom Out" onClick={()=>Zoom(v=>Math.max(1,v-.25))}>−</button><button onClick={()=>Zoom(1)}>{zoom===1?'Fit Page':Math.round(zoom*100)+'%'}</button><button aria-label="Zoom In" onClick={()=>Zoom(v=>Math.min(4,v+.25))}>+</button></div></>}
 <button ref={toolToggle} aria-expanded={pane==='tools'} onClick={()=>show(pane==='tools'?'':'tools')}>Chapters &amp; Tools</button>
 {pdf&&<button className="reader-glow" onClick={()=>win?(window.focus(),pop(null)):detach()}>{win?'Return to Main Tab':'Pop Out'}</button>}
 </div>
 {blocked&&<small>Allow pop-ups for this site and try again.</small>}
 {pane==='tools'&&<div className="reader-pane tools-list"><button className="leave-tools reader-glow" aria-label="Close Tools" onClick={closePane}>Close Tools <kbd>Esc</kbd></button> <strong>{name}</strong>
 {pdf?.numPages===378&&<><p>Try a keyword, chapter, section, PDF page, or printed page. </p>
 {[[81,'Ford Pinto'],[102,'Utilitarian Analysis'],[109,'Kant’s Analysis']].map(([n,label])=><button key={n} onClick={()=>{G(n);show('')}}>{label}</button>)}</>}
 <div className="reader-files"><button onClick={()=>filePicker.current?.click()}>Choose Another PDF</button><input hidden ref={filePicker} type="file" accept="application/pdf,.pdf" onChange={e=>{const f=e.target.files[0];if(f){show('');load(f)}}}/>
 <button onClick={()=>{show('');retry(v=>v+1)}}>Reload Textbook</button></div>
 <div className="reader-index" onClick={()=>show('')}>{chapters(outline)}</div></div>}
 {loading&&!pdf&&<p role="status">Opening your course textbook… {count}%</p>}
 {!pdf&&!loading&&<div><button onClick={()=>retry(v=>v+1)}>Reload Textbook</button>{book&&<><a href={book.replace('/preview','/view')} target="_blank" rel="noreferrer">Open in Drive</a><iframe title="ENGR 3040 textbook" src={book} style={{width:'100%',height:'58dvh',border:0}} allowFullScreen/></>}</div>}
 {pdf&&<div className="page-space"><canvas className="ethics-page" ref={canvas} aria-label={'Textbook page '+page} style={{maxWidth:zoom*100+'%',maxHeight:zoom*100+'%'}}/></div>}
 <div className="reader-status"><span role="status">{message}</span>{hits.length>0&&<button onClick={()=>show(pane==='hits'?'':'hits')}>Results · {hits.length}</button>}</div>
 {hits.length>0&&pane==='hits'&&<div className="reader-pane ethics-results"><button className="reader-glow" onClick={()=>show('')}>Close Results</button>{hits.map(h=><button key={h.page} onClick={()=>{G(h.page);show('')}}><strong>Page {h.page}</strong> {h.excerpt}</button>)}</div>}
 </section>
 return win?<><button className="reader-glow" onClick={()=>pop(null)}>Return Reader to This Tab</button>{createPortal(reader,win.document.body)}</>:reader

}
function CourseArchive({folder,note}){
 const [show,setShow]=useState(false),[reload,setReload]=useState(0),[view,setView]=useState('list');
 let url,id;try{url=new URL(folder);if(url.origin!=='https://drive.google.com')return null;id=/^\/drive\/folders\/([A-Za-z0-9_-]+)\/?$/.exec(url.pathname)?.[1];if(!id)return null}catch{return null}
 const preview='https://drive.google.com/embeddedfolderview?id='+encodeURIComponent(id)+'#'+view;
 return <section className="ethics-course-archive" aria-label="Ti's course archive">
  <h3><FileText size={17} aria-hidden="true"/> My ENGR 3040 archive</h3>
  <p className="ethics-archive-reflection" style={{whiteSpace:"pre-line"}}>{note}</p>
  <div className="ethics-archive-actions"><a href={url.href} target="_blank" rel="noreferrer">Open Google Drive / request access</a><button type="button" aria-expanded={show} onClick={()=>setShow(v=>!v)}>{show?'Hide folder preview':'Browse folder preview'}</button></div>
  <p className="ethics-archive-help">Request access using your Google account if needed. The preview uses Google's own folder viewer. If it cannot display the private folder, open it directly in Drive.</p>
  {show&&<><div className="ethics-archive-toolbar">
   <div className="ethics-archive-views" role="group" aria-label="Folder layout"><button type="button" aria-pressed={view==='grid'} onClick={()=>setView('grid')}><LayoutGrid size={16} aria-hidden="true"/> Icons</button><button type="button" aria-pressed={view==='list'} onClick={()=>setView('list')}><List size={16} aria-hidden="true"/> Details / list</button></div>
   <button type="button" onClick={()=>setReload(v=>v+1)}><RefreshCw size={15} aria-hidden="true"/> Refresh</button></div>
   <p className="ethics-archive-help">{view==='list'?'Details view shows the names and date column provided by Drive. Open Drive to see exact last-modified dates if they are not shown here.':'Icons view shows folder and file thumbnails. Switch to Details / list to review dates.'}</p>
   <iframe key={view+':'+reload} className="ethics-archive-frame" title={'Google Drive course archive '+(view==='list'?'details':'icons')} src={preview} loading="lazy" referrerPolicy="no-referrer"/>
  </>}
 </section>;
}
export default function EthicsWinterim(){
 const [selected,pick]=useState(null);const [editorOpen,setEditorOpen]=useState(false);const [day,D]=useState(today),[done,C]=useState(()=>{try{return JSON.parse(accountStorage.getItem(key)||'{}')}catch{return {}}}),[resourceState,R]=useState(null),[error,E]=useState('');
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot),owner=auth.state==='signed-in'&&!auth.diningOnly?auth.user?.id:null;
 const resources=resourceState?.owner===owner?resourceState?.data:null;
 useEffect(()=>{const timer=setInterval(()=>D(today()),60000);return()=>clearInterval(timer)},[]);
 useEffect(()=>{let active=true;R(null);if(owner)readEthicsResources().then(r=>{if(active)R({owner,data:r})}).catch(()=>{});return()=>{active=false}},[owner]);
 const left=Math.max(0,difference('2027-01-15',day)),spring=Math.max(0,difference('2027-01-19',day)),start='2026-12-21';
 async function check(date,task){const id=assignmentId(date,task);const next={...done,[id]:!assignmentDone(done,date,task)};if(await accountStorage.setItem(key,JSON.stringify(next))){C(next);E('')}else E('Could not save progress. Try again.')}
 if(!owner)return <section className="panel"><h2>Engineering Ethics</h2><p>Sign in with your approved account to open the private course desk.</p><button onClick={()=>requireAccount()}><GoogleMark/>Sign in</button></section>;
 return <div className="ethics-desk"><header><small>UCCS · Winterim 2027 · OL1 / OL2 combined</small><h2>ENGR 3040 · Engineering Ethics</h2><p>December 21 to January 15 · Spring semester begins January 19</p></header><div className="winter-plan"><div>{resources?.note&&<section className="ethics-card ethics-note"><Heart size={19}/><p>{resources.note}</p></section>}<p>My favorite case study was the Ford Pinto. Love, Ti.</p><button className="go-read" onClick={()=>document.querySelector('.book-shell')?.scrollIntoView({block:'start'})}>Read Textbook</button></div><div><div className="ethics-calendar">{Array.from({length:30},(_,i)=>{const d=new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10),event=dates.find(x=>x[0]===d);return <button key={d} disabled={!event} aria-label={nice(d)} aria-pressed={selected===d} onClick={()=>pick(selected===d?null:d)} data-today={d===day} data-due={!!event} data-spring={d==='2027-01-19'}><small>{nice(d).split(',')[0]}</small><strong>{Number(d.slice(-2))}</strong><span>{d==='2027-01-15'?'Due · End':event?'Due':d==='2027-01-19'?'Spring':''}</span></button>})}</div></div></div><div className="ethics-agenda">{dates.filter(([d])=>selected?d===selected:d===(dates.find(([date])=>date>=day)||dates.at(-1))[0]).map(([d,t])=><details key={d} open><summary>{nice(d)} · {t.length} items</summary>{t.map(task=><label key={assignmentId(d,task)}><input type="checkbox" checked={assignmentDone(done,d,task)} onChange={()=>check(d,task)}/><span>{task[1]} <small style={{fontSize:'11px',opacity:.8,marginLeft:6}}>Module {task[0]}</small></span></label>)}</details>)}</div>{error&&<p role="alert">{error}</p>}<a href="https://canvas.uccs.edu/" target="_blank" rel="noreferrer">Open Canvas</a><details><summary>All Assignments</summary>{dates.map(([d,t])=><button key={d} onClick={()=>pick(d)}>{nice(d)} · {t.length} Tasks</button>)}</details><details><summary>Course Dates and Tab Settings</summary><Placement/><div className="ethics-counts"><div><strong>{left}</strong><span>Days until Winterim ends</span></div><div><strong>{spring}</strong><span>Days until spring begins</span></div><div><strong>3</strong><span>Full days between courses</span></div></div><progress value={Math.max(0,Math.min(26,difference(day,start)+1))} max="26" aria-label="Winterim course progress"/></details><details><summary>Course Resources</summary><p><strong>Ethics, Technology, and Engineering: An Introduction</strong><br/>Ibo van de Poel and Lambèr Royakkers · First edition, 2011 · ISBN 9781444330953. Same edition as Fall 2021.</p><p>A case study examines a real situation, stakeholders, ethical tradeoffs, and consequences. For each reading, identify the decision, affected people, obligations, alternatives, and your reasoning.</p>{resources?.guide&&<p><a href={resources.guide} target="_blank" rel="noreferrer">Original study guide and case-study worksheet</a></p>}{resources?.folder&&<a href={resources.folder} target="_blank" rel="noreferrer">Shared study resources folder</a>}{resources?.archive_folder&&<CourseArchive key={resources.archive_folder} folder={resources.archive_folder} note={resources.archive_note}/>}<p>Use original notes and study templates for preparation, not previous graded submissions.</p></details><details className="ethics-card" onToggle={e=>setEditorOpen(e.currentTarget.open)}><summary><strong>PDF assignment editor & export</strong></summary><p>Open an authorized assignment PDF to edit visible text, fill fields, annotate, sign, or export. Files stay in this browser unless you choose to save or share them.</p>{editorOpen&&<React.Suspense fallback={<p role="status">Opening PDF editor…</p>}><AssignmentPDFEditor/><ExportShelf workspace="ethics-pdf"/></React.Suspense>}</details><PdfReader/></div>
}

