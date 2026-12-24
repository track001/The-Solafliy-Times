import {accountStorage,getAccountSnapshot,subscribeAccount} from './accountStorage.js';
import React,{useEffect,useRef,useState} from 'react';
import {TOPICS,primaryTopics,groupedRemaining} from './compactNavigationLogic.js';
import './compactNavigation.css';

const paths={
 car:'M5 17v2M19 17v2M3 17h18v-6l-3-5H6l-3 5zM3 11h18M7 14h2M15 14h2',
 weather:'M12 3v2M4.9 5.9l1.4 1.4M3 12h2M19 12h2M17.7 7.3l1.4-1.4M8 11a4 4 0 0 1 8 0M6 19a3 3 0 1 1 .5-6 5 5 0 0 1 9.5 1h1a2.5 2.5 0 0 1 0 5z',
 tv:'M3 5h18v13H3zM8 21h8M12 18v3',
 feed:'M5 4h12v16H5zM8 8h6M8 12h6M8 16h4',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',wave:'M2 12h3l3-7 4 14 4-12 3 5h3',chip:'M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',chart:'M4 4v16h16M7 15l4-4 3 2 5-6',chess:'M12 3v6M9 6h6M8 10h8l-2 7h-4zM7 20h10',cube:'M12 3 21 8v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9',game:'M8 7h8c3 0 5 4 5 8 0 4-3 5-6 1H9c-3 4-6 3-6-1 0-4 2-8 5-8zM8 10v5M5.5 12.5h5M16 11h.01M18 13h.01',pencil:'M4 20l4-1 12-12-4-4L4 15zM14 5l4 4',mountain:'m3 19 7-13 4 7 3-5 4 11z',book:'M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14',briefcase:'M4 7h16v13H4zM9 7V4h6v3M4 12h16M10 12v2h4v-2',heart:'M12 20 4 12C-1 6 7 2 12 8c5-6 13-2 8 4z',restaurant:'M5 3v6c0 2 4 2 4 0V3M7 3v18M16 3c-3 4-3 9 1 9h2V3zM19 12v9',plane:'M3 11l8 1 6-8 3 1-4 9 5 5-2 2-6-4-4 2-2-2 2-3-6-1z'
};
function TopicIcon({icon}){return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[icon]||paths.feed}/></svg>}

// Modal disclosure: preserve the reading position and prevent a swipe from
// behaving like a tab selection. The top-layer dialog also makes the page inert.
function useNavigationDrawer(open,setOpen,trigger){
 const dialog=useRef(null),unlock=useRef(()=>{}),gesture=useRef(null);
 React.useLayoutEffect(()=>{
  if(!open)return;
  const el=dialog.current;if(!el)return;
  const root=document.documentElement,body=document.body,x=window.scrollX,y=window.scrollY;
  const oldRoot=root.style.overflow,oldBody={};
  const gutter=Math.max(0,window.innerWidth-root.clientWidth);
  const padding=parseFloat(getComputedStyle(body).paddingRight)||0;
  const styles={position:'fixed',top:`-${y}px`,left:`-${x}px`,right:'0',width:'100%',boxSizing:'border-box',overflow:'hidden',paddingRight:`${padding+gutter}px`};
  for(const name of Object.keys(styles))oldBody[name]=body.style[name];
  root.style.overflow='hidden';Object.assign(body.style,styles);
  gesture.current=null;
  el.showModal();
  unlock.current=()=>{
   if(el.open)el.close();
   Object.assign(body.style,oldBody);root.style.overflow=oldRoot;
   window.scrollTo({top:y,left:x,behavior:'instant'});
   unlock.current=()=>{};
  };
  return ()=>unlock.current();
 },[open]);
 const close=()=>{unlock.current();setOpen(false);trigger.current?.focus({preventScroll:true})};
 const onPointerDownCapture=e=>{gesture.current={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}};
 const onPointerMoveCapture=e=>{const g=gesture.current;if(g?.id===e.pointerId&&Math.hypot(e.clientX-g.x,e.clientY-g.y)>10)g.moved=true};
 const onPointerCancelCapture=e=>{if(gesture.current?.id===e.pointerId)gesture.current.moved=true};
 const onClickCapture=e=>{if(e.detail!==0&&gesture.current?.moved){e.preventDefault();e.stopPropagation()}};
 return {dialog,close,gestureProps:{onPointerDownCapture,onPointerMoveCapture,onPointerCancelCapture,onClickCapture}};
}

export default function CompactNavigation({active,navigate,petAccess=false}){
 const [defaults,setPrimary]=useState(()=>primaryTopics(window.innerWidth)),[pinned,setPinned]=useState(false);
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot);const key='solafliy:navigation-presets-v1';const fixed='Overview';const available=Object.keys(TOPICS).filter(x=>x!==fixed&&(x!=='Pets'||petAccess)&&(x!=='Toolbelt'||(getAccountSnapshot().state==='signed-in'&&!getAccountSnapshot().diningOnly)));const read=()=>{try{return JSON.parse(accountStorage.getItem(key)||'{}')}catch{return {}}};const prefs=read();const presets=Array.isArray(prefs.presets)?prefs.presets:[];const chosen=presets.find(x=>x.name===prefs.active);const desktop=primaryTopics(1600);const normalize=routes=>[...new Set([...(Array.isArray(routes)?routes:[]),...desktop,...available].filter(x=>available.includes(x)))].slice(0,6);const origin=chosen?[fixed,...normalize(chosen.routes)].slice(0,Math.min(7,defaults.length)):defaults.slice(0,7);const member=!!auth.user&&!auth.diningOnly;
 const mode=accountStorage.getItem('solafliy:engr-placement')||'pin';
 const primary=origin.filter(t=>t!=='ENGR 3040');
 if(member&&['pin','keep'].includes(mode)){
  if(!chosen&&primary.includes('Learning'))primary.splice(primary.indexOf('Learning'),1);
  primary.splice(primary.includes('Career Opportunities')?primary.indexOf('Career Opportunities')+1:1,0,'ENGR 3040');
 }
 const [,setRevision]=useState(0);useEffect(()=>{const refresh=()=>setRevision(v=>v+1);window.addEventListener('navigation-prefs-changed',refresh);return()=>window.removeEventListener('navigation-prefs-changed',refresh)},[]);
 const trigger=useRef(null);const open=pinned,hidden=!!TOPICS[active]&&!primary.includes(active);
 const {dialog,close,gestureProps}=useNavigationDrawer(open,setPinned,trigger);
 useEffect(()=>{const update=()=>setPrimary(primaryTopics(window.innerWidth));window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update)},[]);
 const choose=route=>{if(open)close();navigate(route)};
 const topicButton=(route,compact=false)=>{const t=TOPICS[route];return <button key={route} type="button" className={active===route?'active':''} style={{'--tab-accent':t.color}} aria-current={active===route?'page':undefined} aria-pressed={active===route} title={t.label} onClick={()=>choose(route)}><TopicIcon icon={t.icon}/><span>{compact?t.short||t.label:t.label}</span></button>};
 return <>{member&&<TermPrompt key={auth.user.id} mode={mode}/>}<nav className="cam-topic-nav"  aria-label="Newspaper sections">
  <div className="cam-nav-primary">{primary.filter(r=>r===fixed||available.includes(r)).map(route=>topicButton(route,true))}</div>
  <div className="cam-nav-more">
   <button ref={trigger} type="button" className={'cam-nav-trigger'+(hidden?' active':'')} style={{'--tab-accent':hidden?TOPICS[active].color:'#e8bc69'}} aria-expanded={open} aria-current={hidden&&!open?'page':undefined} aria-controls={open?"cam-topic-menu":undefined} aria-label={hidden?TOPICS[active].label+', more topics':'More topics'} title={hidden?TOPICS[active].label:'More topics'} onClick={()=>{if(pinned)close();else setPinned(true)}}>
    <span>{hidden?(active==='Flight Tracker'?'Flights':TOPICS[active].short||TOPICS[active].label):'More'}</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
   </button>
   {open&&<dialog ref={dialog} className="cam-nav-popover nav-drawer" closedby="closerequest" id="cam-topic-menu" aria-labelledby="cam-topic-menu-title" onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===dialog.current){e.preventDefault();e.stopPropagation()}}} {...gestureProps}><header className="nav-drawer-header"><h2 id="cam-topic-menu-title">Newspaper sections</h2><button type="button" autoFocus className="nav-drawer-close" onClick={close}>Close navigation</button></header><div className="nav-drawer-scroll" tabIndex={0} aria-label="Scrollable sections">{groupedRemaining(primary).map(([label,routes])=><div key={label}><h3>{label}</h3><div className="cam-nav-group">{routes.filter(r=>available.includes(r)&&(r!=='ENGR 3040'||(member&&mode!=='archive'))).map(route=>topicButton(route))}</div></div>)}</div></dialog>}
  </div>
 </nav></>
}
export function NavigationPreferences({petAccess=false}){
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot);const key='solafliy:navigation-presets-v1';const fixed='Overview';const available=Object.keys(TOPICS).filter(x=>x!==fixed&&(x!=='Pets'||petAccess)&&(x!=='Toolbelt'||(getAccountSnapshot().state==='signed-in'&&!getAccountSnapshot().diningOnly)));const read=()=>{try{return JSON.parse(accountStorage.getItem(key)||'{}')}catch{return {}}};const prefs=read();const presets=Array.isArray(prefs.presets)?prefs.presets:[];const chosen=presets.find(x=>x.name===prefs.active);const desktop=primaryTopics(1600);const normalize=routes=>[...new Set([...(Array.isArray(routes)?routes:[]),...desktop,...available].filter(x=>available.includes(x)))].slice(0,6);
const [name,setName]=useState(''),[draft,setDraft]=useState(null),[notice,setNotice]=useState(''),[,setRevision]=useState(0);const order=normalize(draft||chosen?.routes||desktop);const save=async value=>{const ok=await accountStorage.setItem(key,JSON.stringify(value));setNotice(ok?'Saved to your account.':'Unable to save. Try again.');if(ok){setDraft(null);setRevision(v=>v+1);window.dispatchEvent(new Event('navigation-prefs-changed'))}};
 React.useEffect(()=>{setDraft(null);setName('');setNotice('')},[auth.user?.id]);
 if(auth.state!=='signed-in')return <section className="navigation-preferences"><h3>Navigation</h3><p>Sign in to bookmark six favorite tabs and save your layout. Feed always stays first.</p></section>;
 return <section className="navigation-preferences" aria-label="Navigation preferences"><h3>Navigation</h3><p>Feed stays first. Bookmark six favorite sections in the order you want. Smaller screens keep the other sections under More.</p><p><strong>Default:</strong> {normalize(desktop).map(v=>TOPICS[v].label).join(' · ')}.</p><label>Active layout<select value={prefs.active||''} onChange={e=>save({presets,active:e.target.value})}><option value="">Default layout</option>{presets.map(v=><option key={v.name}>{v.name}</option>)}</select></label><div className="navigation-bookmarks">{order.map((route,i)=><label key={i}><span aria-hidden="true">★ {i+1}</span><select aria-label={'Favorite tab '+(i+1)} value={route} onChange={e=>{const next=[...order],at=next.indexOf(e.target.value);if(at>=0)next[at]=route;next[i]=e.target.value;setDraft(next)}}>{available.map(v=><option key={v} value={v}>{TOPICS[v].label}</option>)}</select></label>)}</div><label>Layout name<input maxLength={40} value={name} onChange={e=>setName(e.target.value)} placeholder={prefs.active||'My favorites'}/></label><div className="navigation-preference-actions"><button type="button" onClick={()=>{const title=name.trim()||prefs.active||'My favorites';save({active:title,presets:[...presets.filter(v=>v.name!==title),{name:title,routes:order}].slice(-12)});setName('')}}>Save favorites</button><button type="button" onClick={()=>save({active:'',presets})}>Restore navigation defaults</button></div><small role="status">{notice}</small></section>;
}


const denverDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Denver'}).format(new Date());
function TermPrompt({mode}){
 const [day,setDay]=useState(denverDate),dialog=useRef(null);
 const show=day>='2027-01-15'&&mode==='pin';
 useEffect(()=>{const timer=setInterval(()=>setDay(denverDate()),60000);return()=>clearInterval(timer)},[]);
 useEffect(()=>{if(show)dialog.current?.showModal()},[show]);
 return show?<dialog ref={dialog} aria-label="Winterim Navigation" style={{maxWidth:'min(410px,90vw)',background:'#18232e',color:'#fff4dd',border:'1px solid #96dbbd',borderRadius:16}}><h2>Wrapping Up ENGR 3040</h2><p>Where would you like to keep the course? You can always reopen it from My Desk, including your textbook and progress.</p><Placement/></dialog>:null
}
export function Placement(){
 const [msg,notify]=useState('');
 const mode=accountStorage.getItem('solafliy:engr-placement')||'pin';
 async function change(value){
  notify('Saving…')
  if(await accountStorage.setItem('solafliy:engr-placement',value)){
    window.dispatchEvent(new Event('navigation-prefs-changed'));notify('Saved.')
  }else notify('Unable to save. Please try again.')
 }
 return <div style={{display:'flex',flexWrap:'wrap',gap:6}}>{[['keep','Keep Pinned'],['more','Move to More'],['archive','Archive Tab']].map(([v,label])=><button key={v} type="button" aria-pressed={v===mode} disabled={msg==='Saving…'} onClick={()=>change(v)}>{label}</button>)}<small role="status">{msg}</small></div>
}
