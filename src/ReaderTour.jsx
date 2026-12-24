import GoogleMark from './GoogleMark.jsx';
import React,{useEffect,useRef,useState} from 'react'
import {ChevronLeft, ChevronRight, X} from 'lucide-react'
import Illustration from './TourIllustrations.jsx'
import {boardCall,accountStorage,getAccountSnapshot,firstVisitOwner,signIn,returningTour,returningFromOAuth} from './accountStorage.js'
import './ReaderTour.css'

const key='solafliy:reader-tour-v1'
const steps=[
 ['#ffd993','The Solafliy Times','A paper for you!','I made this for the things you love and the little things we keep track of together. Pick a story, try a puzzle, or just see what’s new.','A quick look around · 7 stops'],
 ['#a9dfca','Your shortcuts','Customize tabs','Open Customize tabs, choose up to six favorites, then press Save favorites. Use More to find sections you left off the bar.','Try keeping Chess and Speedcubing up front.'],
 ['#bcd6ff','Reading','Keep the good ones','Star a story to find it later in My Desk. Open Think it through and take a guess before revealing the answer.','Why it matters gives you the context behind the headline.'],
 ['#dec5ff','Practice','A backup for Chess.com','If Chess.com is down, open Chess, then Chess lab & game review. Import a game from Chess.com or enter the moves by hand to review a position.','PGN (Portable Game Notation) is the text record of a chess game. Copy it from Chess.com and paste it into the lab.'],
 ['#ffd49d','My Desk','Yours and ours','Your saved stories are private. Our grocery list and shared meal plans are part of partner sharing, a limited feature.','Choose Save to both desks when planning a meal together.'],
 ['#a9dfca','Whiteboard','Leave each other a sketch','We can leave each other drawings on either newspaper. Open Whiteboard, draw something, and choose Post to gallery. Add a note if you like.','Anyone signed in can see posted sketches. Use Save to gallery to keep a sketch private.'],
 ['#ffd993','Help','Tell me what you think','Open Help to send me a bug, an idea, or a question. When you see a new reply, open Help and tap the message to read it.','After the tour, open Explore the newspaper on Feed or Explore features in Help to find The Garage, Jane Street, Learning, and Toolbelt. Replay this tour anytime from Help.']
]
const general=[...steps]
general[0]=['#ffd993','The Solafliy Times','Welcome to the newspaper','Start on Feed for today’s stories. Use the tabs to explore topics, practice a skill, or find a tool.','A quick look around · 7 stops']
general[4]=['#ffd49d','My Desk','Find your saved stories','Sign in and star an article. Open My Desk to find it again, even after the front page changes.','Use the search box in My Desk to narrow the list.']
general[5]=['#a9dfca','Whiteboard','Save a sketch','Open Whiteboard and draw. Choose Save to gallery to keep your sketch private.','Post to gallery makes a drawing visible to signed-in readers.']
general[6]=['#ffd993','Help','Find your way back','Open Help to send a question, report a bug, or read a reply.','Choose Replay newspaper tour in Help to walk through these steps again.']

export default function ReaderTour({replay,onEnd}){
 const user=getAccountSnapshot().user
 const owner=user?.id
 const [mode,setMode]=useState(()=>{
  const entry=returningTour||new URLSearchParams(location.search).get('tour')
  if(entry==='preview')return entry
  if(owner&&accountStorage.getItem(key))return ''
  if(entry==='gift')return entry
  return owner&&firstVisitOwner===owner?'first':''
 })
 const [page,setPage]=useState(0)
 const modal=useRef(null)
 const active=mode||(replay?'replay':'')
 const entry=mode==='preview'||mode==='gift'
 const [started,start]=useState(!!(owner&&returningTour&&returningFromOAuth))
 const [busy,setBusy]=useState(false)
 const [failed,fail]=useState(!!returningTour&&!started)
 const [result,setResult]=useState(null)
 const [attempt,retry]=useState(0)
 const welcome=entry&&!started
 const loading=owner&&!welcome&&!result
 const blocked=entry&&result?.error
 const cover=welcome||loading||blocked
 const marks=result?.marks
 useEffect(()=>{
  // A bookmarked gift becomes an ordinary newspaper visit after the first successful opening.
  if(!mode&&owner&&accountStorage.getItem(key)&&new URLSearchParams(location.search).get('tour')==='gift'){
   const url=new URL(location.href)
   url.searchParams.delete('tour')
   history.replaceState(history.state,'',url)
  }
 },[mode,owner])
 useEffect(()=>{
  if((active==='first'||active==='gift')&&owner&&!cover&&!result?.error&&getAccountSnapshot().user?.id===owner)
   void accountStorage.setItem(key,'seen')
 },[active,owner,cover,result])
 useEffect(()=>{
  if(!active||welcome||!owner)return
  let live=true
  boardCall('signoff').then(r=>{
   if(!live||getAccountSnapshot().user?.id!==owner)return
   const personal=r?.avatar&&r?.signature_ink&&r?.heart_ink
   setResult(personal?{marks:r}:r?.avatar?{error:true}:{})
  }).catch(()=>{if(live)setResult({error:true})})
  return()=>{live=false}
 },[active,owner,welcome,attempt])
 const [color,section,title,body,hint]=(marks?steps:general)[page]
 useEffect(()=>{
  if(!active)return
  const dialog=modal.current
  dialog.showModal()
  return ()=>dialog.close()
 },[active])
 useEffect(()=>{if(active)modal.current?.querySelector(cover?'.st-begin':'.st-next')?.focus({preventScroll:true})},[active,cover,blocked])
 if(!active)return null
 async function begin(){
  if(owner){start(true);return}
  setBusy(true)
  if(await signIn(false,{tour:mode})===false){setBusy(false);fail(true)}
 }
 function dismiss(){
  if((active==='first'||active==='gift')&&!cover&&!result?.error&&owner&&getAccountSnapshot().user?.id===owner)void accountStorage.setItem(key,'seen')
  if(entry){
   const url=new URL(location.href)
   url.searchParams.delete('tour')
   history.replaceState(history.state,'',url)
  }
  setResult(null);setPage(0);setMode('');onEnd()
 }
 function step(delta){if(page===1&&delta===-1)modal.current?.querySelector(".st-next")?.focus();setPage(i=>Math.max(0,Math.min(i+delta,steps.length-1)))}
 return <dialog className={cover?'sol-tour st-welcome':'sol-tour'} data-page={page} ref={modal} aria-label="Newspaper tour" style={{'--tour-color':color}}
  onCancel={e=>{e.preventDefault();dismiss()}}
  onKeyDown={e=>{if(cover)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}}}>
  {cover?<><Illustration page={0}/>
   <div className="st-intro">
    {mode==='preview'&&<small>Private preview</small>}
    <h1>The Solafliy Times</h1>
    {loading?<p role="status">Opening your tour…</p>:blocked?<><p role="alert">We couldn’t load your tour. Your place is safe.</p><button className="st-begin" onClick={()=>{setResult(null);retry(n=>n+1)}}>Try again</button></>:<>
     <p>A little something I made for you.</p>
     {failed&&<p role="alert">Sign-in didn’t finish. Try again with your invited Google account.</p>}
     <button className="st-begin" disabled={busy} onClick={begin}>{!owner&&<GoogleMark/>}{owner?'Continue as '+user.email:busy?'Opening Google…':'Sign in with Google'}</button>
     <p className="st-detail">{mode==='preview'?'Previewing won’t count as a first visit.':owner?'Your tour starts here.':'Sign in to begin your tour.'}</p>
    </>}
    <button className="st-pass" onClick={dismiss}>Continue to newspaper</button>
   </div></>:<>
  <div className="st-top"><span>{active==='preview'?'Preview · ':''}{section}</span><button type="button" onClick={dismiss}>Skip tour <X size={15}/></button></div>
  <Illustration page={page} sketch={marks?.sketch}/>
  <div className="st-copy" aria-live="polite" aria-atomic="true"><small>{page+1} of {steps.length}</small><h2>{title}</h2><p>{body}</p><p className="st-hint">{hint}</p>{page===5&&marks?.sketch&&<p className="st-sketch-caption">The first sketch I saved to my gallery.</p>}</div>
  {page===6&&(marks?<div className="st-letter" aria-label="A handwritten love note from Ti">
  <div className="st-stationery"/><img className="st-portrait" src={marks.avatar} alt="Ti"/>
  <div className="st-vellum"/>
  <div className="st-signature"><img src={marks.signature_ink} alt="Tiana Schwarz"/></div>
  <div className="st-heart"><img src={marks.heart_ink} alt="Hand-drawn heart"/></div>

 </div>:null)}
  <div className="st-controls"><button type="button" disabled={!page} onClick={()=>step(-1)}><ChevronLeft size={16}/>Back</button>
   <div className="st-dots" aria-hidden="true">{steps.map((s,i)=><i key={s[1]} data-current={i===page}/>)}</div>
   <button type="button" className="st-next" onClick={()=>page===steps.length-1?dismiss():step(1)}>{page===steps.length-1?(active==='preview'?'Close preview':'Finish'):'Next'}<ChevronRight size={16}/></button>
  </div>
 </>}
 </dialog>
}

