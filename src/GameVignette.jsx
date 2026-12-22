import {createPortal} from 'react-dom';import {getAccountSnapshot} from './accountStorage.js';
import DirectionIcon from './DirectionIcon.jsx';
import React, {useEffect,useRef,useState} from 'react';
import {newSoccerRound,takeShot,levelConfig,defenderPosition,requirementMet,shotAngle,TECHNIQUES,REQUIREMENTS,W,H,R,TOTAL_LEVELS} from './carSoccer.js';
import './gameVignette.css';

// Original miniature illustrations and interactions, without game sprites or sound.
const csScenes=['Smoke','Flash','Defuse','Case reveal','Round win'];
function SmokeScene(){
  const [run,setRun]=useState(0);
  const index=run?(run-1)%csScenes.length:0;
  const mode=csScenes[index];
  return <div className="smoke-vignette">
   <div className="cs-scene-label" aria-live="polite">{run?mode+' · '+(index+1)+'/5':'Click to discover five animations'}</div>
   <button className="cs-scene-button" type="button" aria-label="Cycle Counter-Strike 2 animation" onClick={()=>setRun(n=>n+1)}>
   <svg key={run} className={"game-vignette game-vignette--cs"+(run?" cs-playing":"")} data-scene={mode} viewBox="0 0 232 64" aria-hidden="true">
    <path d="M8 53H224" stroke="#89a5c0" strokeOpacity=".25"/>
    {(index===0||index===1||index===2)&&<g>
     <g fill="#b8a17e" fillOpacity=".13" stroke="#c1aa82" strokeOpacity=".47">
      <path d="M158 14H220V52H158Z"/><path d="M158 26H220M158 39H220M181 14V26M201 26V39M176 39V52" fill="none"/>
     </g>
     <text x="187" y="36" textAnchor="middle" fill="#f4ba72" fontSize="18" fontWeight="700">A</text>
     <g fill="none" stroke="#9bc5df" strokeWidth="1.5" opacity=".65">
      <path d="M99 19V25M99 33V39M89 29H95M103 29H109"/><circle cx="99" cy="29" r="1" fill="#9bc5df" stroke="none"/>
     </g>
    </g>}
    {index===0&&<>
     <g className="cs-smoke-cloud" fill="#b8c6ce">
      <ellipse cx="171" cy="39" rx="44" ry="13" opacity=".47"/>
      <circle cx="149" cy="30" r="17" opacity=".57"/><circle cx="172" cy="23" r="21" opacity=".62"/>
      <circle cx="194" cy="32" r="17" opacity=".48"/><circle cx="164" cy="39" r="18" opacity=".48"/>
     </g>
     <g className="cs-grenade">
      <rect x="25" y="41" width="18" height="10" rx="3" fill="#536b77" stroke="#bdc5c6"/>
      <path d="M30 41V51M38 41V51" stroke="#89b8d7" strokeWidth="2"/>
      <path d="M43 43H47V49H43M44 42L46 38H49" fill="none" stroke="#d5dad8" strokeWidth="1.2" strokeLinecap="round"/>
     </g>
    </>}
    {index===1&&<g className="cs-flash" fill="#ffe6ad" stroke="#fff1ce" strokeWidth="1.5">
     <circle cx="154" cy="28" r="19" fillOpacity=".14" strokeOpacity=".35"/>
     <path d="M154 8L158 23L173 28L158 32L154 49L150 32L135 28L150 23Z" fillOpacity=".78"/>
     <path d="M138 12L143 17M166 40L171 45M171 12L166 17M143 40L138 45" strokeLinecap="round"/>
    </g>}
    {index===2&&<g>
     <rect x="36" y="12" width="80" height="36" rx="6" fill="#233943" stroke="#83aebf"/>
     <text x="76" y="24" fontSize="8" fill="#c6dce5" textAnchor="middle" letterSpacing=".6">DEFUSE</text>
     <rect x="45" y="30" width="62" height="8" rx="3" fill="#131f24"/>
     <rect className="cs-defuse-progress" x="45" y="30" width="62" height="8" rx="3" fill="#8fc7a8"/>
     <g className="cs-defused" fill="none" stroke="#a9ddb4" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="172" cy="31" r="20" strokeWidth="1.4"/><path d="M162 31L169 38L182 23"/></g>
    </g>}
    {index===3&&<g>
     <rect x="25" y="12" width="182" height="41" rx="7" fill="#1a2835" stroke="#a7bacc" strokeOpacity=".6"/>
     <g className="cs-case-roll">{['#67879f','#b8a078','#8878a6','#7699a1','#d5b773'].map((c,i)=><g key={c} transform={`translate(${37+i*33} 18)`}><rect width="26" height="28" rx="3" fill={c} fillOpacity=".2" stroke={c}/><path d="M13 5L21 14L13 23L5 14Z" fill={c}/></g>)}</g>
     <path d="M116 7L112 12H120Z" fill="#e8cb8c"/>
     <rect className="cs-case-select" x="103" y="16" width="26" height="32" rx="4" fill="none" stroke="#e8cb8c" strokeWidth="2"/>
    </g>}
    {index===4&&<g className="cs-round-win">
     <path d="M38 32H78M154 32H194" stroke="#d3bc83" strokeOpacity=".7"/>
     <path d="M116 5L126 10L138 11L140 23L146 32L140 42L138 53L126 54L116 59L106 54L94 53L92 42L86 32L92 23L94 11L106 10Z" fill="#bf9c5e" fillOpacity=".22" stroke="#e3c17d"/>
     <path d="M116 15L120 26L132 26L122 33L126 44L116 37L106 44L110 33L100 26H112Z" fill="#e8c37c" stroke="#ffdf9f"/>
     <text x="58" y="28" fill="#dfc78e" fontSize="9" textAnchor="middle">ROUND</text><text x="174" y="28" fill="#dfc78e" fontSize="9" textAnchor="middle">WIN</text>
    </g>}
   </svg>
   <span>{run?'Next animation':'Play animation'}</span></button>
  </div>;
}

const ROCKET_PROGRESS=()=> 'solafliy.course.v3.'+(getAccountSnapshot().user?.id||'guest');
function loadRocketProgress(){try{return newSoccerRound(Number(localStorage.getItem(ROCKET_PROGRESS()))||0);}catch{return newSoccerRound();}}
function RocketScene(){
 const [open,setOpen]=useState(false);
 const [scene,setScene]=useState(loadRocketProgress);
 const [tech,setTech]=useState('drive'),[power,setPower]=useState(2),[angle,setAngle]=useState(0);
 const [motion,setMotion]=useState(null),[attempts,setAttempts]=useState(0);
 const animation=useRef(0),busy=useRef(false);
 const config=levelConfig(scene.level),complete=scene.goals===TOTAL_LEVELS;
 const allowed=config.tools.includes(tech)&&scene.boost>=TECHNIQUES[tech].cost;
 const preview=!motion&&!scene.scored&&!scene.failed&&allowed?takeShot(scene,tech,power,angle):null;
 const previewPoints=preview?.trace.slice(0,scene.level<=3?300:scene.level<=8?65:scene.level<=13?38:24)||[];
 const stop=()=>{cancelAnimationFrame(animation.current);busy.current=false;setMotion(null)};
 useEffect(()=>()=>cancelAnimationFrame(animation.current),[]);
 useEffect(()=>{try{localStorage.setItem(ROCKET_PROGRESS(),String(scene.goals));}catch{/* play still works without session storage */}},[scene.goals]);
 function reset(next=false,all=false){
  stop();
  const n=newSoccerRound(all?0:next?scene.goals:scene.level-1);
  if(all)setAttempts(0);else if(!next)setAttempts(v=>v+1);
  setScene(n);setAngle(0);setTech('drive');setPower(2);
 }
 function fire(){
  if(busy.current||!allowed||scene.scored||scene.failed)return;
  const n=takeShot(scene,tech,power,angle);
  if(n===scene)return;
  busy.current=true;
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce){busy.current=false;setScene(n);return;}
  const start=performance.now(),duration=Math.min(860,Math.max(240,n.trace.length*6));
  setMotion({point:n.trace[0],trail:[],angle,approach:0});
  function tick(now){
   const progress=Math.min(1,(now-start)/duration),idx=Math.min(n.trace.length-1,Math.floor(Math.max(0,(progress-.035)/.965)*(n.trace.length-1)));
   const point=n.trace[idx],next=n.trace[Math.min(idx+1,n.trace.length-1)];
   const direction=next===point?angle:Math.atan2(next.y-point.y,next.x-point.x);
   setMotion({point,trail:n.trace.slice(Math.max(0,idx-20),idx+1),angle:direction,approach:Math.min(1,progress/.035),progress});
   if(progress<1)animation.current=requestAnimationFrame(tick);
   else {busy.current=false;setScene(n);setMotion(null);}
  }
  animation.current=requestAnimationFrame(tick);
 }
 function aim(e){
  if(busy.current||scene.scored||scene.failed)return;
  const r=e.currentTarget.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*H;
  if(Math.hypot(x-scene.x,y-scene.y)>4)setAngle(shotAngle(scene,x,y));
 }
 function keyboard(e){
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter',' '].includes(e.key))e.preventDefault();else return;
  if(busy.current||scene.scored||scene.failed)return;
  if(e.key==='ArrowLeft')setAngle(v=>v-Math.PI/36);
  if(e.key==='ArrowRight')setAngle(v=>v+Math.PI/36);
  if(e.key==='ArrowUp')setPower(v=>Math.min(2,v+1));
  if(e.key==='ArrowDown')setPower(v=>Math.max(0,v-1));
  if(e.key==='Enter'||e.key===' ')fire();
 }
 const pos=motion?.point||{x:scene.x,y:scene.y,z:0};
 const heading=motion?.angle??angle,carOffset=motion&&tech==='dribble'?11:motion?20+20*(1-motion.approach):22,carX=pos.x-Math.cos(heading)*carOffset,carY=pos.y-Math.sin(heading)*carOffset;
 const path=pts=>pts.map(q=>q.x+','+q.y).join(' ');
 const flags=config.need.map(k=>({text:REQUIREMENTS[k],done:requirementMet(scene,k)}));
 if(config.finish)flags.push({text:TECHNIQUES[config.finish].name+' finish',done:scene.scored});
 useEffect(()=>{if(!open)return;const prev=document.body.style.overflow;document.body.style.overflow='hidden';function key(e){if(e.key==='Escape')setOpen(false)}window.addEventListener('keydown',key);return()=>{document.body.style.overflow=prev;window.removeEventListener('keydown',key)}},[open])
 const panel=<section className="mini-pitch rocket-course"  aria-label="Rocket League inspired training">
   <div className="mini-pitch-top"><div><strong>Rocket League</strong><span className="rocket-subtitle"> · Training course</span></div><output aria-live="polite">{complete?'20/20 complete!':scene.scored?'Goal! · '+scene.goals+'/20':'Level '+scene.level+'/20'}</output></div>
   <div className="mini-pitch-pips" aria-label={scene.goals+' of 20 levels cleared'}>{Array.from({length:TOTAL_LEVELS},(_,i)=><i key={i} className={i<scene.goals?'cleared':i===scene.level-1?'current':''}/>)}</div>
   {!open?<div className="rocket-intro"><p>20 levels · Drag to line up a shot. Cleared levels save on this device.</p><button type="button" className="rocket-primary" onClick={()=>setOpen(true)}>{scene.goals||scene.turn?'Resume course':'Play training course'}</button></div>:<>
    <div className="rocket-level-head"><div><h3>{config.level}. {config.name}</h3><p>{config.hint}</p></div><button type="button" className="rocket-quiet" onClick={()=>setOpen(false)} disabled={!!motion}>Minimize</button></div>
    <div className="rocket-status"><div><span>Touches left</span><strong>{Math.max(0,config.turns-scene.turn)} / {config.turns}</strong></div><div><span>Boost</span><strong>{scene.boost} <span className="rocket-meter" aria-hidden="true"><i style={{width:scene.boost+'%'}}/></span></strong></div><div><span>Retries</span><strong>{attempts}</strong></div></div>
    <div className="rocket-objectives" aria-label="Level objectives">{flags.length?flags.map(f=><span key={f.text} className={f.done?'done':''}>{f.done?'✓':'○'} {f.text}</span>):<span>○ Score a goal</span>}{scene.level>=13&&<span>Finish from outside the marked goal area</span>}</div>
    <div className="mini-pitch-board rocket-board" tabIndex={0} role="group" aria-label="Rocket League pitch. Click or tap to aim. Left and right arrows adjust aim; up and down change power; Enter takes the selected shot." onKeyDown={keyboard} onPointerDown={e=>{e.currentTarget.focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);aim(e)}} onPointerMove={e=>{if(e.buttons===1)aim(e)}}>
     <svg className="game-vignette game-vignette--rocket" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <rect width={W} height={H} rx="9" fill="#10173c"/>
      {Array.from({length:10},(_,i)=><rect key={i} x={i*44} y="0" width="44" height={H} fill={i%2?'#184b68':'#193e61'}/>)}
      <rect x="7" y="7" width={W-14} height={H-14} rx="8" fill="none" stroke="#a4dbce" strokeOpacity=".48" strokeWidth="1.5"/>
      <path d={`M${W/2} 7V${H-7}`} stroke="#9bc9bf" strokeOpacity=".34" strokeDasharray="5 5"/><circle cx={W/2} cy={H/2} r="33" fill="none" stroke="#9bc9bf" strokeOpacity=".3"/>
      <rect x={config.level>=13?config.finishLine:W-42} y={config.level>=13?7:config.goal-config.gap/2-16} width={config.level>=13?W-R-config.finishLine:35} height={config.level>=13?H-14:config.gap+32} fill="#e1cf9a" fillOpacity=".06" stroke="#c3a672" strokeOpacity=".3" strokeDasharray="3 4"/>
      <rect x={W-16} y={config.goal-config.gap/2} width="15" height={config.gap} fill={scene.scored?'#89ce95':'#c7a768'} fillOpacity=".44" stroke="#f4d899" strokeWidth="2"/>
      {Array.from({length:Math.max(1,Math.floor(config.gap/9))},(_,i)=><path key={i} d={`M${W-15} ${config.goal-config.gap/2+i*9+4}H${W-1}`} stroke="#f6df95" strokeOpacity=".47"/>)}
      {config.pads.map((p,i)=><g key={i} opacity={scene.pads.includes(i)?.22:1}><circle cx={p.x} cy={p.y} r="13" fill="#e4b657" fillOpacity=".16" stroke="#efce80" strokeDasharray="3 2"/><path d={`M${p.x+2} ${p.y-9}l-7 11h6l-2 8 8-12h-6z`} fill="#efc96b"/></g>)}
      {config.def.map((d,i)=>{const g=defenderPosition(d,scene.turn),next=defenderPosition(d,scene.turn+1);return <g key={i}>
        {d.patrol!==0&&<circle cx={next.x} cy={next.y} r={g.r} fill="none" stroke="#ecb0a2" strokeDasharray="4 4" strokeOpacity=".75"/>}
        <circle cx={g.x} cy={g.y} r={g.r} fill={g.height>=40?'#6c425e':'#744b3e'} fillOpacity=".87" stroke={g.height>=40?'#e3add5':'#e6a58e'} strokeWidth="2"/>
        <path d={`M${g.x-10} ${g.y+6}l10 -13 10 13`} fill="none" stroke="#f6d4c7" strokeWidth="2"/>
        <text x={g.x} y={g.y+g.r-5} textAnchor="middle" fill="#ffe2d6" fontSize="8" fontWeight="bold">{g.height>=40?'HIGH':'LOW'}</text>
      </g>})}
      {motion?.trail.length>1&&<polyline points={path(motion.trail)} fill="none" stroke="#f5d590" strokeOpacity=".55" strokeWidth="1.5"/>}
      {previewPoints.length>1&&<polyline points={path(previewPoints)} stroke="#ecdfab" strokeWidth="2" strokeDasharray="4 4" fill="none"/>}
      {!motion&&!scene.scored&&!scene.failed&&<g stroke="#ffe5a4" strokeWidth="1.7" fill="none"><path d={`M${scene.x} ${scene.y}l${Math.cos(angle)*38} ${Math.sin(angle)*38}`}/><circle cx={scene.x+Math.cos(angle)*38} cy={scene.y+Math.sin(angle)*38} r="3" fill="#f7d891"/></g>}
      <g transform={`translate(${Math.max(9,Math.min(W-9,carX))} ${Math.max(9,Math.min(H-9,carY-(motion&&['chip','aerial'].includes(tech)?pos.z*.20:0)))}) rotate(${heading*180/Math.PI+(motion&&tech==='dodge'?Math.min(1,(motion.progress||0)*3)*360:0)})`}>
       {motion&&['boost','aerial','dodge'].includes(tech)&&<path d="M-13 -4L-25 0-13 4Z" fill="#ffcd7a"/>}
       <rect x="-12" y="-7" width="24" height="14" rx="4" fill="#5e91b7" stroke="#d0e5ef" strokeWidth="1.3"/>
       <rect x="-5" y="-5" width="7" height="10" rx="2" fill="#142e41"/>
       <path d="M-9 -8v4m0 8v4M7 -8v4m0 8v4" stroke="#0d1c27" strokeWidth="4" strokeLinecap="round"/>
       <path d="M10 -4v2m0 4v2" stroke="#fff0ca" strokeWidth="2"/>
      </g>
      {pos.z>1&&<ellipse cx={pos.x} cy={pos.y} rx={R} ry={R*.65} fill="#000" opacity=".5"/>}
      <g transform={`translate(${pos.x} ${pos.y-pos.z*.28})`}>
        <circle r={R+pos.z*.035} fill="#f5e9cf" stroke="#243642" strokeWidth="1.1"/>
        <path d="M0 -4L4 -1L2.5 4H-2.5L-4 -1Z" fill="#3a5960"/>
      </g>
      {scene.scored&&<g><rect x="140" y="96" width="160" height="43" rx="8" fill="#112e30" stroke="#a7e2a7"/><text x="220" y="124" fontSize="18" textAnchor="middle" fill="#c8efb4" fontWeight="bold">GOAL!</text></g>}
     </svg>
    </div>
    <div className="rocket-aim-controls"><button type="button" disabled={!!motion||scene.scored||scene.failed} onClick={()=>setAngle(v=>v-Math.PI/90)} aria-label="Aim counterclockwise 2 degrees"><DirectionIcon direction="counterclockwise" size={15}/> 2°</button><span>Aim {Math.round(((angle*180/Math.PI)%360+360)%360)}°</span><button type="button" disabled={!!motion||scene.scored||scene.failed} onClick={()=>setAngle(v=>v+Math.PI/90)} aria-label="Aim clockwise 2 degrees">2° <DirectionIcon direction="clockwise" size={15}/></button></div>
    <div className="rocket-board-caption"><span>Drag to aim · progress saved on this device · {scene.level<=3?'full trajectory preview':scene.level<=8?'short trajectory preview':'aim guide only'}</span><span>Solid rings: current defense · dashed: next turn</span></div>
    <div className="rocket-techniques" aria-label="Shot technique">{config.tools.map(key=><button type="button" key={key} aria-pressed={tech===key} disabled={!!motion||scene.scored||scene.failed||scene.boost<TECHNIQUES[key].cost} onClick={()=>setTech(key)}><strong>{TECHNIQUES[key].name}</strong>{TECHNIQUES[key].cost>0&&<small>{TECHNIQUES[key].cost} boost</small>}</button>)}</div>
    <p className="rocket-tech-tip">{TECHNIQUES[tech].description}{tech==='dribble'&&' Only dribbles collect boost pads.'}</p>
    <div className="rocket-action-row">
      <div className="rocket-power" aria-label="Shot power">{['Soft','Medium','Full'].map((label,i)=><button key={i} type="button" disabled={!!motion||scene.scored||scene.failed} aria-pressed={power===i} onClick={()=>setPower(i)}>{label}</button>)}</div>
      <button type="button" className="rocket-primary" disabled={!!motion||scene.scored||scene.failed||!allowed} onClick={fire}>{motion?'In play…':'Take shot'}</button>
    </div>
    <div className="rocket-feedback" role="status">{complete?'Course complete! All twenty challenges cleared.':scene.scored?'Nice shot! Ready for the next challenge?':scene.message||'Choose a technique, set power, aim, and take the shot.'}</div>
    <div className="rocket-footer"><div>{scene.scored?<button type="button" className="rocket-primary" onClick={()=>reset(!complete,complete)}>{complete?'Play again':'Next level'}</button>:<button type="button" disabled={!!motion} onClick={()=>reset()}>{scene.failed?'Retry level':'Reset level'}</button>}</div><details><summary>Controls & tactics</summary><p>Each shot uses one touch. The car lines up automatically so you can focus on shot placement. Tap any point on the pitch to aim; choose softer power for control, or stronger power for distance. On keyboard, focus the pitch and use arrow keys to aim/adjust power, then Enter to strike. Side walls bounce the ball. Dribble through gold pads to restore boost. Lift the ball over low or tall defenders, but let it fall before entering the net. Defenders shift only after each touch. Complete the listed objectives before attempting the goal.</p><p>Original turn-based training mini-game, not an official Rocket League mode.</p></details></div>
   </>}
 </section>;
 return open?createPortal(<div className="course-stage" role="dialog" aria-label="Car soccer training">{panel}</div>,document.body):panel
}

export default function GameVignette({game}){
  if(game==='Counter-Strike 2')return <SmokeScene/>;
  if(game==='Rocket League')return <RocketScene/>;
  return null;
}

