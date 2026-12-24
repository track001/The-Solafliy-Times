import GoogleMark from './GoogleMark.jsx';
import DevelopmentNotes,{HelpUpdateLabel} from './DevelopmentNotes.jsx'
import {formatFeedbackContext,suggestedSection} from './feedbackContext.js'
import {HelpAlert,notificationLabel,useHelpUpdates,ReaderReplies,PublishAnnouncement,Respond,AdminMailOverview} from './HelpDispatch.jsx'
import ReaderTour from './ReaderTour.jsx'
import FeatureFinder from './FeatureFinder.jsx'
import React,{useState,useEffect,useRef} from 'react'
import {DevRecord} from './AdminRecord.jsx'
import {getAccountSnapshot,feedbackCall,helpUser,signIn,forgetHelp} from './accountStorage.js'
export function Inbox(){
 const [paper,P]=useState(''),[author,A]=useState(''),[target,T]=useState('solafliy'),[lane,L]=useState('all')
 const mine=x=>x.sender?x.sender===getAccountSnapshot().user?.id:x.category==='Dev note'&&!x.contact
 const titles={ti:'Ti Times',solafliy:'Solafliy Times'}
 const papers=Object.entries(titles).map(([id,label])=><option key={id} value={id}>{label}</option>)

 const [rows,set]=useState([]),[q,Q]=useState(''),[note,N]=useState(''),[err,E]=useState(''),[hide,H]=useState(true)
 async function load(){try{set(await feedbackCall('?select=*&order=created_at.desc'));E('')}catch{E('Could not load feedback. Retry.')}}
 useEffect(()=>{load();let t=setInterval(load,60000);return()=>clearInterval(t)},[])
 async function change(id,body){try{await feedbackCall(id?'?id=eq.'+id:'',id?'PATCH':'POST',body);if(!id)N('');await load()}catch{E('Could not save. Please retry.')}}
 return <details className="panel paper-log" open><summary>Dev log & feedback · {rows.filter(x=>!x.done).length} open</summary>
 <AdminMailOverview rows={rows} onChoose={which=>{L(which);H(true);P('');A('');Q('')}}/><PublishAnnouncement/><form onSubmit={e=>{e.preventDefault();change(null,{paper:target,category:'Dev note',section:'Admin',message:note.trim()})}}><select aria-label="New Note Paper" value={target} onChange={e=>T(e.target.value)}>{papers}</select><textarea aria-label="Private developer note" value={note} required maxLength={1800} placeholder="Private dev note or test…" onChange={e=>N(e.target.value)}/><button disabled={!note.trim()}>Add dev note</button></form>
 <select aria-label="Filter by Newspaper" value={paper} onChange={e=>P(e.target.value)}><option value="">Both Newspapers</option>{papers}</select>
 <select aria-label="Filter by Author" value={author} onChange={e=>A(e.target.value)}><option value="">Everyone</option><option value="me">Submitted by Me</option><option value="other">Others</option></select>
 <button type="button" onClick={()=>L("all")}>All entries</button><input type="search" placeholder="Search reports, pages, or email" value={q} onChange={e=>Q(e.target.value)}/> <button onClick={load}>Refresh</button> <label><input type="checkbox" checked={hide} onChange={e=>H(e.target.checked)}/> Open only</label><span role="status">{err}</span>
 <div className="admin-record-list">{rows.filter(x=>(lane==='all'||lane==='bugs'&&x.category==='Bug'||lane==='reports'&&x.category!=='Dev note'||lane==='dev'&&x.category==='Dev note'||lane==='security'&&(/security/i.test(x.section||'')||x.category==='Security'))&&(!paper||paper===x.paper)&&(!author||mine(x)===(author==='me'))&&(!hide||!x.done)&&JSON.stringify(x).toLowerCase().includes(q.toLowerCase())).map(x=><DevRecord key={x.id} report={x} category={x.category} author={mine(x)?'Ti':x.contact||'Unknown reader'}><label><input type="checkbox" checked={x.done} onChange={()=>change(x.id,{done:!x.done})}/> Mark resolved</label>{['Bug','Idea','Question'].includes(x.category)&&<Respond report={x}/>}</DevRecord>)}</div></details>
}
export default function Help({tab,navigate}){
 const [replay,setReplay]=useState(false)
 const ref=useRef(),[msg,M]=useState(''),[busy,B]=useState(false),[sent,S]=useState(''),[error,E]=useState(''),[kind,K]=useState('Bug'),[specific,Specific]=useState('')
 const who=helpUser()
 const {unread,notes,replies,error:updatesError,pending,refresh,acknowledge}=useHelpUpdates(who?.id||null)
 useEffect(()=>{if(sessionStorage.getItem('feedback-open')){sessionStorage.removeItem('feedback-open');ref.current.showModal()}},[])
 async function send(e){e.preventDefault();B(true);E('');try{
 await feedbackCall('','POST',{category:kind,section:formatFeedbackContext(tab,specific,innerWidth<720?'mobile':'desktop'),message:msg.trim()})
 const name=who.user_metadata?.given_name||''
 S(/^[A-Z][a-z]{1,18}$/.test(name)&&!/poop|stink|test|user|admin|guest/i.test(name)?'Thank you, '+name+'!':'Thank you!');M('');Specific('')
 }catch{E('Could not send. Copy your note and sign in again.')}finally{B(false)}}
 return <><ReaderTour replay={replay} onEnd={()=>setReplay(false)}/><button type="button" className="paper-help" aria-label={notificationLabel(unread)} onClick={()=>{S('');if(!msg.trim())Specific(suggestedSection(document,tab));refresh();ref.current.showModal()}}><span className={replies.some(r=>!r.seen)?"mail-unread":undefined}>{replies.some(r=>!r.seen)?"Mail":"Help"}</span> <HelpUpdateLabel/><HelpAlert count={unread}/></button><dialog ref={ref} className="paper-dialog" aria-label="Help and feedback"><button style={{float:'right'}} onClick={()=>ref.current.close()}>Close</button><h3>Help & feedback</h3>{who&&<><ReaderReplies replies={replies} acknowledge={acknowledge} pending={pending} onFollowUp={r=>{S('');K('Question');Specific('Follow-up: '+String(r.section||r.category).slice(0,48));M('Regarding your reply on '+new Date(r.created).toLocaleDateString()+': '+String(r.question||'').slice(0,120)+'\n\n');requestAnimationFrame(()=>ref.current?.querySelector('textarea[aria-label="Message"]')?.focus())}}/>{updatesError&&<small role="status">{updatesError} <button type="button" onClick={refresh}>Retry</button></small>}</>}<DevelopmentNotes announcements={notes} onRead={id=>acknowledge('announcement',id)} pending={pending}/>
 <details style={{margin:'10px 0'}}><summary>Explore features</summary><FeatureFinder navigate={route=>{ref.current.close();navigate(route)}} member={getAccountSnapshot().state==='signed-in'&&!getAccountSnapshot().diningOnly} toolbelt={!!who}/></details><button type="button" onClick={()=>{ref.current.close();setReplay(true)}}>Replay newspaper tour</button>
 {sent?<p role="status">{sent} Your message is in Ti’s inbox. Check your mail while signed in for replies.</p>:<><p>I keep this newspaper free and plan to maintain it at least monthly. Tell me what happened or what you’d like to see.</p>
 {!who?<button onClick={()=>{sessionStorage.setItem('feedback-open','1');signIn(false,{returnToTab:true})}}><GoogleMark/>Sign in with Google to send feedback</button>:<form onSubmit={send}><select aria-label="Request type" value={kind} onChange={e=>K(e.target.value)}>{['Bug','Idea','Question'].map(x=><option key={x}>{x}</option>)}</select><label>Specific section (optional)<input aria-label="Specific section" maxLength={60} value={specific} placeholder="For example, PDF editor or alerts" onChange={e=>Specific(e.target.value)}/></label><textarea required maxLength={1800} aria-label="Message" placeholder="What did you try? What would help?" value={msg} onChange={e=>M(e.target.value)}/><small>Ti receives your email for follow-up, the page ({tab}), the section you enter, and screen category. Leave out passwords and private details.</small><p role="alert">{error}</p><button disabled={busy||!msg.trim()}>Send feedback</button>{!getAccountSnapshot().user&&<button type="button" onClick={forgetHelp}>Sign out</button>}</form>}</>}</dialog></>
}
