import React from 'react';
import {createPortal} from 'react-dom';
import {TIMMY_ACTIONS,timmyTargets,clampTimmy,timmyTravelDuration,timmyFacing} from './timmyCompanion.js';
import './timmyCompanion.css';

// Articulated, original little cube companion based on the supplied orange/green
// soup-cube character. The bowl, feet, arms, face, and pupils are separate pieces.
function TimmyFigure(){
 return <svg viewBox="0 0 120 124" aria-hidden="true" focusable="false" className="timmy-figure">
  <ellipse className="timmy-shadow" cx="60" cy="117" rx="33" ry="4" fill="#0a1019" opacity=".4"/>
  <g className="timmy-body" stroke="#39291d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
   <g className="timmy-foot timmy-foot-left"><path d="M36 98 Q30 108 21 111 Q15 118 25 119 Q37 118 44 104Z" fill="#f5a62b"/></g>
   <g className="timmy-foot timmy-foot-right"><path d="M74 97 Q79 108 88 111 Q93 118 84 119 Q72 117 66 104Z" fill="#f5a62b"/></g>
   <path d="M78 29 106 14 108 89 80 103Z" fill="#67b637"/>
   <path d="M17 17 43 5 106 14 78 29Z" fill="#f8f1d9"/>
   <path d="M17 17 78 29 80 103 19 92Z" fill="#ffb12e"/>
   <g fill="none" strokeWidth="1.8">
    <path d="M37 21 64 8M57 25 85 11M26 13 87 22M34 9 96 18"/>
    <path d="M37 21 39 96M58 25 60 99M18 42 79 54M18 67 80 79"/>
    <path d="M87 24 89 98M97 19 99 94M79 54 107 39M80 79 108 64"/>
   </g>
   <g className="timmy-eyes" stroke="none">
    <ellipse cx="33" cy="54" rx="9" ry="10" fill="#fff5de"/><ellipse cx="63" cy="60" rx="9" ry="10" fill="#fff5de"/>
    <g className="timmy-pupils" fill="#33251e"><circle cx="35" cy="55" r="6"/><circle cx="65" cy="61" r="6"/></g>
    <g className="timmy-eye-shine" fill="#fff"><circle cx="37" cy="52" r="2"/><circle cx="67" cy="58" r="2"/></g>
    <ellipse cx="25" cy="65" rx="5" ry="3.6" fill="#f67549"/><ellipse cx="72" cy="72" rx="5" ry="3.6" fill="#f67549"/>
   </g>
   <path className="timmy-mouth" d="M44 65 Q49 71 55 67 Q54 78 48 76 Q43 74 44 65Z" fill="#a9442b" strokeWidth="1.7"/>
   <path className="timmy-closed-eyes" d="M25 53q8-8 15 0M55 59q8-8 15 0" fill="none" strokeWidth="2.2"/>
   <g className="timmy-arm timmy-arm-left" fill="none" stroke="#e6a02c" strokeWidth="6"><path d="M20 75q-9 4-7 14t11 1" stroke="#39291d" strokeWidth="9"/><path d="M20 75q-9 4-7 14t11 1"/></g>
   <g className="timmy-arm timmy-arm-right" fill="none" stroke="#e6a02c" strokeWidth="6"><path d="M78 82q9 0 9 10t-12-2" stroke="#39291d" strokeWidth="9"/><path d="M78 82q9 0 9 10t-12-2"/></g>
   <g className="timmy-bowl">
    <path d="M24 88Q29 113 51 114Q72 114 78 88Z" fill="#fff7df"/>
    <ellipse cx="51" cy="88" rx="27" ry="8" fill="#f7dd8b"/>
    <ellipse cx="51" cy="88" rx="21" ry="5" fill="#d19c41" strokeWidth="1"/>
    <path d="M54 87 78 73" fill="none" stroke="#766857" strokeWidth="4"/>
    <ellipse cx="79" cy="72" rx="6" ry="3.5" transform="rotate(-30 79 72)" fill="#e8dbbe"/>
    <g className="timmy-steam" stroke="#fff7e3" fill="none" strokeWidth="2.2"><path d="M40 79q-5-7 1-12"/><path d="M50 78q-5-8 1-14"/><path d="M60 80q-4-6 1-10"/></g>
   </g>
  </g>
  <g className="timmy-puffs" fill="#bce6ef"><circle cx="4" cy="52" r="3"/><circle cx="9" cy="40" r="2"/><circle cx="2" cy="64" r="2.5"/></g>
  <g className="timmy-stars" fill="#f4d28b"><path d="M8 18l3 5 5 3-5 3-3 5-3-5-5-3 5-3z"/><path d="M111 32l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/></g>
 </svg>;
}

export default function TimmyCompanion(){
 const anchor=React.useRef(null);
 const [paused,setPaused]=React.useState(false);
 const [reduced,setReduced]=React.useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [visible,setVisible]=React.useState(()=>!document.hidden);
 const [pose,setPose]=React.useState({action:'idle',x:8,y:0,duration:0,face:1,message:'One alg at a time.'});
 const actor=React.useRef(pose);
 const routine=React.useRef(0),destination=React.useRef(0);
 const metrics=()=>{const width=document.documentElement.clientWidth,height=window.innerHeight,size=width<=600?62:82;return {width,height,size,main:anchor.current?.closest('main.edition-app')?.getBoundingClientRect()}};
 const publish=next=>{actor.current=next;setPose(next)};
 React.useEffect(()=>{
  const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const onMotion=()=>setReduced(motion.matches),onVisibility=()=>setVisible(!document.hidden);
  const resize=()=>{const m=metrics();publish({...actor.current,...clampTimmy(actor.current,m.width,m.height,m.size),duration:0})};
  const m=metrics();publish({...actor.current,...timmyTargets(m.width,m.height,m.size,m.main)[0]});
  motion.addEventListener('change',onMotion);document.addEventListener('visibilitychange',onVisibility);window.addEventListener('resize',resize);
  return()=>{motion.removeEventListener('change',onMotion);document.removeEventListener('visibilitychange',onVisibility);window.removeEventListener('resize',resize)};
 },[]);
 const active=!paused&&!reduced&&visible;
 React.useEffect(()=>{
  if(!active){publish({...actor.current,action:'idle',duration:0});return}
  let timer;
  const schedule=delay=>{timer=window.setTimeout(run,delay)};
  function run(){
   const m=metrics(),current=actor.current,beat=TIMMY_ACTIONS[routine.current++%TIMMY_ACTIONS.length];
   let next={...current,...beat,duration:beat.duration||0};
   if(beat.action==='walk'){
    const targets=timmyTargets(m.width,m.height,m.size,m.main);
    let target=targets[++destination.current%targets.length];
    if(Math.hypot(target.x-current.x,target.y-current.y)<10)target=targets[++destination.current%targets.length];
    next={...next,...target,duration:timmyTravelDuration(current,target),face:timmyFacing(current,target,current.face)};
   }else if(beat.action==='read'){
    // Face toward the nearest visible heading, not just a random direction.
    const headings=[...document.querySelectorAll('.speedcubing-lab h2,.speedcubing-lab h3')].map(h=>h.getBoundingClientRect()).filter(r=>r.top>=90&&r.bottom<m.height-30);
    const nearest=headings.sort((a,b)=>Math.abs(a.top-current.y)-Math.abs(b.top-current.y))[0];
    next.face=nearest?timmyFacing(current,{x:nearest.left+nearest.width/2},current.face):(current.x<m.width/2?1:-1);
   }
   publish(next);
   timer=window.setTimeout(()=>{const m=metrics();publish({...next,...clampTimmy(next,m.width,m.height,m.size),action:'idle',duration:0});schedule(beat.rest)},next.duration);
  }
  schedule(1000);return()=>window.clearTimeout(timer);
 },[active]);
 return <div className="timmy-companion" ref={anchor} aria-label="Soup Timmy, Speedcubing companion">
  <div className="timmy-caption"><div className="timmy-copy"><strong>Soup Timmy</strong><small>{paused?'Taking a soup break.':reduced?'One alg at a time.':pose.message}</small></div>
  {!reduced&&<button type="button" className="timmy-pause" aria-pressed={paused} aria-label={paused?'Resume Soup Timmy':'Pause Soup Timmy'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button>}</div>
  {(paused||reduced)&&<div className="timmy-stage" data-action="idle"><TimmyFigure/></div>}
  {active&&createPortal(<div className="timmy-roaming-layer" aria-hidden="true"><div className="timmy-stage timmy-roamer" data-action={pose.action} style={{'--timmy-x':pose.x+'px','--timmy-y':pose.y+'px','--timmy-travel':pose.action==='walk'?pose.duration+'ms':'0ms','--timmy-duration':pose.duration+'ms','--timmy-face':pose.face}}><div className="timmy-facing"><TimmyFigure/></div></div></div>,document.body)}
 </div>;
}
