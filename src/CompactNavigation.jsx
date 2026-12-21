import React,{useEffect,useRef,useState} from 'react';
import {TOPICS,primaryTopics,groupedRemaining} from './compactNavigationLogic.js';
import './compactNavigation.css';

const paths={
 weather:'M12 3v2M4.9 5.9l1.4 1.4M3 12h2M19 12h2M17.7 7.3l1.4-1.4M8 11a4 4 0 0 1 8 0M6 19a3 3 0 1 1 .5-6 5 5 0 0 1 9.5 1h1a2.5 2.5 0 0 1 0 5z',
 tv:'M3 5h18v13H3zM8 21h8M12 18v3',
 feed:'M5 4h12v16H5zM8 8h6M8 12h6M8 16h4',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18',wave:'M2 12h3l3-7 4 14 4-12 3 5h3',chip:'M6 6h12v12H6zM9 9h6v6H9zM9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4',chart:'M4 4v16h16M7 15l4-4 3 2 5-6',chess:'M12 3v6M9 6h6M8 10h8l-2 7h-4zM7 20h10',cube:'M12 3 21 8v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9',game:'M8 7h8c3 0 5 4 5 8 0 4-3 5-6 1H9c-3 4-6 3-6-1 0-4 2-8 5-8zM8 10v5M5.5 12.5h5M16 11h.01M18 13h.01',pencil:'M4 20l4-1 12-12-4-4L4 15zM14 5l4 4',mountain:'m3 19 7-13 4 7 3-5 4 11z',book:'M3 5c4-2 7-1 9 1 2-2 5-3 9-1v14c-4-2-7-1-9 1-2-2-5-3-9-1zM12 6v14',briefcase:'M4 7h16v13H4zM9 7V4h6v3M4 12h16M10 12v2h4v-2',heart:'M12 20 4 12C-1 6 7 2 12 8c5-6 13-2 8 4z',restaurant:'M5 3v6c0 2 4 2 4 0V3M7 3v18M16 3c-3 4-3 9 1 9h2V3zM19 12v9',plane:'M3 11l8 1 6-8 3 1-4 9 5 5-2 2-6-4-4 2-2-2 2-3-6-1z'
};
function TopicIcon({icon}){return <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[icon]||paths.feed}/></svg>}

export default function CompactNavigation({active,navigate}){
 const [primary,setPrimary]=useState(()=>primaryTopics(window.innerWidth)),[pinned,setPinned]=useState(false);
 const menu=useRef(null),trigger=useRef(null);const open=pinned,hidden=!!TOPICS[active]&&!primary.includes(active);
 const close=()=>setPinned(false);
 useEffect(()=>{const update=()=>setPrimary(primaryTopics(window.innerWidth));window.addEventListener('resize',update);return()=>window.removeEventListener('resize',update)},[]);
 useEffect(()=>{const outside=e=>{if(!menu.current?.contains(e.target))close()};const esc=e=>{if(e.key==='Escape'){const inside=menu.current?.contains(document.activeElement);close();if(inside)trigger.current?.focus()}};document.addEventListener('pointerdown',outside);document.addEventListener('keydown',esc);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',esc)}},[]);
 const choose=route=>{const fromMenu=menu.current?.contains(document.activeElement);navigate(route);close();if(fromMenu)requestAnimationFrame(()=>trigger.current?.focus({preventScroll:true}))};
 const topicButton=(route,compact=false)=>{const t=TOPICS[route];return <button key={route} type="button" className={active===route?'active':''} style={{'--tab-accent':t.color}} aria-current={active===route?'page':undefined} aria-pressed={active===route} title={t.label} onClick={()=>choose(route)}><TopicIcon icon={t.icon}/><span>{compact?t.short||t.label:t.label}</span></button>};
 return <nav className="cam-topic-nav" aria-label="Newspaper sections">
  <div className="cam-nav-primary">{primary.map(route=>topicButton(route,true))}</div>
  <div className="cam-nav-more" ref={menu} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))close()}}>
   <button ref={trigger} type="button" className={'cam-nav-trigger'+(hidden?' active':'')} style={{'--tab-accent':hidden?TOPICS[active].color:'#e8bc69'}} aria-expanded={open} aria-current={hidden&&!open?'page':undefined} aria-controls={open?"cam-topic-menu":undefined} aria-label={hidden?TOPICS[active].label+', more topics':'More topics'} title={hidden?TOPICS[active].label:'More topics'} onClick={()=>{if(pinned)close();else setPinned(true)}}>
    <span>{hidden?(active==='Flight Tracker'?'Flights':TOPICS[active].short||TOPICS[active].label):'More'}</span><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
   </button>
   {open&&<div className="cam-nav-popover" id="cam-topic-menu">{groupedRemaining(primary).map(([label,routes])=><div key={label}><h3>{label}</h3><div className="cam-nav-group">{routes.map(route=>topicButton(route))}</div></div>)}</div>}
  </div>
 </nav>
}
