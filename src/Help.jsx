import GoogleMark from './GoogleMark.jsx';
import DevelopmentNotes,{HelpUpdateLabel} from './DevelopmentNotes.jsx'
import {formatFeedbackContext,suggestedSection} from './feedbackContext.js'
import {HelpAlert,notificationLabel,useHelpUpdates,ReaderReplies} from './HelpDispatch.jsx'
import ReaderTour from './ReaderTour.jsx'
import ChristmasSurprise,{useChristmasSurprise} from './ChristmasSurprise.jsx'
import FeatureFinder from './FeatureFinder.jsx'
import './helpShortcuts.css'
import React,{useState,useEffect,useRef} from 'react'
import {getAccountSnapshot,subscribeAccount,canReadAuditLog,feedbackCall,helpUser,signIn,forgetHelp} from './accountStorage.js'
import AdminInbox from './AdminInbox.jsx'
import AuditLog,{useAuditLog} from './AuditLog.jsx'
import {createPortal} from 'react-dom'
import {readSetupEvents} from './accountStorage.js'
export function Inbox(){const audit=useAuditLog();return <AdminInbox defaultPaper="solafliy" audit={<AuditLog audit={audit}/>} readSetupEvents={readSetupEvents}/>}
export function AdminInboxLauncher({onOpen}={}){
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot),owner=auth.state==='signed-in'&&!auth.diningOnly?auth.user?.id:null;
 const [grant,setGrant]=useState(null),[open,setOpen]=useState(false),dialog=useRef(null);
 useEffect(()=>{let current=true;setGrant(null);setOpen(false);if(!owner)return;const verify=()=>canReadAuditLog().then(allowed=>{if(current&&getAccountSnapshot().state==='signed-in'&&!getAccountSnapshot().diningOnly&&getAccountSnapshot().user?.id===owner){setGrant(allowed===true?owner:null);if(allowed!==true)setOpen(false)}}).catch(()=>{if(current){setGrant(null);setOpen(false)}});verify();const timer=setInterval(verify,60000);return()=>{current=false;clearInterval(timer)}},[owner]);
 useEffect(()=>{if(open&&owner&&grant===owner&&!dialog.current?.open)dialog.current?.showModal()},[open,grant,owner]);
 if(!owner||grant!==owner)return null;
 return <><button type="button" className="admin-inbox-launch" aria-haspopup="dialog" aria-expanded={open} onClick={()=>{onOpen?.();setOpen(true)}}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/></svg><span>Admin/Dev</span></button>{open&&createPortal(<dialog ref={dialog} className="paper-dialog admin-inbox-dialog" aria-label="Admin/Dev" onClose={()=>setOpen(false)}><div className="admin-inbox-heading"><h2>Admin/Dev</h2><button type="button" onClick={()=>dialog.current?.close()}>Close</button></div><Inbox key={owner}/></dialog>,document.body)}</>
}
export default function Help({tab,navigate}){
 const [replay,setReplay]=useState(false)
 const christmas=useChristmasSurprise()
 const ref=useRef(),[msg,M]=useState(''),[busy,B]=useState(false),[sent,S]=useState(''),[error,E]=useState(''),[kind,K]=useState('Bug'),[specific,Specific]=useState('')
 const who=helpUser()
 const {unread,notes,replies,error:updatesError,pending,refresh,acknowledge}=useHelpUpdates(who?.id||null)
 useEffect(()=>{if(sessionStorage.getItem('feedback-open')){sessionStorage.removeItem('feedback-open');ref.current.showModal()}},[])
 async function send(e){e.preventDefault();B(true);E('');try{
 await feedbackCall('','POST',{category:kind,section:formatFeedbackContext(tab,specific,innerWidth<720?'mobile':'desktop'),message:msg.trim()})
 const name=who.user_metadata?.given_name||''
 S(/^[A-Z][a-z]{1,18}$/.test(name)&&!/poop|stink|test|user|admin|guest/i.test(name)?'Thank you, '+name+'!':'Thank you!');M('');Specific('')
 }catch{E('Could not send. Copy your note and sign in again.')}finally{B(false)}}
 return <><ChristmasSurprise surprise={christmas}/><ReaderTour replay={replay} onEnd={()=>setReplay(false)}/><button type="button" className="paper-help" aria-label={notificationLabel(unread)} onClick={()=>{S('');if(!msg.trim())Specific(suggestedSection(document,tab));refresh();ref.current.showModal()}}><span className={replies.some(r=>!r.seen)?"mail-unread":undefined}>{replies.some(r=>!r.seen)?"Mail":"Help"}</span> <HelpUpdateLabel/><HelpAlert count={unread}/></button><dialog ref={ref} className="paper-dialog" aria-label="Help and feedback"><button style={{float:'right'}} onClick={()=>ref.current.close()}>Close</button><h3>Help & feedback</h3>{who&&<><ReaderReplies replies={replies} acknowledge={acknowledge} pending={pending} onFollowUp={r=>{S('');K('Question');Specific('Follow-up: '+String(r.section||r.category).slice(0,48));M('Regarding your reply on '+new Date(r.created).toLocaleDateString()+': '+String(r.question||'').slice(0,120)+'\n\n');requestAnimationFrame(()=>ref.current?.querySelector('textarea[aria-label="Message"]')?.focus())}}/>{updatesError&&<small role="status">{updatesError} <button type="button" onClick={refresh}>Retry</button></small>}</>}<DevelopmentNotes announcements={notes} onRead={id=>acknowledge('announcement',id)} pending={pending}/>
 <details style={{margin:'10px 0'}}><summary>Explore features</summary><FeatureFinder navigate={route=>{ref.current.close();navigate(route)}} member={getAccountSnapshot().state==='signed-in'&&!getAccountSnapshot().diningOnly} toolbelt={!!who}/></details><div className="help-shortcuts" role="group" aria-label="Newspaper tours and administration">
 <button type="button" onClick={()=>{ref.current.close();setReplay(true)}}>Replay Newspaper Tour</button>
 {christmas.eligible&&<button type="button" className="cs-replay" onClick={()=>{ref.current.close();christmas.replay()}}>Replay Christmas 2026 Slideshow</button>}
 <AdminInboxLauncher onOpen={()=>ref.current.close()}/>
 </div>
 {sent?<p role="status">{sent} Your message is in Ti’s inbox. Check your mail while signed in for replies.</p>:<><p>I keep the newspaper free and plan to maintain it at least monthly. If something isn’t working or there’s a tool you’d find helpful, let me know.</p>
 {!who?<button onClick={()=>{sessionStorage.setItem('feedback-open','1');signIn(false,{returnToTab:true})}}><GoogleMark/>Sign in with Google to send feedback</button>:<form onSubmit={send}><select aria-label="Request type" value={kind} onChange={e=>K(e.target.value)}>{['Bug','Idea','Question'].map(x=><option key={x}>{x}</option>)}</select><label>Specific section (optional)<input aria-label="Specific section" maxLength={60} value={specific} placeholder="For example, PDF editor or alerts" onChange={e=>Specific(e.target.value)}/></label><textarea required maxLength={1800} aria-label="Message" placeholder="What happened, or what would make this easier to use?" value={msg} onChange={e=>M(e.target.value)}/><small>Ti receives your email for follow-up, the page ({tab}), the section you enter, and screen category. Leave out passwords and private details.</small><p role="alert">{error}</p><button disabled={busy||!msg.trim()}>Send feedback</button>{!getAccountSnapshot().user&&<button type="button" onClick={forgetHelp}>Sign out</button>}</form>}</>}</dialog></>
}
