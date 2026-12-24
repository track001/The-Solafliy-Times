import React from 'react';
import {createPortal} from 'react-dom';
import {subscribeAccount,getAccountSnapshot,canEditListeningPicks} from './accountStorage.js';
import {TIMMY_ACTIONS,timmyTargets,clampTimmy,timmyTravelDuration,timmyFacing,timmyGait,timmyReadFocus,timmyReadingSpot,timmyLook,timmySpeechOffset,TIMMY_GREETING,TIMMY_CELEBRATION} from './timmyCompanion.js';
import './timmyCompanion.css';

// An original hand-drawn little cube puppet. Its legs are separate from the
// torso, and the two feet are planted and lifted by the distance-based gait.
function TimmyQuilt({waking}){
 const svgRef=React.useRef(null);
 const folded="M82 21 C85 19 89 20 91 24 C94 26 95 31 94 34 C94 39 89 42 85 41 C82 42 78 40 78 38 C76 34 78 30 79 27 C79 24 80 22 82 21 C82 21 82 21 82 21 Z";
 const drape="M22 5 C34 3 44 6 54 10 C68 12 86 11 94 14 C98 21 97 37 95 42 C86 45 65 44 50 44 C33 44 18 46 2 45 C4 38 8 32 11 25 C15 18 16 11 22 5 Z";
 const toss="M24 9 C40 0 47 12 56 15 C69 25 71 4 83 13 C93 19 98 26 94 34 C90 42 81 42 73 38 C65 45 53 37 45 37 C34 33 22 35 22 26 C20 20 22 13 24 9 Z";
 const breath="M22 4 C34 2 44 5 54 9 C68 12 86 11 94 14 C98 21 97 37 95 42 C86 45 65 44 50 44 C33 44 18 46 2 45 C4 38 8 32 11 24 C15 17 16 10 22 4 Z";
 const hemFull="M24 6 C20 10 17 18 14 25 C11 32 7 38 5 44 C5 44 5 44 5 44";
 const hemFold="M83 22 C80 24 81 26 80 28 C79 32 78 36 80 38 C81 39 82 39 83 39";
 const hemToss="M26 10 C24 15 22 21 24 26 C25 30 29 32 34 33 C37 34 40 34 44 36";
 const blend=(a,b,t)=>{const nums=b.match(/-?\d+(?:\.\d+)?/g).map(Number);let i=0;return a.replace(/-?\d+(?:\.\d+)?/g,n=>String(Math.round((Number(n)+(nums[i++]-Number(n))*t)*100)/100))};
 React.useLayoutEffect(()=>{
  const svg=svgRef.current;if(!svg)return;
  const silhouette=svg.querySelector('.timmy-quilt-silhouette'),clip=svg.querySelector('.timmy-quilt-clip-path'),hem=svg.querySelector('.timmy-quilt-hem');
  const start=performance.now(),duration=waking?1300:900,shape=waking?[drape,toss,folded]:[folded,toss,drape],edge=waking?[hemFull,hemToss,hemFold]:[hemFold,hemToss,hemFull];let frame;
  const draw=(now)=>{let x=Math.max(0,(now-start)/duration),path,line;
   if(x<1){const a=x<.46?0:1,t=a===0?x/.46:(x-.46)/.54;const ease=t*t*(3-2*t);path=blend(shape[a],shape[a+1],ease);line=blend(edge[a],edge[a+1],ease)}
   else if(waking){path=folded;line=hemFold}
   else{const wave=(1-Math.cos((now-start-duration)*Math.PI*2/3400))/2;path=blend(drape,breath,wave);line=hemFull}
   silhouette.setAttribute('d',path);clip.setAttribute('d',path);hem.setAttribute('d',line);
   if(!waking||x<1)frame=requestAnimationFrame(draw)
  };draw(start);return()=>cancelAnimationFrame(frame)
 },[waking]);
 return <svg ref={svgRef} className="timmy-blanket" viewBox="0 0 98 48" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="timmy-cloth-tone" x1="0" x2=".2" y1="0" y2="1"><stop stopColor="#c9e0cd"/><stop offset=".43" stopColor="#92b6a2"/><stop offset="1" stopColor="#527f77"/></linearGradient><clipPath id="timmy-cloth-clip"><path className="timmy-quilt-clip-path" d={waking?drape:folded}/></clipPath></defs>
 <path className="timmy-quilt-silhouette" d={waking?drape:folded} fill="url(#timmy-cloth-tone)" stroke="#536d60" strokeWidth="1.2" strokeLinejoin="round"/>
 <g clipPath="url(#timmy-cloth-clip)"><path d="M17 11 Q21 25 17 44 M36 2 Q40 28 30 48 M73 7 Q68 27 72 48 M88 8 Q86 29 88 48" fill="none" stroke="#456e65" strokeWidth="6" opacity=".18"/><path d="M20 12 Q23 25 20 42 M39 2 Q43 27 34 48 M70 7 Q65 27 69 48 M90 8 Q88 27 90 48" fill="none" stroke="#c2cbb9" strokeWidth="2" opacity=".20"/><path d="M3 26 Q22 20 42 28 T94 26 M5 35 Q22 29 43 37 T94 35" fill="none" stroke="#637e70" strokeWidth=".9" strokeDasharray="2 3" opacity=".35"/></g>
 <path className="timmy-quilt-hem" d={waking?hemFull:hemFold} fill="none" stroke="#dcead4" strokeWidth="3.5" strokeLinecap="round"/>
 </svg>
}

function TimmyFigure(){
 return <svg viewBox="0 0 120 124" aria-hidden="true" focusable="false" className="timmy-figure">
  <ellipse className="timmy-shadow" cx="60" cy="117" rx="28" ry="3" fill="#161319" opacity=".32"/>
  <g className="timmy-puppet" stroke="#39291d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
   <g className="timmy-foot timmy-foot-right"><path d="M69 94 Q77 94 77 101 L77 108 Q87 108 87 113 Q87 117 79 117 H70 Q66 117 66 112 L67 101Z" fill="#d98c24"/></g>
   <g className="timmy-foot timmy-foot-left"><path d="M40 94 Q48 93 48 101 L48 108 Q58 108 58 113 Q58 117 50 117 H41 Q36 117 36 112 L38 101Z" fill="#ffb338"/></g>
   <g className="timmy-body">
    <g className="timmy-cube-front" transform="translate(120 0) scale(-1 1)">
    <path d="M77 26 99 14 100 85 79 100Z" fill="#74b849"/>
    <path d="M19 16 41 5 99 14 77 26Z" fill="#fff4d9"/>
    <path d="M19 16 77 26 79 100 20 90Z" fill="#fbb43b"/>
    <path className="timmy-anger-flush" d="M20 43 L77 53 78 78 20 68Z" fill="#e65b48" stroke="none"/>
    <g fill="none" strokeWidth="1.5">
     <path d="M38 19 60 8M58 23 80 11M26 12 84 19M33 9 91 17"/>
     <path d="M38 19 39 93M58 23 59 97M19 41 78 51M20 66 79 76"/>
     <path d="M84 22 86 95M92 18 93 90M78 51 100 39M79 76 100 64"/>
    </g>
    <g className="timmy-eyes" stroke="none"><g className="timmy-pupils" fill="#29231e"><circle className="timmy-bead-eye" cx="35" cy="54" r="3.6"/><circle className="timmy-bead-eye" cx="61" cy="58" r="3.6"/></g></g>
    <g stroke="none" fill="#f47c52"><ellipse cx="27" cy="62" rx="4" ry="2.7"/><ellipse cx="69" cy="66" rx="4" ry="2.7"/></g>
    <g className="timmy-angry-expression" fill="#39291d" stroke="none"><path d="M27 43 Q33 45 41 51 Q34 51 27 43Z M55 53 Q62 48 70 48 Q63 54 55 53Z"/><path d="M39 71 Q49 58 59 74 Q49 65 39 71Z"/></g>
    <path className="timmy-mouth" d="M44 64 Q49 69 54 65" fill="none" strokeWidth="2.2"/>
    <ellipse className="timmy-yawn-mouth" cx="49" cy="65" rx="3.6" ry="5.5" fill="#6b382b"/><g className="timmy-stretch-arms" fill="none"><g className="timmy-stretch-left"><path d="M21 76 Q12 81 9 91" stroke="#39291d" strokeWidth="8"/><path d="M21 76 Q12 81 9 91" stroke="#f6ab35" strokeWidth="5.5"/></g><g className="timmy-stretch-right"><path d="M77 79 Q88 78 91 89" stroke="#39291d" strokeWidth="8"/><path d="M77 79 Q88 78 91 89" stroke="#f6ab35" strokeWidth="5.5"/></g></g><path className="timmy-closed-eyes" d="M31 54q4 3 8 0M57 58q4 3 8 0" fill="none" strokeWidth="1.8"/>
    <g className="timmy-bowl">
     <g className="timmy-bowl-arm-front"><path d="M24 76q-10 0-8 9t11 4" fill="none" stroke="#39291d" strokeWidth="8"/><path d="M24 76q-10 0-8 9t11 4" fill="none" stroke="#f6ab35" strokeWidth="5"/></g>
     <g><path d="M77 79q10-2 10 6t-10 5" fill="none" stroke="#39291d" strokeWidth="8"/><path d="M77 79q10-2 10 6t-10 5" fill="none" stroke="#f6ab35" strokeWidth="5"/></g>
     <path d="M24 84Q28 105 50 105Q71 105 77 84Z" fill="#fff7e3"/>
     <path d="M29 91q4 10 19 11" stroke="#e6dac0" fill="none" strokeWidth="1.3"/>
     <ellipse cx="50.5" cy="84" rx="26.5" ry="7" fill="#fff0c2"/>
     <ellipse cx="50.5" cy="84" rx="21" ry="4.5" fill="#dca74d" strokeWidth=".9"/>
     <path d="M41 84q4-3 8 0M54 85q4-2 7 0" stroke="#f9dc91" strokeWidth="1.4" fill="none"/>
     <g className="timmy-spoon"><path d="M54 83 73 70" fill="none" stroke="#766857" strokeWidth="3.3"/><ellipse cx="74" cy="69" rx="5.4" ry="2.8" transform="rotate(-30 74 69)" fill="#e8dbbe"/></g>
     <g className="timmy-steam" stroke="#fff4d9" fill="none" strokeWidth="1.7"><path d="M42 76q-4-6 1-12"/><path d="M55 76q-4-6 1-12"/></g>
    </g>
    <g className="timmy-wave-arm" fill="none">
     <path d="M21 76 Q12 76 11 65" stroke="#39291d" strokeWidth="8"/><path d="M21 76 Q12 76 11 65" stroke="#f6ab35" strokeWidth="5.5"/>
     <g className="timmy-wave-hand"><path d="M11 65 Q9 59 11 54" stroke="#39291d" strokeWidth="8"/><path d="M11 65 Q9 59 11 54" stroke="#f6ab35" strokeWidth="5.5"/><path d="M7 54 Q3 51 6 47 Q8 45 10 49 L10 44 Q12 40 14 44L14 49 Q18 47 18 51Q17 58 12 58Z" fill="#f6ab35" stroke="#39291d" strokeWidth="1.6"/></g>
    </g>
    </g>
   </g>
  </g>
  <g className="timmy-angry-sweat" stroke="#478da9" strokeWidth="1.2" fill="#aee5f5"><path d="M18 33 Q10 40 13 44 Q17 47 20 43 Q22 40 18 33Z"/><path d="M105 45 Q100 52 103 55 Q107 58 109 54 Q110 51 105 45Z"/></g>
  <g className="timmy-puffs" fill="#d8e9e6"><circle cx="106" cy="50" r="2.4"/><circle cx="112" cy="42" r="1.7"/><circle cx="115" cy="56" r="1.8"/></g>
  <g className="timmy-toot" fill="#e8dfba"><circle cx="14" cy="103" r="3.4"/><circle cx="8" cy="98" r="2.2"/><circle cx="4" cy="103" r="1.3"/></g>
  <g className="timmy-stars" fill="#f4d28b"><path d="M9 19l2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/><path d="M106 29l2 3 3 2-3 2-2 3-2-3-3-2 3-2z"/></g>
 </svg>;
}

export default function TimmyCompanion({celebration}){
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot),[nameOwner,setNameOwner]=React.useState(null);React.useEffect(()=>{let active=true;setNameOwner(null);if(auth.state==='signed-in'&&!auth.diningOnly)canEditListeningPicks().then(ok=>{if(active&&ok===true)setNameOwner(auth.user.id)}).catch(()=>{});return()=>{active=false}},[auth.state,auth.user?.id,auth.diningOnly]);const allowName=!!auth.user?.id&&nameOwner===auth.user.id;const privateSpeech=value=>allowName?value:String(value||'').replace(/,\s*Cameron\b/g,'').replace(/\bwith Cameron\b/g,'with you').replace(/\bHi Cameron\b/g,'Hi there').replace(/\bCameron\b/g,'friend');
 const anchor=React.useRef(null),stage=React.useRef(null),controller=React.useRef(null);
 const [paused,setPaused]=React.useState(false);
 const [speech,setSpeech]=React.useState(true);
 const [utterance,setUtterance]=React.useState('');
 const speechAt=React.useRef(-Infinity),speechTimer=React.useRef(null),lastSpoken=React.useRef('');
 React.useEffect(()=>()=>clearTimeout(speechTimer.current),[]);
 const [reduced,setReduced]=React.useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 const [visible,setVisible]=React.useState(()=>!document.hidden);
 const [pose,setPose]=React.useState({action:'idle',x:8,y:0,duration:0,face:1,gazeX:0,gazeY:0,message:'I love to learn with Cameron!'});
 const actor=React.useRef(pose);
 const routine=React.useRef(0),destination=React.useRef(0);
 const metrics=()=>{const width=document.documentElement.clientWidth,height=window.innerHeight,size=width<=600?62:82;return {width,height,size,main:anchor.current?.closest('main.edition-app')?.getBoundingClientRect()}};
 const publish=next=>{
  actor.current=next;setPose(next);
  if(next.action==='sleep'){clearTimeout(speechTimer.current);setUtterance('');return}
  const eligible=['read','watch','wave','cheer','sneeze','drop'].includes(next.action);
  const now=performance.now();
  if(eligible&&next.message&&next.message!==lastSpoken.current&&now-speechAt.current>=23000){
   speechAt.current=now;lastSpoken.current=next.message;setUtterance(next.message);
   clearTimeout(speechTimer.current);speechTimer.current=setTimeout(()=>setUtterance(''),3800);
  }
 };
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
  let timer,scrollTimer,hoverTimer,idleTimer,wakeTimer,frame=0,stopped=false,pendingRead=false,sleeping=false,waking=false,dragging=false,dragOffset=null,dragTimer=null,dragPointer=null;
  let activeControl=null,wakeControl=null,controlAt=0,hoverPoint=null,readCount=0,watchCount=0;
  const started=performance.now();
  const cancel=()=>{window.clearTimeout(timer);window.cancelAnimationFrame(frame)};
  const schedule=delay=>{timer=window.setTimeout(run,delay)};
  const center=rect=>({x:(rect.left+rect.right)/2,y:(rect.top+rect.bottom)/2});
  const interior=()=>{const m=metrics();return {x:m.width/2,y:m.height*.45}};
  const aim=(point,target)=>timmyLook(point,target,metrics().size,point.face);
  const ambientFocus=()=>{const spot=readingSpot();return spot?{x:spot.readingX,y:spot.readingY}:interior()};
  const visibleControl=()=>{
   if(!activeControl?.isConnected)return null;
   const r=activeControl.getBoundingClientRect(),m=metrics();
   const p=center(r);return r.width&&r.height&&p.y>65&&p.y<m.height&&p.x>=0&&p.x<=m.width?p:null;
  };
  const lookPaint=(el,p)=>{
   if(!el)return;
   for(const [key,value] of Object.entries({'--timmy-face':p.face,'--timmy-gaze-x':(p.gazeX||0)+'px','--timmy-gaze-y':(p.gazeY||0)+'px'}))el.style.setProperty(key,value);
   if(Number.isFinite(p.readingX)){el.dataset.readingX=p.readingX;el.dataset.readingY=p.readingY}
  };
  const paint=(point,gait)=>{
   const el=stage.current;if(!el)return;
   const m=metrics();
   el.style.setProperty('--timmy-x',point.x+'px');
   el.style.setProperty('--timmy-y',point.y+'px');
   el.style.setProperty('--speech-offset',timmySpeechOffset(point,m.width,m.size)+'px');
   el.dataset.speechPlacement=point.y<170?'below':'above';
   el.dataset.speechVertical=point.y>m.height-135?'up':'level';el.dataset.speechSide=point.x+m.size+152<m.width?'right':'left';el.style.setProperty('--timmy-bubble-space',Math.max(70,el.dataset.speechSide==='right'?m.width-point.x-m.size*.73-8:point.x+m.size*.26-8)+'px');
   lookPaint(el,point);
   for(const side of ['left','right']){
    el.style.setProperty('--timmy-'+side+'-x',(gait?.[side].x||0)+'px');
    el.style.setProperty('--timmy-'+side+'-y',(gait?.[side].y||0)+'px');
   }
   el.style.setProperty('--timmy-bob',(gait?.bob||0)+'px');
  };
  const settle=()=>{
   const m=metrics(),point=clampTimmy(actor.current,m.width,m.height,m.size);
   const target=visibleControl()||ambientFocus();
   const next={...actor.current,...point,...aim({...actor.current,...point},target),action:'idle',focusKind:undefined,duration:0};
   paint(next);publish(next);
  };
  function finish(rest){
   if(stopped||sleeping||waking||dragging)return;
   settle();
   if(pendingRead){pendingRead=false;timer=window.setTimeout(readAlong,400)}else schedule(rest);
  }
  function perform(beat,extra={}){
   if(sleeping||waking||dragging)return;
   cancel();
   const next={...actor.current,focusKind:undefined,...aim(actor.current,visibleControl()||ambientFocus()),...(beat.action==='wave'?{gazeX:-.4,gazeY:0}:{}),...extra,...beat,duration:beat.duration||0};
   paint(next);publish(next);timer=window.setTimeout(()=>finish(beat.rest),next.duration);
  }
  function walkTo(target,beat,arrive,speed){
   cancel();
   const current=actor.current,m=metrics();
   const point=clampTimmy(target,m.width,m.height,m.size);
   const dx=point.x-current.x,dy=point.y-current.y,distance=Math.hypot(dx,dy);
   if(distance<8){arrive();return}
   const duration=timmyTravelDuration(current,point,speed),face=timmyFacing(current,point,current.face);
   const focus=beat.focusKind==='move'?visibleControl():beat.focusKind==='read'?{x:target.readingX,y:target.readingY}:null;
   const next={...current,focusKind:undefined,...beat,action:'walk',duration,face,gazeX:-2.6,gazeY:0,...(focus?aim(current,focus):{})};
   publish(next);
   const start=performance.now();
   const tick=now=>{
    if(stopped||sleeping||waking||dragging)return;
    const progress=Math.min(1,(now-start)/Math.max(1,duration)),m=metrics();
    const point=clampTimmy({x:current.x+dx*progress,y:current.y+dy*progress},m.width,m.height,m.size);
    const liveFocus=beat.focusKind==='move'?visibleControl():focus;
    const look=liveFocus?aim({...next,...point},liveFocus):{face,gazeX:-2.6,gazeY:0};
    actor.current={...next,...point,...look};
    const direction={x:dx/distance*look.face,y:dy/distance};
    const gait=timmyGait(distance*progress,m.size/120,direction);
    const ramp=Math.min(1,progress*distance/6,(1-progress)*distance/6);
    for(const side of ['left','right']){gait[side].x*=ramp;gait[side].y*=ramp}
    gait.bob*=ramp;paint(actor.current,gait);
    if(progress<1)frame=window.requestAnimationFrame(tick);else{settle();arrive()}
   };
   frame=window.requestAnimationFrame(tick);
  }
  function readingSpot(preferred){
   const m=metrics(),nav=document.querySelector('nav[aria-label="Newspaper sections"]')?.getBoundingClientRect();
   const navBottom=nav&&nav.top<120?Math.max(90,nav.bottom):90;
   const lab=anchor.current?.closest('.speedcubing-lab');if(!lab)return null;
   const rects=[];
   // Use the actual rendered text lines, including nested library clipping.
   for(const el of lab.querySelectorAll('p,h2,h3,h4,.cube-result-title,.cube-notation-text')){
    if(el.closest('.timmy-companion')||!el.getClientRects().length)continue;
    const box=el.getBoundingClientRect();if(box.bottom<navBottom||box.top>m.height)continue;
    const clip=el.closest('.cube-results')?.getBoundingClientRect();
    const range=document.createRange();range.selectNodeContents(el);
    for(const r of range.getClientRects()){
     if(clip&&(r.top<clip.top||r.bottom>clip.bottom))continue;
     rects.push({left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height});
    }
   }
   // A deliberate pointer pause/tap over a word takes priority over the
   // viewport estimate. Otherwise follow the line near the reading area.
   const direct=preferred&&rects.find(r=>preferred.x>=r.left-3&&preferred.x<=r.right+3&&preferred.y>=r.top-3&&preferred.y<=r.bottom+3&&r.top>navBottom);
   const rect=direct||timmyReadFocus(rects,m.width,m.height,navBottom);
   return rect?timmyReadingSpot(rect,m.width,m.height,m.size,navBottom):null;
  }
  const readLines=['I love learning with you!','Look at us learning!','You’ve got this, Cameron.','One alg at a time.','I love watching you learn.','Try recognizing the pattern before turning.','Slow and smooth is still progress.','Notice the grip before the first move.','Break the algorithm into little chunks.','Look for familiar triggers in the sequence.','Practice the inverse when it helps you remember.','I’m proud of you even on slow days.','You don’t have to be fast to be wonderful.','Take your time, my favorite cuber.','Every repetition is a tiny victory.'];
  function readAlong(preferred){
   if(stopped||sleeping||waking||dragging)return;
   pendingRead=false;activeControl=null;
   const spot=readingSpot(preferred);
   const beat={action:'read',duration:6500,rest:700,message:readLines[readCount++%readLines.length],focusKind:'read'};
   if(!spot){perform({...beat,focusKind:undefined});return}
   const arrive=()=>{
    const fresh=readingSpot(preferred)||spot;
    const look=()=>aim(actor.current,{x:fresh.readingX,y:fresh.readingY});
    if(Math.hypot(fresh.x-actor.current.x,fresh.y-actor.current.y)>70){walkTo(fresh,beat,()=>perform(beat,look()),65);return}
    perform(beat,look());
   };
   walkTo(spot,beat,arrive,65);
  }
  const watchLines=['I’m watching!','Nice move, Cameron!','We’re getting there!','You’ve got this!','Try keeping your grip relaxed.','A pause for recognition is okay.','Think about your next finger trick.','A clean execution beats rushing.','Can you spot a familiar trigger?','Celebrate the little improvements.','I love seeing you try.','I’m cheering for you, not the timer.'];
  function watchControl(button){
   if(stopped||sleeping||waking||dragging)return;
   const now=performance.now(),newBurst=now-controlAt>6500;
   activeControl=button;controlAt=now;
   const focus=visibleControl();
   if(!focus)return;
   window.clearTimeout(scrollTimer);window.clearTimeout(hoverTimer);pendingRead=false;
   if(actor.current.action==='cheer'){
    const next={...actor.current,...aim(actor.current,focus)};paint(next);publish(next);return;
   }
   const message=newBurst||actor.current.focusKind!=='move'?watchLines[watchCount++%watchLines.length]:actor.current.message;
   // During a catch-up walk, rapid button presses update the live eye
   // target without restarting the footsteps or flickering the bubble.
   if(actor.current.action==='walk'&&actor.current.focusKind==='move'){
    const next={...actor.current,...aim(actor.current,focus)};actor.current=next;lookPaint(stage.current,next);return;
   }
   const beat={action:'watch',duration:6500,rest:1100,message,focusKind:'move'};
   const m=metrics(),spot=timmyReadingSpot(button.getBoundingClientRect(),m.width,m.height,m.size);
   const arrive=()=>{
    const nextFocus=visibleControl();
    if(!nextFocus){readAlong();return}
    const m=metrics(),nextSpot=timmyReadingSpot(activeControl.getBoundingClientRect(),m.width,m.height,m.size);
    if(Math.hypot(nextSpot.x-actor.current.x,nextSpot.y-actor.current.y)>120){walkTo(nextSpot,beat,()=>perform(beat,aim(actor.current,visibleControl()||interior())),82);return}
    perform(beat,aim(actor.current,nextFocus));
   };
   if(Math.hypot(spot.x-actor.current.x,spot.y-actor.current.y)>55)walkTo(spot,beat,arrive,82);
   else perform(beat,aim(actor.current,focus));
  }
  function run(){
   if(stopped||sleeping||waking||dragging)return;
   // Keep watching a practice burst rather than wander away mid-sequence.
   if(visibleControl()&&performance.now()-controlAt<6500){watchControl(activeControl);return}
   activeControl=null;
   const m=metrics(),current=actor.current,beat=TIMMY_ACTIONS[routine.current++%TIMMY_ACTIONS.length];
   if(beat.action==='read'){readAlong();return}
   if(beat.action==='walk'){
    const targets=timmyTargets(m.width,m.height,m.size,m.main);
    let target=targets[++destination.current%targets.length];
    if(Math.hypot(target.x-current.x,target.y-current.y)<15)target=targets[++destination.current%targets.length];
    if(routine.current>1&&Number.isFinite(current.readingY)&&Math.abs(current.y-current.readingY)<160){
     const direction=current.x+m.size/2<m.width/2?1:-1;
     target=clampTimmy({x:current.x+direction*Math.min(125,m.width*.3),y:current.y+18},m.width,m.height,m.size);
    }
    walkTo(target,beat,()=>finish(beat.rest));return;
   }
   perform(beat);
  }
  const onScroll=()=>{
   if(sleeping||waking||dragging||performance.now()-started<1600)return;
   window.clearTimeout(scrollTimer);window.clearTimeout(hoverTimer);
   scrollTimer=window.setTimeout(()=>{
    if(['cheer','sneeze','fart','trip','sip'].includes(actor.current.action)){pendingRead=true;return}
    if(visibleControl()&&performance.now()-controlAt<6500){watchControl(activeControl);return}
    readAlong();
   },550);
  };
  const onClick=event=>{
   if(!(event.target instanceof Element)||!event.target.closest('.speedcubing-lab'))return;
   const button=event.target.closest('button');
   if(button&&(button.closest('.cube-moves,.cube-results,.cube-notation')||(button.closest('.cube-trainer')&&/^(Next|Previous|Play|Pause|Reset|Next algorithm|Previous algorithm|Load into simulator)$/.test(button.textContent.trim())))){
    if(sleeping||waking){wakeControl=button;activity();return}
    watchControl(button);return;
   }
   if(sleeping||waking)return;
   if(!button&&event.target.closest('p,h2,h3,h4,.cube-notation-text')&&event.clientY>90&&actor.current.action!=='cheer')readAlong({x:event.clientX,y:event.clientY});
  };
  const onPointer=event=>{
   if(sleeping||waking)return;
   if(event.pointerType!=='mouse'||performance.now()-controlAt<2500||!(event.target instanceof Element)||!event.target.closest('.speedcubing-lab p,.speedcubing-lab h2,.speedcubing-lab h3,.speedcubing-lab h4')||event.target.closest('.timmy-companion'))return;
   const point={x:event.clientX,y:event.clientY};
   if(hoverPoint&&Math.hypot(hoverPoint.x-point.x,hoverPoint.y-point.y)<14)return;
   hoverPoint=point;window.clearTimeout(hoverTimer);
   hoverTimer=window.setTimeout(()=>{if(!['cheer','sneeze','fart','trip','sip','wave'].includes(actor.current.action))readAlong(point)},650);
  };
  function sleep(){
   if(stopped||sleeping||waking||dragging)return;
   cancel();clearTimeout(scrollTimer);clearTimeout(hoverTimer);pendingRead=false;activeControl=null;wakeControl=null;sleeping=true;
   const m=metrics(),point=clampTimmy(actor.current,m.width,m.height,m.size);
   const next={...actor.current,...point,action:'sleep',focusKind:undefined,duration:0,face:1,message:'Taking a little nap.'};paint(next);publish(next);
  }
  function activity(){
   if(dragging)return;
   clearTimeout(idleTimer);
   idleTimer=window.setTimeout(sleep,15000);
   if(!sleeping||waking)return;
   sleeping=false;waking=true;
   const next={...actor.current,action:'wake',duration:1500,message:'Big stretch! Ready to learn again.'};paint(next);publish(next);
   wakeTimer=window.setTimeout(()=>{waking=false;if(stopped)return;const target=wakeControl;wakeControl=null;if(target?.isConnected){activeControl=target;if(visibleControl()){watchControl(target);return}}readAlong()},1500);
  }
  const activityEvents=['pointermove','pointerdown','keydown','touchstart','scroll'];
  for(const name of activityEvents)window.addEventListener(name,activity,{capture:true,passive:true});
  activity();
  const lab=anchor.current?.closest('.speedcubing-lab');
  window.addEventListener('scroll',onScroll,{passive:true,capture:true});
  lab?.addEventListener('click',onClick,true);
  lab?.addEventListener('pointermove',onPointer,{passive:true});
  controller.current={startDrag:event=>{
   if(stopped||dragging)return;
   cancel();clearTimeout(idleTimer);clearTimeout(wakeTimer);clearTimeout(scrollTimer);clearTimeout(hoverTimer);clearTimeout(speechTimer.current);setUtterance('');
   sleeping=false;waking=false;dragging=true;dragPointer=event.pointerId;pendingRead=false;activeControl=null;
   dragOffset={x:event.clientX-actor.current.x,y:event.clientY-actor.current.y};
   const next={...actor.current,action:'drag',duration:0,focusKind:undefined,message:'Wheee! Where are we going?'};paint(next);publish(next);
   dragTimer=window.setTimeout(()=>{
    if(stopped||!dragging)return;
    const angry={...actor.current,action:'drag-angry',gazeX:0,gazeY:0,message:'Put me down!'};
    paint(angry);publish(angry);
   },5000);
  },drag:event=>{
   if(!dragging||!dragOffset||event.pointerId!==dragPointer)return;
   const m=metrics(),point=clampTimmy({x:event.clientX-dragOffset.x,y:event.clientY-dragOffset.y},m.width,m.height,m.size),next={...actor.current,...point};
   paint(next);publish(next);
  },endDrag:event=>{
   if(!dragging||event.pointerId!==dragPointer)return;
   const wasAngry=actor.current.action==='drag-angry';
   clearTimeout(dragTimer);dragTimer=null;dragging=false;dragPointer=null;dragOffset=null;activity();
   if(wasAngry){settle();schedule(1000)}
   else perform({action:'drop',duration:1600,rest:800,message:'Hehe. New spot, same little cuber!'});
  },celebrate:()=>{
   window.clearTimeout(scrollTimer);window.clearTimeout(hoverTimer);pendingRead=false;
   perform({...TIMMY_CELEBRATION,focusKind:'move'});
  }};
  timer=window.setTimeout(()=>perform(TIMMY_GREETING,{...aim(actor.current,interior()),gazeX:-.4,gazeY:0}),300);
  return()=>{stopped=true;clearTimeout(dragTimer);clearTimeout(idleTimer);clearTimeout(wakeTimer);for(const name of activityEvents)window.removeEventListener(name,activity,true);cancel();window.clearTimeout(scrollTimer);window.clearTimeout(hoverTimer);controller.current=null;window.removeEventListener('scroll',onScroll,true);lab?.removeEventListener('click',onClick,true);lab?.removeEventListener('pointermove',onPointer)};
 },[active]);
 React.useEffect(()=>{
  if(!celebration)return;
  if(controller.current)controller.current.celebrate();
  else publish({...actor.current,message:TIMMY_CELEBRATION.message,action:'idle',duration:0});
 },[celebration]);
 return <div className="timmy-companion" ref={anchor} aria-label="Soup Timmy, Speedcubing companion">
  <div className="timmy-caption"><div className="timmy-copy"><strong>Soup Timmy</strong><small>{paused?'Taking a soup break.':speech?(pose.action==='drag-angry'?'Put me down!':privateSpeech(utterance)||'Keeping you company.'):'Speech muted'}</small></div>
  <button type="button" className="timmy-pause timmy-speech-toggle" aria-pressed={!speech} aria-label={speech?'Mute Soup Timmy speech':'Unmute Soup Timmy speech'} onClick={()=>{setSpeech(v=>!v);setUtterance('');clearTimeout(speechTimer.current)}}>{speech?'Voice':'Muted'}</button>{!reduced&&<button type="button" className="timmy-pause" aria-pressed={paused} aria-label={paused?'Resume Soup Timmy':'Pause Soup Timmy'} onClick={()=>setPaused(p=>!p)}>{paused?'▶':'Ⅱ'}</button>}</div>
  {(paused||reduced)&&<div className="timmy-stage" data-action="idle"><TimmyFigure/></div>}
  {active&&createPortal(<div className="timmy-roaming-layer" aria-hidden="true"><div ref={stage} className="timmy-stage timmy-roamer" data-action={pose.action} data-focus-kind={pose.focusKind} data-reading-x={pose.readingX} data-reading-y={pose.readingY} data-speech-placement={pose.y<170?'below':'above'} data-speech-vertical={pose.y>metrics().height-135?'up':'level'} data-speech-side={pose.x+metrics().size+152<metrics().width?'right':'left'} style={{'--timmy-bubble-space':Math.max(70,pose.x+metrics().size+152<metrics().width?metrics().width-pose.x-metrics().size*.73-8:pose.x+metrics().size*.26-8)+'px','--timmy-x':pose.x+'px','--timmy-y':pose.y+'px','--timmy-duration':pose.duration+'ms','--timmy-face':pose.face,'--timmy-gaze-x':(pose.gazeX||0)+'px','--timmy-gaze-y':(pose.gazeY||0)+'px','--speech-offset':timmySpeechOffset(pose,metrics().width,metrics().size)+'px'}}>{['sleep','wake'].includes(pose.action)&&<div className="timmy-bed"><i/><b/></div>}<div className="timmy-facing" onPointerDown={e=>{if(e.button!==0||!e.isPrimary||!controller.current)return;e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);controller.current.startDrag(e)}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId))controller.current?.drag(e)}} onPointerUp={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)){controller.current?.endDrag(e);e.currentTarget.releasePointerCapture(e.pointerId)}}} onPointerCancel={e=>controller.current?.endDrag(e)} onLostPointerCapture={e=>controller.current?.endDrag(e)}><TimmyFigure/></div>{['sleep','wake'].includes(pose.action)&&<TimmyQuilt waking={pose.action==='wake'}/>}{pose.action==='sleep'&&<span className="timmy-sleep-zs"><i>z</i><i>z</i><i>z</i></span>}{speech&&pose.action!=='sleep'&&(pose.action==='wake'||pose.action==='drag-angry'||utterance)&&<span className="timmy-speech">{pose.action==='drag-angry'?'Put me down!':pose.action==='wake'?'*yawn*':privateSpeech(utterance)}</span>}</div></div>,document.body)}
 </div>;
}
