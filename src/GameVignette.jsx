import React, {useEffect,useRef,useState} from 'react';
import {newSoccerRound,stepSoccer,soccerMoving,gateOpen,TOTAL_LEVELS} from './carSoccer.js';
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

function RocketScene(){
  const [scene,setScene]=useState(newSoccerRound);
  const state=useRef(scene),keys=useRef({}),until=useRef({}),frame=useRef(0),last=useRef(0);
  const stop=()=>{cancelAnimationFrame(frame.current);frame.current=0;last.current=0;keys.current={};until.current={};};
  useEffect(()=>()=>{cancelAnimationFrame(frame.current)},[]);
  function advance(now){
    const input={};
    for(const key of ['left','right','jump'])input[key]=!!keys.current[key]||(until.current[key]||0)>now;
    const dt=last.current?Math.min((now-last.current)/1000,1/30):1/60;
    last.current=now;
    state.current=stepSoccer(state.current,input,dt);
    setScene(state.current);
    if(!state.current.scored&&(state.current.level>=6||input.left||input.right||input.jump||soccerMoving(state.current)))frame.current=requestAnimationFrame(advance);
    else stop();
  }
  function wake(){if(!frame.current&&!state.current.scored)frame.current=requestAnimationFrame(advance)}
  function tap(key){until.current[key]=performance.now()+(key==='jump'?80:330);wake()}
  function reset(){stop();state.current=newSoccerRound(state.current.goals===TOTAL_LEVELS?0:state.current.goals);setScene(state.current);if(state.current.level>=6)wake()}
  const mapping={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'jump',' ':'jump'};
  function keyboard(e,pressed){
    const key=mapping[e.key];if(!key)return;
    e.preventDefault();keys.current[key]=pressed;
    if(pressed)wake();
  }
  const complete=scene.goals===TOTAL_LEVELS;
  const openGate=gateOpen(scene);
  return <div className="mini-pitch">
    <div className="mini-pitch-top"><strong>Rocket League</strong><output aria-live="polite">{complete?'20/20 complete!':scene.scored?'Goal! · '+scene.goals+'/20':'Level '+scene.level+'/20'}</output></div>
    <div className="mini-pitch-pips" aria-label={scene.goals+' of 20 levels cleared'}>{Array.from({length:TOTAL_LEVELS},(_,i)=><i key={i} className={i<scene.goals?'cleared':i===scene.level-1?'current':''}/>)}</div>
    <div className="mini-pitch-board" tabIndex={0} role="group" aria-label="Rocket League pitch. Use left and right arrow keys to drive, and up or space to hop." onKeyDown={e=>keyboard(e,true)} onKeyUp={e=>keyboard(e,false)} onBlur={()=>{keys.current={}}}>
    <svg className="game-vignette game-vignette--rocket" viewBox="0 0 232 64" aria-hidden="true">
    <g transform={scene.reverse?"translate(232 0) scale(-1 1)":undefined}>
    <path d="M7 53H225M116 50V54" stroke="#86bdc5" strokeOpacity=".46"/>
    <path d="M111 53q5-8 10 0" fill="none" stroke="#86bdc5" strokeOpacity=".46"/>
    <g className="rl-goal" stroke="#b5d8e2" strokeWidth="1.2" fill="none">
      <path d="M192 53V15H219L225 53Z" fill="#a7dbed" fillOpacity=".07"/>
      <path d="M198 15L204 53M206 15L212 53M214 15L220 53M192 25H220M192 35H222M192 44H224" opacity=".4"/>
      <path d="M192 53V15H219" strokeWidth="2" strokeLinecap="round"/>
    </g>
    {scene.level>=6&&<g className="rl-goal-gate">
      <path d="M192 15V53" stroke={openGate?'#8dcca7':'#e9ad70'} strokeWidth={openGate?1.6:4} strokeDasharray={openGate?'3 4':undefined} strokeLinecap="round"/>
      {!openGate&&<path d="M187 24H197M187 33H197M187 42H197" stroke="#e9ad70" strokeWidth="1.7"/>}
    </g>}
    <path className="rl-goal-glow" opacity={scene.scored?1:0} d="M192 53V15H219L225 53Z" fill="#e7ba68" fillOpacity=".22" stroke="#f4d58f" strokeWidth="2"/>
    <g transform={`translate(${scene.ballX} ${scene.ballY}) rotate(${scene.spin}) translate(-124 -41)`}>
      <circle cx="124" cy="41" r="10" fill="#e8e9e6" stroke="#141f2a" strokeWidth="1"/>
      <path d="M124 35L129 39L127 45H121L119 39Z M115 37L119 39M133 37L129 39M118 48L121 45M130 48L127 45M124 35V31" fill="#42515b" stroke="#42515b" strokeWidth="1"/>
    </g>
    <g transform={`translate(${scene.carX-39} ${scene.carY-43})`}>
      <path opacity={scene.carVX>20?.8:0} d="M24 44L7 41L13 45L4 49L24 47Z" fill="#efb45e"/>
      <path d="M23 43L28 37H43L49 42L58 44V49H23Z" fill="#447eaa" stroke="#b8d7e8" strokeWidth="1.1"/>
      <path d="M31 38H42L46 42H28Z" fill="#1d394e"/>
      <path d="M23 41V36H19M18 36H25" fill="none" stroke="#b8d7e8" strokeWidth="1.6"/>
      <path d="M54 44H58" stroke="#fff0ca" strokeWidth="2"/>
      <circle cx="30" cy="49" r="4.8" fill="#17232d" stroke="#a6b4c0"/>
      <circle cx="49" cy="49" r="4.8" fill="#17232d" stroke="#a6b4c0"/>
    </g>
    </g></svg></div>
    <div className="mini-pitch-note">{complete?'All 20 levels cleared':scene.scored?'Nice shot!':scene.level>=6?(openGate?'Gate open':'Gate closed')+' · Goal '+(scene.reverse?'←':'→'):'Tap or hold · Goal →'}</div>
    <div className="mini-pitch-controls">
      {[['left','←','Drive left'],['right','→','Drive right'],['jump','Hop','Hop']].map(([key,label,name])=><button key={key} type="button" aria-label={name} disabled={scene.scored}
        onPointerDown={e=>{if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);keys.current[key]=true;tap(key)}}
        onPointerUp={()=>{keys.current[key]=false}} onLostPointerCapture={()=>{keys.current[key]=false}} onPointerCancel={()=>{keys.current[key]=false;until.current[key]=0}}
        onClick={e=>{if(e.detail===0)tap(key)}}>{label}</button>)}
      <button type="button" onClick={reset}>{complete?'Play again':scene.scored?'Next level':'Reset'}</button>
    </div>
  </div>;
}

export default function GameVignette({game}){
  if(game==='Counter-Strike 2')return <SmokeScene/>;
  if(game==='Rocket League')return <RocketScene/>;
  return null;
}
