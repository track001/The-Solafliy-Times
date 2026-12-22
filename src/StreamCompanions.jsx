import React from 'react';
import './streamCompanions.css';
export default function StreamCompanions(){
 const [paused,setPaused]=React.useState(false)
 const [tick,T]=React.useState(0)
 React.useEffect(()=>{if(paused||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let timer=setInterval(()=>{if(!document.hidden)T(n=>(n+1)%40)},500);return()=>clearInterval(timer)},[paused])
 const beat=tick%20,flip=tick>=20
 const lines=flip?['I found a shortcut!','That’s our footprint.']:['My plan is flawless!','Even the falling part?']
 const speech=beat>=5&&beat<9?lines[0]:beat>=9&&beat<13?lines[1]:beat>=15&&beat<18?'Huff… puff…':''
 const hit=beat>=14&&beat<18,walk=beat<5||beat>=18

 return <div className={'stream-companion-walk'+(paused?' is-paused':'')} data-rest={!walk} aria-label="Ren and Stimpy walking along the streaming shelf">
 <strong className="trail-title">Ren <em>&amp;</em> Stimpy</strong>
 <div className="stream-companion-pair" aria-hidden="true">
 {speech&&<span className="trail-talk">{speech}</span>}<svg viewBox="0 0 170 88" width="170" height="88" xmlns="http://www.w3.org/2000/svg">
  <g stroke="#55373c" strokeWidth="2" strokeLinejoin="round" className="stream-ren" data-dazed={hit&&flip} data-speaking={beat>=5&&beat<9}>
   <path d="M39 40 Q23 47 25 65 L38 71 47 63 47 42" fill="#eaa46e"/>
   <path d="M31 60 Q14 59 10 47" fill="none" stroke="#eaa46e" strokeWidth="4" strokeLinecap="round"/>
   <path d="M23 42 L10 60 19 59 29 49 M41 43 L59 55 51 60 43 52" fill="#eaa46e"/>
   <g className="stream-companion-legs"><path d="M31 65 L26 79 15 82 33 85 39 70 M42 65 L45 79 55 81 43 85 36 72" fill="#eaa46e"/></g>
   <path d="M23 45L37 42 49 49 46 66 26 65Z" fill="#62854a"/><path d="M29 45L37 57 44 46M37 57V65" fill="none"/>
  <path d="M30 25 Q11 9 2 14 Q-1 21 11 27 L29 33 M43 22 Q52 4 67 10 Q72 18 59 25 L49 30" fill="#eaa46e"/>
   <ellipse cx="40" cy="30" rx="17" ry="20" fill="#eaa46e"/><ellipse cx="33" cy="24" rx="7" ry="11" fill="#ffe4bc"/><ellipse cx="45" cy="24" rx="7" ry="11" fill="#ffe4bc"/><circle cx="35" cy="25" r="2.5" fill="#452b32"/><circle cx="47" cy="25" r="2.5" fill="#452b32"/>
   <ellipse cx="48" cy="35" rx="10" ry="5" fill="#df5b6e"/><path d="M38 43 Q45 47 50 40" fill="none"/><g transform="translate(40 10)"><path d="M-17 0Q-16 -21 0 -19Q16 -18 18 0" fill="#b59e64"/><path d="M-17 -4H17V1H-17Z" fill="#71943d"/><ellipse rx="25" ry="4" fill="#c4ad78"/></g><path d="M37 10 L34 3 M42 10 L44 2" fill="none"/>
  </g>
  <g stroke="#55373c" strokeWidth="2" strokeLinejoin="round" className="stream-stimpy" data-dazed={hit&&!flip} data-speaking={beat>=9&&beat<13}>
   <path d="M106 51 Q90 58 94 73 Q112 84 129 73 L139 50" fill="#f45f5a"/><ellipse cx="119" cy="64" rx="18" ry="20" fill="#fff6dc"/>
   <path d="M134 58 Q153 52 158 62 Q154 65 149 63 L139 69 M100 54 L79 60 Q75 65 82 67 L100 64" fill="#fff6dc"/>
   <g className="stream-companion-legs"><path d="M103 75 Q85 78 88 84 Q101 88 115 81 M126 76 Q144 77 145 84 Q131 88 121 82" fill="#f45f5a"/></g>
   <path d="M96 57Q117 67 141 55L138 74Q117 83 93 72Z" fill="#66854d"/><path d="M101 61L116 71 131 59M116 71V78" fill="none"/>
  <path d="M94 20 L91 3 110 13 128 11 145 4 141 25 Q158 48 143 60 Q119 75 96 57 Q82 42 94 20Z" fill="#f45f5a"/>
   <path d="M103 26 Q99 11 110 13 Q121 13 121 29 Q132 11 140 21 Q145 37 137 41 Q147 54 134 62 Q115 72 102 56 Q91 49 103 37Z" fill="#fff6dc"/>
   <ellipse cx="111" cy="29" rx="8" ry="12" fill="#fff9ba"/><ellipse cx="132" cy="29" rx="8" ry="12" fill="#fff9ba"/><ellipse cx="114" cy="30" rx="2.7" ry="5" fill="#211c24"/><ellipse cx="134" cy="30" rx="2.7" ry="5" fill="#211c24"/>
   <ellipse cx="121" cy="42" rx="15" ry="7.5" fill="#28a9de"/><path d="M107 49 Q121 61 135 49" fill="none" strokeLinecap="round"/>
  <g transform="translate(118 11)"><path d="M-17 0Q-16 -21 0 -19Q16 -18 18 0" fill="#b59e64"/><path d="M-17 -4H17V1H-17Z" fill="#71943d"/><ellipse rx="25" ry="4" fill="#c4ad78"/></g></g>
 {beat===13&&<g transform={flip?'translate(160 0) scale(-1 1)':''}><g className="trail-bat"><path d="M51 57L78 16Q85 6 94 17L55 60Z" fill="#d78a41" stroke="#563427" strokeWidth="2"/><path d="M74 27L82 32" stroke="#fcd294" strokeWidth="2"/></g></g>}
{hit&&<g transform={'translate('+(flip?40:118)+' -11)'}><ellipse rx="7" ry="9" fill="#eea171" stroke="#633932" strokeWidth="1.5"/><g className="trail-stars">{[0,120,240].map(a=><path key={a} transform={'rotate('+a+') translate(0 -16)'} d="M0 -5L2 -1 6 0 2 2 3 6 0 3 -4 5 -2 1 -5 -2 -1 -2Z" fill="#ffe478"/>)}</g></g>}
</svg></div><button type="button" onClick={()=>setPaused(p=>!p)}>{paused?'Resume animation':'Pause animation'}</button>
 </div>
}

