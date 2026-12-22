import titleArt from './trailLogo.js'
import React from 'react';
import './streamCompanions.css';
function Legs({cat}){
 return <g fill={cat?'#e44b42':'#eaa46e'} strokeLinecap="round">
 {[0,1].map(i=><g key={i} className="trail-leg">
  <path className="trail-shin"/>
  <path className="trail-foot" d={cat?'M-5 -4Q-5 -7 2 -6Q14 -5 13 -1Q10 2 -4 0Z':'M-3 -5Q0 -6 3 -3Q12 -3 11 0Q3 2 -4 0Z'}/>
 </g>)}
 </g>
}
// In the support half of a stride the foot moves backward at ground speed.
// Swing the other shoe in an arc, with a bent knee and a rolling toe.
function pose(pair,distance,time,walking){
 const legs=pair.querySelectorAll('.trail-leg')
 legs.forEach((leg,i)=>{
  const cat=i>=2,side=i%2?1:-1
  const stride=cat?42:34
  const phase=(distance/stride+(i%2)*.5+(cat?.16:0))%1
  const swing=Math.max(0,2*phase-1),lift=Math.sin(Math.PI*swing)
  const dx=phase<.5?stride*(.25-phase):stride*(-.25+.5*swing)
  const x=(cat?117:36)+side*(cat?8:5),y=cat?69:63
  const fx=x+dx*walking,fy=84-lift*(cat?6:9)*walking
  const kx=x+.44*dx+lift*5*walking,ky=(y+fy-4)*.5,w=cat?5:3
  leg.firstElementChild.setAttribute('d',`M${x-w} ${y} Q${kx-w} ${ky} ${fx-w} ${fy-3} L${fx+w} ${fy-3} Q${kx+w} ${ky} ${x+w} ${y}Z`)
  leg.lastElementChild.setAttribute('transform',`translate(${fx} ${fy}) rotate(${19*walking*Math.sin(2*Math.PI*swing)})`)
 })
 pair.querySelectorAll('.trail-torso').forEach((g,i)=>{
  const phase=distance/(i?42:34)*Math.PI*2+(i?1:0)
  const breath=Math.sin(time*(i?2.2:2.85)+i)
  g.setAttribute('transform',`translate(0 ${(walking*1.3*Math.cos(2*phase))-breath}) scale(1 ${1+.012*breath})`)
  if(i===0)g.querySelector('.ren-tail').setAttribute('transform',`rotate(${walking*8*Math.sin(phase-.55)+breath*1.5} 31 60)`)
  g.querySelector('.trail-arms').setAttribute('transform',`rotate(${walking*Math.sin(phase)*10+breath*3} ${i?119:36} ${i?57:45})`)
 })
}
function Trail(){
 return <div aria-hidden="true" className="trail-forest">
 {[7,38,67,93].map((x,i)=><svg key={x} viewBox="0 0 105 126" style={{left:x+'%',height:[112,79,95,131][i],transform:'translateX(-50%) scaleX('+(i%2?-1:1)+')'}}>
 <path d="M12 112Q44 102 32 47Q24 38 16 31L34 39L40 12H47Q41 42 56 56L75 34L58 67Q60 105 80 112Z" fill="#405e57"/>
 <path d="M32 113Q52 95 41 55M43 70L29 61" stroke="#8db493" strokeWidth="3" fill="none"/>
 <path d="M19 53Q-7 46 12 28Q5 12 27 13Q43 -11 62 14Q91 6 89 26Q119 49 78 55Q58 43 46 54Z" fill={i%2?'#548870':'#457465'}/>
 <path d="M11 114Q-4 94 16 93Q17 78 32 90Q43 77 60 101Q73 73 87 98Q106 94 99 114Z" fill="#75a57c"/>
 <path d="M21 105l-6 -6m7 6l3 -10m54 14l6 -7" stroke="#c6c784" strokeWidth="2.5" fill="none"/>
 </svg>)}
 </div>
}
export default function StreamCompanions(){
 const [paused,setPaused]=React.useState(false),[tick,T]=React.useState(0)
 const pair=React.useRef(null),clock=React.useRef({time:0,story:0,played:0,distance:0,x:0,dir:1})
 React.useEffect(()=>{
  const el=pair.current,c=clock.current,motion=matchMedia('(prefers-reduced-motion: reduce)')
  let frame,last
  const draw=t=>{
   const dt=last==null||document.hidden?0:Math.min(.046,(t-last)/1000)
   last=t
   if(!document.hidden){
    c.time+=dt
    // Finish each gag once, then keep walking until the path turns.
    if(c.played<4||c.tick%20!==0)c.story+=dt
    const next=Math.floor(c.story*2)%80,beat=next%20,walking=beat<5||beat>=18
    if(beat===5&&c.tick!==next)c.played++
    if(c.tick!==next){c.tick=next;T(next)}
    const limit=Math.max(0,el.parentElement.clientWidth-174)
    if(walking){
     const step=dt*46
     c.distance+=step
     c.x+=step*c.dir
     if(limit>0&&(c.x>=limit||c.x<0)){
      c.dir=c.x>=limit?-1:1
      c.played=0
     }
    }
    c.x=Math.min(limit,Math.max(0,c.x))
    el.style.transform='translateX('+c.x+'px)'
    el.dataset.reverse=String(c.dir<0)
    c.stride=(c.stride??0)+(Number(walking)-(c.stride??0))*Math.min(1,dt*14)
    pose(el,c.distance,c.time,c.stride)
   }
   frame=requestAnimationFrame(draw)
  }
  function sync(){
   cancelAnimationFrame(frame)
   last=null
   if(!paused)pose(el,c.distance,c.time,0)
   if(!paused&&!motion.matches)frame=requestAnimationFrame(draw)
  }
  sync()
  motion.addEventListener('change',sync)
  return()=>{cancelAnimationFrame(frame);motion.removeEventListener('change',sync)}
 },[paused])
 const beat=tick%20,round=Math.floor(tick/20),flip=round===2
 const gag=['bat','sneeze','plank','hats'][round]
 const lines=[
  ['My plan is flawless!','Even the falling part?','Huff… puff…'],
  ['Don’t you dare…','Ah… ah…','ACHOO!'],
  ['Watch your step!','This one?','Down here!'],
  ['Hold on to your hat!','Which one?','Hey! That’s mine!']
 ][round]
 const speaker=beat>=5&&beat<9?'Ren':beat>=9&&beat<13?'Stimpy':
   beat>=(gag==='sneeze'?13:15)&&beat<18?(flip||gag==='hats'?'Ren':'Stimpy'):''
 const speech=lines[beat<9?0:beat<13?1:2]
 const hit=gag==='bat'&&beat>=14&&beat<18,walk=beat<5||beat>=18

 return <div className={'stream-companion-walk'+(paused?' is-paused':'')} data-rest={!walk} aria-label="Ren and Stimpy walking along the streaming shelf">
 <Trail/>
 <svg className="trail-tethers" aria-hidden="true" viewBox="193 28 363 536" preserveAspectRatio="none" strokeLinecap="round" strokeLinejoin="round">
  <g transform="translate(0 179)">
  <path d="M225 299L346 315M225 348L346 364" fill="none" stroke="#5d4330" strokeWidth="15"/>
  <path d="M225 297L346 313M225 346L346 362" fill="none" stroke="#b28a5b" strokeWidth="8"/>
  <path d="M241 385V271L255 260L267 271V385M319 385V287L331 276L343 287V385" fill="#996e49" stroke="#5d4330" strokeWidth="4"/>
  <path d="M248 294V366M326 308V379" stroke="#d6ab74" strokeWidth="4"/>
  </g>
  <path d="M211 172Q198 339 255 467Q319 323 338 123M395 148Q392 331 255 467Q457 362 507 184M240 465L268 470M241 473L267 464" stroke="#eee2bb" strokeWidth="1.9" fill="none"/>
 </svg>

 <svg className="trail-title" viewBox="193 28 363 170" role="img" aria-label="Ren and Stimpy">
 <defs>
 <filter id="title-ink" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  4 0 -4 0 -0.15"/></filter>
 <clipPath id="title-window"><path d="M193 35H556V198H468V155L433 157L409 155L390 164L360 156L353 132L327 132L318 150L271 157L263 177L248 187L235 159L220 183H193Z"/></clipPath>
 <g id="title-print"><image href={titleArt} width="738" height="414" clipPath="url(#title-window)" filter="url(#title-ink)"/></g>
 {[193,317,360,474].map((x,i)=><clipPath key={x} id={'title-cut-'+i}><rect x={x} y="28" width={[124,43,114,82][i]} height="174"/></clipPath>)}
 </defs>
 {[0,1,2,3].map(i=><g key={i} className={'balloon-letter group-'+i}><use href="#title-print" clipPath={'url(#title-cut-'+i+')'}/></g>)}
 </svg>
 <div ref={pair} data-gag={beat>=13&&beat<18?gag:''} className="stream-companion-pair" aria-hidden="true">
 {speaker&&<span className="trail-talk" data-speaker={speaker}><b>{speaker}</b> {speech}</span>}<svg viewBox="0 0 170 88" width="170" height="88" xmlns="http://www.w3.org/2000/svg">
  {gag==='plank'&&beat>=13&&beat<18&&<g className="trail-plank" stroke="#513b29" strokeWidth="1.6"><path d="M66 88L76 78L86 88Z" fill="#b79361"/><path className="trail-see-saw" d="M18 79H141V84H18Z" fill="#dfad69"/></g>}
  <g stroke="#55373c" strokeWidth="2" strokeLinejoin="round" className="stream-ren" data-dazed={hit&&flip} data-speaking={speaker==='Ren'} data-listening={speaker==='Stimpy'&&!hit}>
   <Legs cat={false}/><g className="trail-torso"><path d="M39 40 Q23 47 25 65 L38 71 47 63 47 42" fill="#eaa46e"/>
   <path className="ren-tail" d="M31 60 Q14 59 10 47" fill="none" stroke="#eaa46e" strokeWidth="4" strokeLinecap="round"/>
   <g className="trail-arms"><path d="M23 42 L10 60 19 59 29 49 M41 43 L59 55 51 60 43 52" fill="#eaa46e"/></g>
   
   <path d="M23 45L37 42 49 49 46 66 26 65Z" fill="#62854a"/><path d="M29 45L37 57 44 46M37 57V65" fill="none"/>
  <path d="M30 25 Q11 9 2 14 Q-1 21 11 27 L29 33 M43 22 Q52 4 67 10 Q72 18 59 25 L49 30" fill="#eaa46e"/>
   <ellipse cx="40" cy="30" rx="17" ry="20" fill="#eaa46e"/><g className="trail-eyes"><ellipse cx="33" cy="24" rx="7" ry="11" fill="#ffe4bc"/><ellipse cx="45" cy="24" rx="7" ry="11" fill="#ffe4bc"/><g className="trail-gaze"><circle cx="35" cy="25" r="2.5" fill="#452b32"/><circle cx="47" cy="25" r="2.5" fill="#452b32"/>
   </g></g><ellipse cx="48" cy="35" rx="10" ry="5" fill="#df5b6e"/><path className="trail-mouth" d="M38 43 Q45 47 50 40" fill="none"/><g className="ren-hat" transform="translate(40 10)"><path d="M-17 0Q-16 -21 0 -19Q16 -18 18 0" fill="#b59e64"/><path d="M-17 -4H17V1H-17Z" fill="#71943d"/><ellipse rx="25" ry="4" fill="#c4ad78"/></g><path d="M37 10 L34 3 M42 10 L44 2" fill="none"/></g>
  </g>
  <g stroke="#55373c" strokeWidth="2" strokeLinejoin="round" className="stream-stimpy" data-dazed={hit&&!flip} data-speaking={speaker==='Stimpy'} data-listening={speaker==='Ren'&&!hit}>
   <Legs cat={true}/><g className="trail-torso"><path d="M106 51 Q90 58 94 73 Q112 84 129 73 L139 50" fill="#f45f5a"/><ellipse cx="119" cy="64" rx="18" ry="20" fill="#fff6dc"/>
   <g className="trail-arms"><path d="M134 58 Q153 52 158 62 Q154 65 149 63 L139 69 M100 54 L79 60 Q75 65 82 67 L100 64" fill="#fff6dc"/></g>
   
   <path d="M96 57Q117 67 141 55L138 74Q117 83 93 72Z" fill="#66854d"/><path d="M101 61L116 71 131 59M116 71V78" fill="none"/>
  <path d="M94 20 L91 3 110 13 128 11 145 4 141 25 Q158 48 143 60 Q119 75 96 57 Q82 42 94 20Z" fill="#f45f5a"/>
   <path d="M103 26 Q99 11 110 13 Q121 13 121 29 Q132 11 140 21 Q145 37 137 41 Q147 54 134 62 Q115 72 102 56 Q91 49 103 37Z" fill="#fff6dc"/>
   <g className="trail-eyes"><ellipse cx="111" cy="29" rx="8" ry="12" fill="#fff9ba"/><ellipse cx="132" cy="29" rx="8" ry="12" fill="#fff9ba"/><g className="trail-gaze"><ellipse cx="109" cy="30" rx="2.7" ry="5" fill="#211c24"/><ellipse cx="130" cy="30" rx="2.7" ry="5" fill="#211c24"/>
   </g></g><ellipse cx="121" cy="42" rx="15" ry="7.5" fill="#28a9de"/><path className="trail-mouth" d="M107 49 Q121 61 135 49" fill="none" strokeLinecap="round"/>
  <g className="stimpy-hat" transform="translate(118 11)"><path d="M-17 0Q-16 -21 0 -19Q16 -18 18 0" fill="#b59e64"/><path d="M-17 -4H17V1H-17Z" fill="#71943d"/><ellipse rx="25" ry="4" fill="#c4ad78"/></g></g>
 </g>
 {gag==='sneeze'&&beat>=13&&beat<18&&<g className="trail-gust" stroke="#bdeeff" strokeWidth="2" fill="none" strokeLinecap="round"><path d="M100 38Q80 30 65 32M94 42Q71 47 59 40M92 49L72 55"/></g>}
 {gag==='bat'&&beat===13&&<g transform={flip?'translate(160 0) scale(-1 1)':''}><g className="trail-bat"><path d="M51 57L78 16Q85 6 94 17L55 60Z" fill="#d78a41" stroke="#563427" strokeWidth="2"/><path d="M74 27L82 32" stroke="#fcd294" strokeWidth="2"/></g></g>}
{hit&&<g transform={'translate('+(flip?40:118)+' -11)'}><ellipse rx="7" ry="9" fill="#eea171" stroke="#633932" strokeWidth="1.5"/><g className="trail-stars">{[0,120,240].map(a=><path key={a} transform={'rotate('+a+') translate(0 -16)'} d="M0 -5L2 -1 6 0 2 2 3 6 0 3 -4 5 -2 1 -5 -2 -1 -2Z" fill="#ffe478"/>)}</g></g>}
</svg></div><button type="button" onClick={()=>setPaused(p=>!p)}>{paused?'Resume animation':'Pause animation'}</button>
 </div>
}

