import React from 'react';
import './streamCompanions.css';
export default function StreamCompanions(){
 const [paused,setPaused]=React.useState(false);
 return <div className={'stream-companion-walk'+(paused?' is-paused':'')} aria-label="Ren and Stimpy walking along the streaming shelf">
 <div className="stream-companion-pair" aria-hidden="true">
 <svg viewBox="0 0 170 88" width="170" height="88" xmlns="http://www.w3.org/2000/svg">
  <g stroke="#382124" strokeWidth="1.5" strokeLinejoin="round" className="stream-ren">
   <path d="M39 40 Q23 47 25 65 L38 71 47 63 47 42" fill="#eaa46e"/>
   <path d="M31 60 Q14 59 10 47" fill="none" stroke="#eaa46e" strokeWidth="4" strokeLinecap="round"/>
   <path d="M23 42 L10 60 19 59 29 49 M41 43 L59 55 51 60 43 52" fill="#eaa46e"/>
   <g className="stream-companion-legs"><path d="M31 65 L26 79 15 82 33 85 39 70 M42 65 L45 79 55 81 43 85 36 72" fill="#eaa46e"/></g>
   <path d="M30 25 Q11 9 2 14 Q-1 21 11 27 L29 33 M43 22 Q52 4 67 10 Q72 18 59 25 L49 30" fill="#eaa46e"/>
   <ellipse cx="40" cy="30" rx="17" ry="20" fill="#eaa46e"/><ellipse cx="33" cy="24" rx="7" ry="11" fill="#ffe4bc"/><ellipse cx="45" cy="24" rx="7" ry="11" fill="#ffe4bc"/><ellipse cx="35" cy="25" rx="3" ry="5" fill="#dc6483"/><ellipse cx="47" cy="25" rx="3" ry="5" fill="#dc6483"/>
   <ellipse cx="48" cy="35" rx="10" ry="5" fill="#df5b6e"/><path d="M38 43 Q45 47 50 40" fill="none"/><path d="M37 10 L34 3 M42 10 L44 2" fill="none"/>
  </g>
  <g stroke="#382124" strokeWidth="1.5" strokeLinejoin="round" className="stream-stimpy">
   <path d="M106 51 Q90 58 94 73 Q112 84 129 73 L139 50" fill="#f45f5a"/><ellipse cx="119" cy="64" rx="18" ry="20" fill="#fff6dc"/>
   <path d="M134 58 Q153 52 158 62 Q154 65 149 63 L139 69 M100 54 L79 60 Q75 65 82 67 L100 64" fill="#fff6dc"/>
   <g className="stream-companion-legs"><path d="M103 75 Q85 78 88 84 Q101 88 115 81 M126 76 Q144 77 145 84 Q131 88 121 82" fill="#f45f5a"/></g>
   <path d="M94 20 L91 3 110 13 128 11 145 4 141 25 Q158 48 143 60 Q119 75 96 57 Q82 42 94 20Z" fill="#f45f5a"/>
   <path d="M103 26 Q99 11 110 13 Q121 13 121 29 Q132 11 140 21 Q145 37 137 41 Q147 54 134 62 Q115 72 102 56 Q91 49 103 37Z" fill="#fff6dc"/>
   <ellipse cx="111" cy="29" rx="8" ry="12" fill="#fff9ba"/><ellipse cx="132" cy="29" rx="8" ry="12" fill="#fff9ba"/><ellipse cx="114" cy="30" rx="2.7" ry="5" fill="#211c24"/><ellipse cx="134" cy="30" rx="2.7" ry="5" fill="#211c24"/>
   <ellipse cx="121" cy="42" rx="15" ry="7.5" fill="#28a9de"/><path d="M104 47 Q118 57 137 45 Q135 64 121 64 Q108 62 104 47Z" fill="#432536"/><path d="M118 62 Q124 51 134 55 Q131 65 118 62" fill="#f08aa0"/>
  </g>
 </svg></div><button type="button" onClick={()=>setPaused(p=>!p)}>{paused?'Resume animation':'Pause animation'}</button>
 </div>
}
