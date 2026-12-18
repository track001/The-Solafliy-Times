import React from 'react';
import {createPortal} from 'react-dom';
import {TIMMY_ACTIONS,timmyTargets,clampTimmy,timmyTravelDuration,timmyFacing,timmyGait} from './timmyCompanion.js';
import './timmyCompanion.css';

// An original hand-drawn little cube puppet. Its legs are separate from the
// torso, and the two feet are planted and lifted by the distance-based gait.
function TimmyFigure(){
 return <svg viewBox="0 0 120 124" aria-hidden="true" focusable="false" className="timmy-figure">
  <ellipse className="timmy-shadow" cx="60" cy="117" rx="28" ry="3" fill="#161319" opacity=".32"/>
  <g className="timmy-puppet" stroke="#39291d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
   <g className="timmy-foot timmy-foot-right"><path d="M69 94 Q77 94 77 101 L77 108 Q87 108 87 113 Q87 117 79 117 H70 Q66 117 66 112 L67 101Z" fill="#d98c24"/></g>
   <g className="timmy-foot timmy-foot-left"><path d="M40 94 Q48 93 48 101 L48 108 Q58 108 58 113 Q58 117 50 117 H41 Q36 117 36 112 L38 101Z" fill="#ffb338"/></g>
   <g className="timmy-body">
    <path d="M77 26 99 14 100 85 79 100Z" fill="#74b849"/>
    <path d="M19 16 41 5 99 14 77 26Z" fill="#fff4d9"/>
    <path d="M19 16 77 26 79 100 20 90Z" fill="#fbb43b"/>
    <g fill="none" strokeWidth="1.5">
     <path d="M38 19 60 8M58 23 80 11M26 12 84 19M33 9 91 17"/>
     <path d="M38 19 39 93M58 23 59 97M19 41 78 51M20 66 79 76"/>
     <path d="M84 22 86 95M92 18 93 90M78 51 100 39M79 76 100 64"/>
    </g>
    <g className="timmy-eyes" stroke="none"><g className="timmy-pupils" fill="#29231e"><circle className="timmy-bead-eye" cx="35" cy="54" r="3.6"/><circle className="timmy-bead-eye" cx="61" cy="58" r="3.6"/></g></g>
    <g stroke="none" fill="#f47c52"><ellipse cx="27" cy="62" rx="4" ry="2.7"/><ellipse cx="69" cy="66" rx="4" ry="2.7"/></g>
    <path className="timmy-mouth" d="M44 64 Q49 69 54 65" fill="none" strokeWidth="2.2"/>
    <path className="timmy-closed-eyes" d="M31 54q4 3 8 0M57 58q4 3 8 0" fill="none" strokeWidth="1.8"/>
    <g className="timmy-bowl">
     <path className="timmy-handle" d="M24 76q-10 0-8 9t11 4M77 79q10-2 10 6t-10 5" fill="none" stroke="#39291d" strokeWidth="8"/>
     <path d="M24 76q-10 0-8 9t11 4M77 79q10-2 10 6t-10 5" fill="none" stroke="#f6ab35" strokeWidth="5"/>
     <path d="M24 84Q28 105 50 105Q71 105 77 84Z" fill="#fff7e3"/>
     <path d="M29 91q4 10 19 11" stroke="#e6dac0" fill="none" strokeWidth="1.3"/>
     <ellipse cx="50.5" cy="84" rx="26.5" ry="7" fill="#fff0c2"/>
     <ellipse cx="50.5" cy="84" rx="21" ry="4.5" fill="#dca74d" strokeWidth=".9"/>
     <path d="M41 84q4-3 8 0M54 85q4-2 7 0" stroke="#f9dc91" strokeWidth="1.4" fill="none"/>
     <g className="timmy-spoon"><path d="M54 83 73 70" fill="none" stroke="#766857" strokeWidth="3.3"/><ellipse cx="74" cy="69" rx="5.4" ry="2.8" transform="rotate(-30 74 69)" fill="#e8dbbe"/></g>
     <g className="timmy-steam" stroke="#fff4d9" fill="none" strokeWidth="1.7"><path d="M42 76q-4-6 1-12"/><path d="M55 76q-4-6 1-12"/></g>
    </g>
   </g>
  </g>
  <g className="timmy-puffs" fill="#d8e9e6"><circle cx="14" cy="50" r="2.4"/><circle cx="8" cy="42" r="1.7"/><circle cx="5" cy="56" r="1.8"/></g>
  <g className="timmy-stars" fill="#f4d28b"><path d="M9 19l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path d="M106 29l2 3 3 2-3 2-2 3-2-3-3-2 3-2z"/></g>
 </svg>;
}

export default function TimmyCompanion(){
 const anchor=React.useRef(null),stage=React.useRef(null);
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
  let timer,frame=0,stopped=false;
  const schedule=delay=>{timer=window.setTimeout(run,delay)};
  const paint=(point,gait)=>{
   const el=stage.current;if(!el)return;
   el.style.setProperty('--timmy-x',point.x+'px');
   el.style.setProperty('--timmy-y',point.y+'px');
   for(const side of ['left','right']){
    el.style.setProperty('--timmy-'+side+'-x',(gait?.[side].x||0)+'px');
    el.style.setProperty('--timmy-'+side+'-y',(gait?.[side].y||0)+'px');
   }
   el.style.setProperty('--timmy-bob',(gait?.bob||0)+'px');
  };
  function run(){
   const m=metrics(),current=actor.current,beat=TIMMY_ACTIONS[routine.current++%TIMMY_ACTIONS.length];
   let next={...current,...beat,duration:beat.duration||0};
   const finish=()=>{
    if(stopped)return;
    const m=metrics(),point=clampTimmy(actor.current,m.width,m.height,m.size);
    paint(point);publish({...actor.current,...point,action:'idle',duration:0});schedule(beat.rest);
   };
   if(beat.action==='walk'){
    const targets=timmyTargets(m.width,m.height,m.size,m.main);
    let target=targets[++destination.current%targets.length];
    if(Math.hypot(target.x-current.x,target.y-current.y)<15)target=targets[++destination.current%targets.length];
    const dx=target.x-current.x,dy=target.y-current.y,distance=Math.hypot(dx,dy);
    if(distance<1){schedule(beat.rest);return}
    const duration=timmyTravelDuration(current,target),face=timmyFacing(current,target,current.face);
    next={...next,duration,face};publish(next);
    const start=performance.now();
    // Mirror the x component with the puppet so its stance remains planted
    // when it turns around. No foot is rotated outwards like a wing.
    const direction={x:dx/distance*face,y:dy/distance};
    const tick=now=>{
     if(stopped)return;
     const progress=Math.min(1,(now-start)/Math.max(1,duration)),m=metrics();
     const point=clampTimmy({x:current.x+dx*progress,y:current.y+dy*progress},m.width,m.height,m.size);
     actor.current={...next,...point};
     const gait=timmyGait(distance*progress,m.size/120,direction);
     // Ease the puppet into and out of the first/last step.
     const ramp=Math.min(1,progress*distance/6,(1-progress)*distance/6);
     for(const side of ['left','right']){gait[side].x*=ramp;gait[side].y*=ramp}
     gait.bob*=ramp;paint(point,gait);
     if(progress<1)frame=window.requestAnimationFrame(tick);else finish();
    };
    frame=window.requestAnimationFrame(tick);return;
   }
   if(beat.action==='read'){
    const headings=[...document.querySelectorAll('.speedcubing-lab h2,.speedcubing-lab h3')].map(h=>h.getBoundingClientRect()).filter(r=>r.top>=90&&r.bottom<m.height-30);
    const nearest=headings.sort((a,b)=>Math.abs(a.top-current.y)-Math.abs(b.top-current.y))[0];
    next.face=nearest?timmyFacing(current,{x:nearest.left+nearest.width/2},current.face):(current.x<m.width/2?1:-1);
   }
   publish(next);timer=window.setTimeout(finish,next.duration);
  }
  schedule(850);return()=>{stopped=true;window.clearTimeout(timer);window.cancelAnimationFrame(frame)};
 },[active]);
 return <div className="timmy-companion" ref={anchor} aria-label="Soup Timmy, Speedcubing companion">
  <div className="timmy-caption"><div className="timmy-copy"><strong>Soup Timmy</strong><small>{paused?'Taking a soup break.':reduced?'One alg at a time.':pose.message}</small></div>
  {!reduced&&<button type="button" className="timmy-pause" aria-pressed={paused} aria-label={paused?'Resume Soup Timmy':'Pause Soup Timmy'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button>}</div>
  {(paused||reduced)&&<div className="timmy-stage" data-action="idle"><TimmyFigure/></div>}
  {active&&createPortal(<div className="timmy-roaming-layer" aria-hidden="true"><div ref={stage} className="timmy-stage timmy-roamer" data-action={pose.action} style={{'--timmy-x':pose.x+'px','--timmy-y':pose.y+'px','--timmy-duration':pose.duration+'ms','--timmy-face':pose.face}}><div className="timmy-facing"><TimmyFigure/></div></div></div>,document.body)}
 </div>;
}
