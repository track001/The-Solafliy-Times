import React,{useEffect,useRef,useState} from 'react'
import {ChevronLeft, ChevronRight, X} from 'lucide-react'
import Illustration from './TourIllustrations.jsx'
import {boardCall,accountStorage,getAccountSnapshot,firstVisitOwner,signIn} from './accountStorage.js'
import './ReaderTour.css'

const key='solafliy:reader-tour-v1'
const previewIntent='solafliy:tour-preview-intent'
function pendingPreview(){try{const at=Number(sessionStorage.getItem(previewIntent));return at>0&&Date.now()-at<15*60*1000}catch{return false}}
const steps=[
 ['#ffd993','The Solafliy Times','A paper for you!','I made this for the things you love and the little things we keep track of together. Pick a story, try a puzzle, or just see what’s new.','A quick look around · 7 stops'],
 ['#a9dfca','Your shortcuts','Customize tabs','Open Customize tabs, choose up to six favorites, then press Save favorites. Use More to find sections you left off the bar.','Try keeping Chess and Speedcubing up front.'],
 ['#bcd6ff','Reading','Keep the good ones','Star a story to find it later in My Desk. Open Think it through and take a guess before revealing the answer.','Why it matters gives you the context behind the headline.'],
 ['#dec5ff','Practice','A backup for Chess.com','If Chess.com is down, open Chess, then Chess lab & game review. Import a game from Chess.com or enter the moves by hand to review a position.','PGN (Portable Game Notation) is the text record of a chess game. Copy it from Chess.com and paste it into the lab.'],
 ['#ffd49d','My Desk','Yours and ours','Your saved stories are private. Our grocery list and shared meal plans are part of partner sharing, a limited-edition feature just for us.','Choose Save to both desks when planning a meal together.'],
 ['#a9dfca','Whiteboard','Leave each other a sketch','We can leave each other drawings on either newspaper. Open Whiteboard, draw something, and choose Post to gallery. Add a note if you like.','Anyone signed in can see posted sketches. Use Save to gallery to keep a sketch private.'],
 ['#ffd993','Help','Tell me what you think','Open Help to send me a bug, an idea, or a question. When you see a new reply, open Help and tap the message to read it.','After the tour, open Explore the newspaper on Feed or Explore features in Help to find The Garage, Jane Street, Learning, and Toolbelt. Replay this tour anytime from Help.']
]
export default function ReaderTour({replay,onEnd}){
 const owner=getAccountSnapshot().user?.id
 const [mode,setMode]=useState(()=>{
  if(new URLSearchParams(window.location.search).get('tour')==='preview'||pendingPreview())return 'preview'
  return owner && firstVisitOwner===owner && !accountStorage.getItem(key) ? 'first' : ''
 })
 const [page,setPage]=useState(0)
 const modal=useRef(null)
 const [marks,setMarks]=useState(null)
 const active=mode==='preview'?'preview':replay?'replay':mode
 const [signoffState,setSignoffState]=useState('loading')
 useEffect(()=>{if(mode==='preview'){try{sessionStorage.removeItem(previewIntent)}catch{}}},[mode])
 function previewSignIn(){try{sessionStorage.setItem(previewIntent,String(Date.now()))}catch{return}void signIn()}
 useEffect(()=>{
  setMarks(null);setSignoffState(owner?'loading':'signed-out')
  if(!active||!owner)return
  let live=true
  boardCall('signoff').then(r=>{if(live&&getAccountSnapshot().user?.id===owner){if(r?.avatar&&r?.signature&&r?.heart){setMarks(r);setSignoffState('ready')}else setSignoffState('unavailable')}}).catch(()=>{if(live)setSignoffState('unavailable')})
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
  try{sessionStorage.removeItem(previewIntent)}catch{}
  setPage(0);setMode('');onEnd()
 }
 function step(delta){if(page===1&&delta===-1)modal.current?.querySelector(".st-next")?.focus();setPage(i=>Math.max(0,Math.min(i+delta,steps.length-1)))}
 return <dialog className="sol-tour" data-page={page} ref={modal} aria-label="Newspaper tour" style={{'--tour-color':color}}
  onCancel={e=>{e.preventDefault();dismiss()}}
  onKeyDown={e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  <div className="st-top"><span>{active==='preview'?'Preview · ':''}{section}</span><button type="button" onClick={dismiss}>Skip tour <X size={15}/></button></div>
  <Illustration page={page} sketch={marks?.sketch}/>
  <div className="st-copy" aria-live="polite" aria-atomic="true"><small>{page+1} of {steps.length}</small><h2>{title}</h2><p>{body}</p><p className="st-hint">{hint}</p>{page===5&&marks?.sketch&&<p className="st-sketch-caption">The first sketch I saved to my gallery.</p>}</div>
  {page===6&&(marks?<div className="st-letter" aria-label="A handwritten love note from Ti">
  <div className="st-stationery"/><img className="st-portrait" src={marks.avatar} alt="Ti"/>
  <div className="st-vellum"/>
  <div className="st-signature"><img src={marks.signature} alt="Tiana Schwarz"/></div>
  <div className="st-heart"><img src={marks.heart} alt="Hand-drawn heart"/></div>
  <svg className="st-ink-filter" width="0" height="0" aria-hidden="true"><filter id="st-ink-only" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.333 -.333 -.334 0 1"/></filter></svg>
 </div>:active==='preview'?<div className="st-preview-private">
   <div className="st-letter st-letter-placeholder" aria-label="Handwritten letter layout, private artwork hidden"><div className="st-stationery"/><div className="st-portrait st-portrait-placeholder">Ti</div><div className="st-vellum"/><div className="st-preview-script">With love, Ti</div><span className="st-preview-heart">♡</span></div>
   <p>{signoffState==='loading'?'Loading your private handwritten letter…':owner?'The personal letter is only available to authorized partners.':'Sign in with your own authorized account to see the original photo, signature, heart, and sketch.'}</p>
   {!owner&&<button type="button" className="st-preview-login" onClick={previewSignIn}>Sign in for private preview</button>}
  </div>:<p className="st-by">Made for you by Ti</p>)}
  <div className="st-controls"><button type="button" disabled={!page} onClick={()=>step(-1)}><ChevronLeft size={16}/>Back</button>
   <div className="st-dots" aria-hidden="true">{steps.map((s,i)=><i key={s[1]} data-current={i===page}/>)}</div>
   <button type="button" className="st-next" onClick={()=>page===steps.length-1?dismiss():step(1)}>{page===steps.length-1?(active==='preview'?'Close preview':'Finish'):'Next'}<ChevronRight size={16}/></button>
  </div>
 </dialog>
}
