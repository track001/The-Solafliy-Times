import React,{useEffect,useRef,useState} from 'react'
import {BookOpen, Star, Check, ListChecks, CalendarDays, LockKeyhole, Users, ChevronLeft, ChevronRight, X, Newspaper, PanelsTopLeft} from 'lucide-react'
import {boardCall,accountStorage,getAccountSnapshot,firstVisitOwner} from './accountStorage.js'
import './ReaderTour.css'

const key='solafliy:reader-tour-v1'
const steps=[
 ['#ffd993','The Solafliy Times','A paper for you, Cam','I made this for the things you love and the little things we keep track of together. Pick a story, try a puzzle, or just see what’s new.','A quick look around · 7 stops'],
 ['#a9dfca','Your shortcuts','Make the front page yours','Open Customize tabs, choose up to six favorites, then press Save favorites. Use More to find sections you left off the bar.','Try keeping Chess and Speedcubing up front.'],
 ['#bcd6ff','Reading','Keep the good ones','Star a story to find it later in My Desk. Open Think it through and take a guess before revealing the answer.','Why it matters gives you the context behind the headline.'],
 ['#dec5ff','Practice','A backup for Chess.com','If Chess.com is down, open Chess, then Chess lab & game review. Paste a PGN or enter the moves by hand to review a position.','PGN is a text copy of a game. You can save one from Chess.com ahead of time.'],
 ['#ffd49d','My Desk','Yours and ours','Your saved stories stay on your desk. Our grocery list is shared. When you plan a meal, choose Save to both desks if you want us both to see it.','Look for the sharing option before you save.'],
 ['#a9dfca','Whiteboard','Leave me a sketch','Open Whiteboard in my paper, draw something, and choose Post to gallery. Add a note if you like. Anyone signed in can see it.','For a private sketch, use Save to gallery instead.'],
 ['#ffd993','Help','Tell me what you think','Open Help to send me a bug, an idea, or a question. When you see a new reply, open Help and tap the message to read it.','You can take this tour again from Help anytime.']
]
function Night(){
 return <svg viewBox="0 0 520 160" className="st-night" aria-hidden="true">
  <defs>
   <linearGradient id="st-sky" x2="0" y2="1"><stop stopColor="#10192e"/><stop offset="1" stopColor="#567479"/></linearGradient>
   <radialGradient id="st-light"><stop stopColor="#ffc476" stopOpacity=".48"/><stop offset="1" stopColor="#ffd18a" stopOpacity="0"/></radialGradient>
  </defs>
  <path fill="url(#st-sky)" d="M0 0h520v160H0z"/>
  <circle cx="379" cy="55" r="83" fill="url(#st-light)"/><circle cx="379" cy="55" r="29" fill="#ffe9ba"/>
  <path d="M0 91Q70 38 151 86T302 88Q355 57 405 75T520 64V160H0Z" fill="#385166"/>
  <path d="M0 64Q68 104 136 90T288 116Q365 58 520 87V160H0Z" fill="#243d48"/>
  <path d="M0 125Q145 114 308 125T520 107V160H0Z" fill="#132331"/>
  <path d="M0 126H520M0 130H520" stroke="#7e9587"/>
  {[65,225,450].map(x=><g key={x} stroke="#13212e" strokeWidth="2"><path d={'M'+x+' 126v-60m-6 5h12'}/></g>)}
  <path d="M0 76Q35 76 65 70Q145 89 225 70Q340 92 450 70Q488 79 520 76" stroke="#142433" fill="none"/>
  {[0,1,2].map(i=><g key={i} transform={'translate('+(108+i*91)+',97)'}><rect width="89" height="28" rx="5" fill="#b75141"/><rect y="3" width="89" height="16" fill="#eac28b"/>{[6,19,32,45,58,71].map(x=><rect key={x} x={x} y="5" width="10" height="11" rx="1" fill="#fff0b3" stroke="#6b443c"/>)}</g>)}
  {[0,1].map(i=><g key={i} transform={'translate('+(165+i*28)+' 96) scale('+(i?1:.83)+')'}><path d="M-13 -11Q-7 -8 1 -11L8 -11Q13 0 2 0H-3Q-11 0 -13 -11Z" fill="#ffda75"/><circle cx="5" cy="-14" r="6.7" fill="#ffe693"/><path d="M10 -15L17 -13L10 -11Z" fill="#ff924f"/><circle cx="7" cy="-15.5" r="1.25" fill="#31212b"/><path d="M-8 -8Q-1 -11 2 -6Q-4 -1 -8 -8" fill="#f6b448"/></g>)}
  <circle cx="380" cy="114" r="24" fill="url(#st-light)"/><circle cx="380" cy="114" r="3" fill="#fffadc"/>
  {Array.from({length:35},(_,i)=><circle key={i} cx={i*193%515} cy={i*47%68+5} r={i%4===0?1.5:.8} fill="#fff4cb" opacity=".8"/>)}
  <path d="M0 126Q128 145 243 141T520 122V160H0Z" fill="#0e1923"/>
 </svg>
}
function Illustration({page}){
 if(!page)return <Night/>
 const rows=[
  null,
  [[PanelsTopLeft,'Customize tabs'],[Check,'Chess'],[Check,'Speedcubing']],
  [[Newspaper,'A story worth saving'],[Star,'Starred'],[BookOpen,'My Desk']],
  [[BookOpen,'Chess lab & game review'],[ListChecks,'Choose a move'],[Check,'Review']],
  [[LockKeyhole,'My saved stories'],[Users,'Our grocery list'],[CalendarDays,'Our meals']],
  [[PanelsTopLeft,'Whiteboard'],[LockKeyhole,'Save to gallery'],[Users,'Post to gallery']],
  [[BookOpen,'Help & feedback'],[Check,'Send feedback'],[Star,'Read replies']]
 ][page]
 return <div className="st-scene" aria-hidden="true">{rows.map(([Icon,label],i)=><span key={label}><Icon size={i?17:22} fill={Icon===Star?'currentColor':'none'}/>{label}</span>)}</div>
}

export default function ReaderTour({replay,onEnd}){
 const owner=getAccountSnapshot().user?.id
 const [mode,setMode]=useState(()=>{
  if(new URLSearchParams(window.location.search).get('tour')==='preview')return 'preview'
  return owner && firstVisitOwner===owner && !accountStorage.getItem(key) ? 'first' : ''
 })
 const [page,setPage]=useState(0)
 const modal=useRef(null)
 const [marks,setMarks]=useState(null)
 const active=replay?'replay':mode
 useEffect(()=>{
  if(!active||!owner)return
  let live=true
  boardCall('signoff').then(r=>{if(live&&r?.signature&&getAccountSnapshot().user?.id===owner)setMarks(r)}).catch(()=>{})
  return()=>{live=false}
 },[active,owner])
 const [color,section,title,body,hint]=steps[page]
 useEffect(()=>{
  if(!active)return
  const dialog=modal.current
  dialog.showModal()
  return ()=>dialog.close()
 },[active])
 if(!active)return null
 function dismiss(){
  if(active==='first'&&owner&&getAccountSnapshot().user?.id===owner)void accountStorage.setItem(key,'seen')
  if(mode==='preview'){
   const url=new URL(location.href)
   url.searchParams.delete('tour')
   history.replaceState(history.state,'',url)
  }
  setPage(0);setMode('');onEnd()
 }
 function step(delta){if(page===1&&delta===-1)modal.current?.querySelector(".st-next")?.focus();setPage(i=>Math.max(0,Math.min(i+delta,steps.length-1)))}
 return <dialog className="sol-tour" ref={modal} aria-label="Newspaper tour" style={{'--tour-color':color}}
  onCancel={e=>{e.preventDefault();dismiss()}}
  onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="st-top"><span>{active==='preview'?'Preview · ':''}{section}</span><button type="button" onClick={dismiss}>Skip tour <X size={15}/></button></div>
  {page!==6&&<Illustration page={page}/>}
  <div className="st-copy" aria-live="polite" aria-atomic="true"><small>{page+1} of {steps.length}</small><h2>{title}</h2><p>{body}</p><p className="st-hint">{hint}</p></div>
  {page===6&&(marks?<div className="st-sign"><img src={marks.avatar} alt="Ti"/><span><img src={marks.signature} alt="Tiana Schwarz"/></span><span><img src={marks.heart} alt="Hand-drawn heart"/></span></div>:<p className="st-by">Made for you by Ti</p>)}
  <div className="st-controls"><button type="button" disabled={!page} onClick={()=>step(-1)}><ChevronLeft size={16}/>Back</button>
   <div className="st-dots" aria-hidden="true">{steps.map((s,i)=><i key={s[1]} data-current={i===page}/>)}</div>
   <button type="button" className="st-next" onClick={()=>page===steps.length-1?dismiss():step(1)}>{page===steps.length-1?(active==='preview'?'Close preview':'Finish'):'Next'}<ChevronRight size={16}/></button>
  </div>
 </dialog>
}
