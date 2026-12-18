import React from 'react';
import './gameVignette.css';

// Original miniature illustrations; no game sprites, logos, sound, or interaction.
function SmokeScene(){
  return <svg className="game-vignette game-vignette--cs" viewBox="0 0 232 64" aria-hidden="true">
    <path d="M8 53H224" stroke="#89a5c0" strokeOpacity=".25"/>
    <g fill="#b8a17e" fillOpacity=".13" stroke="#c1aa82" strokeOpacity=".47">
      <path d="M158 14H220V52H158Z"/>
      <path d="M158 26H220M158 39H220M181 14V26M201 26V39M176 39V52" fill="none"/>
    </g>
    <path d="M208 13V5M204 9H212" stroke="#80b9e7" strokeWidth="1.4" opacity=".8"/>
    <text x="187" y="36" textAnchor="middle" fill="#f4ba72" fontSize="18" fontWeight="700">A</text>
    <g className="cs-crosshair" fill="none" stroke="#9bc5df" strokeWidth="1.5" opacity=".65">
      <path d="M99 19V25M99 33V39M89 29H95M103 29H109"/><circle cx="99" cy="29" r="1" fill="#9bc5df" stroke="none"/>
    </g>
    <g className="cs-smoke-cloud" fill="#b8c6ce">
      <ellipse cx="171" cy="39" rx="44" ry="13" opacity=".47"/>
      <circle cx="149" cy="30" r="17" opacity=".57"/>
      <circle cx="172" cy="23" r="21" opacity=".62"/>
      <circle cx="194" cy="32" r="17" opacity=".48"/>
      <circle cx="164" cy="39" r="18" opacity=".48"/>
    </g>
    <g className="cs-grenade">
      <rect x="25" y="41" width="18" height="10" rx="3" fill="#536b77" stroke="#bdc5c6" strokeWidth="1"/>
      <path d="M30 41V51M38 41V51" stroke="#89b8d7" strokeWidth="2"/>
      <path d="M43 43H47V49H43M44 42L46 38H49" fill="none" stroke="#d5dad8" strokeWidth="1.2" strokeLinecap="round"/>
    </g>
  </svg>;
}

function RocketScene(){
  return <svg className="game-vignette game-vignette--rocket" viewBox="0 0 232 64" aria-hidden="true">
    <path d="M7 53H225M116 50V54" stroke="#86bdc5" strokeOpacity=".46"/>
    <path d="M111 53q5-8 10 0" fill="none" stroke="#86bdc5" strokeOpacity=".46"/>
    <g className="rl-goal" stroke="#b5d8e2" strokeWidth="1.2" fill="none">
      <path d="M192 53V15H219L225 53Z" fill="#a7dbed" fillOpacity=".07"/>
      <path d="M198 15L204 53M206 15L212 53M214 15L220 53M192 25H220M192 35H222M192 44H224" opacity=".4"/>
      <path d="M192 53V15H219" strokeWidth="2" strokeLinecap="round"/>
    </g>
    <path className="rl-goal-glow" d="M192 53V15H219L225 53Z" fill="#e7ba68" fillOpacity=".22" stroke="#f4d58f" strokeWidth="2"/>
    <g className="rl-ball">
      <circle cx="124" cy="41" r="10" fill="#e8e9e6" stroke="#141f2a" strokeWidth="1"/>
      <path d="M124 35L129 39L127 45H121L119 39Z M115 37L119 39M133 37L129 39M118 48L121 45M130 48L127 45M124 35V31" fill="#42515b" stroke="#42515b" strokeWidth="1"/>
    </g>
    <g className="rl-car">
      <path className="rl-boost" d="M24 44L7 41L13 45L4 49L24 47Z" fill="#efb45e"/>
      <path d="M23 43L28 37H43L49 42L58 44V49H23Z" fill="#447eaa" stroke="#b8d7e8" strokeWidth="1.1"/>
      <path d="M31 38H42L46 42H28Z" fill="#1d394e"/>
      <path d="M23 41V36H19M18 36H25" fill="none" stroke="#b8d7e8" strokeWidth="1.6"/>
      <path d="M54 44H58" stroke="#fff0ca" strokeWidth="2"/>
      <circle cx="30" cy="49" r="4.8" fill="#17232d" stroke="#a6b4c0"/>
      <circle cx="49" cy="49" r="4.8" fill="#17232d" stroke="#a6b4c0"/>
    </g>
  </svg>;
}

export default function GameVignette({game}){
  if(game==='Counter-Strike 2')return <SmokeScene/>;
  if(game==='Rocket League')return <RocketScene/>;
  return null;
}
