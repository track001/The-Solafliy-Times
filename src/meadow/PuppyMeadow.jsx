import IceSky from './IceSky.jsx'
import quiltArt from './quiltArt.js'
import Howie from './Howie.jsx';
import Picnic from './Picnic.jsx';
import Bench from './Bench.jsx';
import {useMeadowWeather,MeadowBackdrop,MeadowControls} from './MeadowWeather.jsx';
import React, {useEffect,useRef,useState} from 'react';
import './whimsicalMasthead.css';

const meadowScenes=[
 {name:'run',x:[.22,.30],duration:15500,walk:13000},
 {name:'gift',x:[.34,.44],duration:18000,walk:15000},
 {name:'hug',x:[.34,.44],duration:10000,walk:1200},
 {name:'run',x:[.69,.79],duration:18000,walk:15000},
 {name:'rest',x:[.39,.49],duration:24000,walk:2500}
];
function RainShell({hood=false}){
 return hood?<svg className="clear-hood" viewBox="0 0 100 74" fill="#b7deff" stroke="#75b3de" strokeWidth="3" strokeLinejoin="round">
 <path fillRule="evenodd" fillOpacity=".45" d="M7 58Q-4 44 6 18Q10 -2 32 6Q49 1 69 6Q94 -4 96 25Q105 56 84 63L52 69L14 63ZM19 53Q13 19 48 19Q84 18 81 53L52 61Z"/>
 <path d="M12 30Q14 16 27 13M87 24L89 30" stroke="white" strokeLinecap="round" fill="none" strokeWidth="2"/>
 </svg>:<svg className="raincoat" viewBox="0 0 80 48" fill="#bde3fb" stroke="#71abd4" strokeWidth="2.8" strokeLinejoin="round">
 <path fillOpacity=".54" d="M10 6L40 1L69 6Q76 20 73 42Q50 47 40 42Q29 47 6 42Q4 21 10 6Z"/>
 <path d="M40 4V42M11 32L10 38" strokeLinecap="round" fill="none"/>
 {[12,23,34].map(y=><circle key={y} cx="40" cy={y} r="1.8" fill="#f7ffff" strokeWidth="1"/>)}
 </svg>
}
function LeafUmbrella(){
 return <svg className="rain-leaf" viewBox="0 0 160 128" fill="none" stroke="#233f22" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
 <path d="M130 125L146 34" strokeWidth="8"/><path d="M130 125L146 34" strokeWidth="4" stroke="#608546"/>
 <path d="M155 47Q143 10 111 9Q60 -6 32 18Q16 26 4 53Q36 46 58 54Q65 40 73 56Q123 65 155 47Z" fill="#568445"/>
 <path d="M144 44Q105 21 22 44M110 32L87 16M90 31L70 45M123 35L105 51" stroke="#385f32" strokeWidth="2"/>
 <path d="M41 20Q62 8 77 12" stroke="#99bc69" strokeWidth="4"/>
 <ellipse cx="92" cy="15" rx="6" ry="4" fill="#d6f4ce" stroke="#acc990" strokeWidth="1.5"/>
 </svg>
}
function QuiltPair(){
 return <div className="pond-camp quilt-pair" role="img" aria-label="The puppies are tucked in under white quilts">
 {[0,1].map(i=><div key={i} className="bedroll">
  <svg viewBox={i?'270 111 190 250':'78 111 190 250'}>
   <clipPath id={'quilt-'+i}><path d={i?
    'M285 153Q291 122 312 132L330 140Q357 127 378 137Q378 108 410 133L417 145Q442 148 435 213Q453 232 449 257Q468 295 447 329Q445 362 416 351Q371 349 300 334Q272 334 277 308Q265 281 279 247Q277 235 284 225Q262 167 285 153Z':
    'M94 152Q92 109 131 118L158 132Q192 130 202 138Q212 106 236 132L241 150Q258 155 249 218Q262 232 255 257Q274 300 252 332Q248 373 210 353L108 332Q80 335 87 305Q76 280 92 244Q90 231 94 224Q78 197 94 152Z'}/></clipPath>
   <image href={quiltArt} width="578" height="384" clipPath={'url(#quilt-'+i+')'}/>
  </svg>
  <span className="dreams" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>
 </div>)}
 </div>
}
function SeatedMaltese(){
 return <div className="seated-maltese">
 <svg className="seated-body" viewBox="0 0 100 114" fill="#fffdfc" stroke="#161419" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
  <defs><radialGradient id="soft-light"><stop stopColor="#fff1c8"/><stop offset="1" stopColor="#d6d9e3"/></radialGradient></defs>
  <path fill="url(#soft-light)" stroke="none" d="M12 57Q-8 39 7 21Q21 5 45 7Q61 2 84 22Q107 48 83 61Q89 77 83 83Q97 104 66 109L13 109Q-1 100 9 86Q-1 69 12 57Z"/>
  <path fill="none" d="M10 57Q-6 45 4 27M8 21Q20 8 31 8M35 8Q41 5 46 8M51 7Q64 4 77 17M81 21Q103 44 86 56M82 39Q92 54 79 62M10 43Q7 55 16 60M11 63Q6 70 10 82M79 67Q87 74 83 82M84 87Q94 103 67 109M62 110Q57 112 54 109M10 87Q0 107 20 110Q43 114 48 108Q52 98 45 99"/>
  <path d="M13 58Q41 66 80 58" stroke="#89c5ef" fill="none"/>
  <g className="toy-tears" stroke="none">
   <path d="M31 40Q27 52 27 68M61 40Q66 53 65 68" stroke="#87baf0" strokeWidth="3.3" fill="none"/>
   <circle cx="31" cy="40" r="1.2"/><circle cx="61" cy="40" r="1.2"/>
  </g>
  <g fill="#151217" stroke="none"><ellipse cx="46" cy="38" rx="3.6" ry="2.1"/><g className="toy-dots"><circle cx="30" cy="37" r="2"/><circle cx="62" cy="37" r="2"/></g></g>
  <path className="sad-eyes" fill="none" d="M27.5 38.5Q31 38.6 33 36.6M59 36.6Q61 38.6 64.5 38.5"/>
  <path fill="none" d="M46 39V45"/><path className="soft-frown" d="M35 45 Q41 50 46 45 Q51 50 57 45" fill="none"/>
 </svg>
 <VoiceToy/>
 </div>
}

function VoiceToy(){
 return <div className="voice-toy">
  <span className="toy-speech">i love you.</span><span className="toy-speech toy-reply">i love you.</span>
  <svg viewBox="0 0 64 46" stroke="#291d19" strokeWidth="2.7" strokeLinejoin="round" strokeLinecap="round">
   <g className="toy-stuffing" fill="#edd1a0">
    <path d="M16 20C4 18 5 6 16 7Q20 6 24 4Q33 0 41 5Q45 5 49 7C61 6 60 21 49 20L48 33Q54 44 40 42L38 39H25Q18 48 15 39Z"/>
    <path d="M19 23Q32 27 45 23" stroke="#df8975" fill="none"/>
    <path d="M24 13h.2M40 13h.2M31 15h2M32 15v3M26 18q3 4 6 0q3 4 6 0" fill="none"/>
   </g>
   <path className="toy-paw left" d="M2 16Q20 14 21 26Q21 38 3 36" fill="white"/>
   <path className="toy-paw right" d="M62 16Q44 14 43 26Q43 38 61 36" fill="white"/>
  </svg>
 </div>
}

function Crossbody({white}){
 const color=white?'#ead0a1':'#fff'
 return <svg className="buddy-bag" viewBox="0 0 88 104" fill={color} stroke="#191414" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
  <path d="M69 50 Q58 69 23 80 L25 85 Q60 75 72 54Z"/>
  <path d={white?'M8 81Q7 68 19 70Q32 69 34 83Q34 92 20 90Q5 92 8 81Z':'M8 80Q5 77 9 73L6 69Q6 64 12 67L16 70Q21 68 25 70Q32 63 33 70L30 74Q37 84 29 89Q24 92 13 90Q6 89 8 80Z'}/>
  {white&&<path d="M11 73Q1 79 4 87Q10 91 12 81M28 73Q39 78 35 87Q30 92 28 81"/>}
  <path d="M16 79h.2M24 79h.2M19.5 81h1M20 81v2M16 83q2 2 4 0q2 2 4 0" fill="none"/>
 </svg>
}
function TuckedIn({nap}){
 if(nap)return <QuiltPair/>
 return <div className="pond-camp" role="img" aria-label={nap?'The puppies are asleep under white quilts':'The Maltese sips from a red mug beside the Retriever in the snow'}>
 {[false,true].map(white=>{
 const fur=white?'#fff':'#e7cda1',bag=nap?'#fff':white?'#fff1ab':'#f5a45d'
 return <div key={String(white)} className="bedroll">
 <svg viewBox="0 0 110 115" fill={bag} stroke="#191417" strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round">
 <path d={nap?'M14 50 Q4 14 28 13 Q54 7 86 14 Q104 13 96 58Z':'M14 68 C-5 -12 109 -19 95 63 L91 81 H14Z'}/>
 <g fill={fur} className="camp-face">
 <path d={nap?(white?'M24 54 Q13 38 24 25 Q8 7 28 9 L36 15 Q51 9 68 15 Q90 0 88 20 L82 25 Q98 45 79 57Z':'M22 55 Q13 42 22 27 Q0 29 5 15 Q12 9 29 20 Q47 10 68 17 Q74 -4 86 6 Q96 18 81 28 Q95 50 77 56Z'):'M27 53 C21 24 69 11 82 40 Q94 59 74 59 Q49 64 27 53Z'}/>
 {nap?<path d="M38 33q4 5 8 0M64 33q4 5 8 0" fill="none"/>:<path d="M42 42h.6M68 42h.6" strokeWidth="4"/>}
 <path d={nap?'M54 35h2M55 35v4M49 39q3 3 6 0q3 3 6 0':'M54 44h2M55 44v4M49 48q3 3 6 0q3 3 6 0'} fill="none"/>
 </g>
 <path d={nap?'M11 68Q6 40 52 44Q99 39 99 66Q108 84 99 106Q93 114 68 108L19 111Q3 112 10 94Q4 79 11 68Z':'M15 56Q39 63 80 58Q99 60 96 83Q121 105 91 108Q55 113 12 107Q-5 105 12 90Q6 73 15 56Z'}/>
 {!nap&&(white?<g className="mug-lift">
 <path d="M70 68q17 -3 11 10q-3 6 -11 3" fill="none"/>
 <path d="M37 61L72 63L69 85Q53 89 40 84Z" fill="#dc5943"/>
 <ellipse cx="54" cy="62" rx="17" ry="3" fill="#452a21"/>
 <path d="M39 66Q27 61 27 77Q28 84 40 81ZM71 69Q80 61 82 76Q83 86 69 83Z" fill="#fff"/>
 <path className="cocoa-steam" d="M43 54q-6 -5 0 -12M62 55q-5 -5 0 -10" fill="none" stroke="#fff" strokeWidth="2"/>
 </g>:<path d="M39 71 Q49 62 55 77 Q56 85 40 85 Q35 79 39 71Z"/>)}
 </svg>
 {nap&&<span className="dreams" aria-hidden="true"><i>z</i><i>z</i><i>Z</i></span>}
 </div>
 })}
 </div>
}

function ParkPortrait({white}){
 return <svg className="park-portrait" viewBox="0 0 88 60" fill="var(--fur)" stroke="var(--ink)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
 {white?<g>
   <path d="M24 58 Q9 51 13 35 Q14 29 17 24 L10 23 Q5 22 6 16 L8 6 Q10 1 15 3 L25 11 Q33 6 39 9 Q45 6 55 10 L62 3 Q66 0 70 4 L79 14 Q83 22 72 24 Q74 28 75 35 Q79 50 65 58" stroke="none"/>
   <path fill="none" d="M21 55 Q13 50 13 42 M13 37 Q13 32 17 26 M14 23 Q5 25 6 16 Q4 10 9 8 Q10 1 16 5 L23 10 M19 15 Q24 9 31 9 M37 9 Q44 6 53 10 M57 10 Q60 1 67 4 Q72 2 74 9 Q85 21 70 23 M72 28 Q76 33 75 38 M75 44 Q75 51 67 55"/>
  </g>:<>
   <path d="M21 56 Q10 46 15 30 L17 26 L24 16 Q41 4 63 16 L71 29 Q80 47 67 56" stroke="none"/>
   <path d="M21 55 Q9 45 17 26 M22 17 Q40 3 64 16 M71 29 Q80 45 67 55" fill="none"/>
   {[false,true].map(right=><g key={String(right)} transform={right?'translate(88 0) scale(-1 1)':undefined}>
    <path className={right?'flop far-ear':'flop near-ear'} d={right?'M24 16 C15 13 12 0 3 6 C-6 16 7 30 18 29':'M24 16 C16 12 17 0 7 3 C-5 8 2 26 17 26'}/>
   </g>)}
  </>}
 </svg>
}
function ParkBody({white}){
 return <svg className="park-body" viewBox="0 0 88 104" stroke="var(--ink)" fill="var(--fur)" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round">
  <path d="M22 44 Q10 54 14 63 Q9 73 14 78 Q17 91 44 90 Q71 91 74 78 Q79 71 74 64 Q78 51 66 44Z" stroke="none"/>
  {[false,true].map(right=><g key={String(right)} transform={right?'translate(88 0) scale(-1 1)':undefined}>
   <g className={'plush-foot '+(right?'right-paw':'left-paw')}>
    <path d="M14 72 Q12 97 24 98 Q34 100 39 92 Q41 89 45 89 L45 71Z" stroke="none"/>
    <path d={white?'M14 75 Q13 81 15 86 M16 91 Q18 99 27 98 M33 97 Q38 96 40 91 L44 89':'M14 74 Q12 97 24 98 Q34 100 39 92 Q41 89 44 89'} fill="none"/>
   </g>
  </g>)}
  <path className="outline" d={white?'M21 48 Q12 51 14 60 M14 64 Q9 69 14 76 M74 76 Q79 71 74 65 M75 59 Q78 53 68 48':'M20 47 Q11 55 14 63 Q10 69 14 76 M74 76 Q78 70 74 64 Q77 54 68 47'} fill="none"/>
 </svg>
}
// Capture only at scene boundaries. Blend into each new CSS animation's
// moving pose without polling layout during ordinary animation frames.
class PoseBlend extends React.Component {
 root=React.createRef()
 getSnapshotBeforeUpdate(prev){
   if(prev.pose===this.props.pose||matchMedia('(prefers-reduced-motion: reduce)').matches)return null
   return [...this.root.current.querySelectorAll('.dog-rig,.dog-head,.dog-front-leg,.dog-face,.flop,.dog-tail,.plush-foot')].map(node=>{
     const {transform,rotate,translate,scale,opacity}=getComputedStyle(node)
     return [node,{transform,rotate,translate,scale,opacity,offset:0}]
   })
 }
 componentDidUpdate(prev,state,poses){
   poses?.forEach(([node,pose])=>{
     if(node.isConnected&&node.animate)node.animate([pose],{duration:350,easing:'ease-out'})
   })
 }
 render(){return React.cloneElement(this.props.children,{ref:this.root})}
}
export function MaltesePuppet({variant,scene,x,walk,frozen,winter,fall,summer,rain,christmasJacket=false,christmasCap=false,christmasChopsticks=false,christmasScarf=false,christmasGasp=false}){
 const running=scene==='run'||scene==='meet'||scene==='approach'||scene==='carry';
 const pair=['gift','hug','rest','bench','meet','eat','approach','squish','icecream','catch','balance','rainplay','rainhold','sun','breeze'].includes(scene);const pairCenter=scene==='bench'?33:scene==='rest'?40:scene==='eat'||scene==='approach'?43:40;const spread=scene==='squish'?33:['rainplay','rainhold'].includes(scene)?45:scene==='hug'?30:scene==='gift'?39:scene==='rest'?58:37;
 return <PoseBlend pose={scene+rain}><span className={'meadow-dog meadow-dog-'+variant} data-scene={scene==='rest'?'pause':scene} data-running={running} data-rain={rain} data-winter={winter} data-fall={fall} data-summer={summer} data-ice={scene==='ice'&&frozen} style={{'--dog-x':pair?'calc('+pairCenter+'% + '+(variant==='snow'?-spread:spread)+'px)':x*100+'%','--dog-travel':walk+'ms'}} aria-hidden="true">
  <span className="dog-ground-shadow"/>
  <span className="dog-rig">
   <span className="dog-tail"/>

   <ParkBody white={variant==='snow'}/>{christmasJacket&&<svg className="cs-knit-jacket-full" viewBox="0 0 88 104" aria-hidden="true"><defs><pattern id="cs-knit-weave" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="4" fill="#d1d1ce"/><path d="M1 0V4M2 0V4" stroke="#a6a9a9" strokeWidth=".5" opacity=".8"/></pattern></defs><path d="M21 43Q10 50 13 62Q9 73 14 79Q20 89 44 90Q68 89 74 79Q79 72 75 63Q77 51 66 43Z" fill="url(#cs-knit-weave)" stroke="#73777b" strokeWidth="2.6" strokeLinejoin="round"/><path d="M15 78Q44 87 73 78L72 84Q44 94 16 84Z" fill="#b7bbbd" stroke="#73777b" strokeWidth="1.4"/><path d="M28 47Q34 52 44 65Q54 52 60 47L57 58L46 67H42L31 58Z" fill="#e4c398" stroke="#73777b" strokeWidth="1.6"/><path d="M28 47L34 50L44 65L32 59Z M60 47L54 50L44 65L56 59Z" fill="#b7bbbd" stroke="#73777b" strokeWidth="1.2"/><path d="M44 65V76" stroke="#e2e5e4" strokeWidth="1.6"/><rect x="42.4" y="65" width="3.2" height="5" rx="1" fill="#b2b9be"/><path d="M57 67h8" stroke="#92999c" strokeWidth="1.5"/></svg>}
   <span className="dog-front-leg dog-arm-left"/><span className="dog-front-leg dog-arm-right"/>{christmasChopsticks&&<svg className="cs-held-chopsticks" viewBox="0 0 88 104" aria-hidden="true"><g transform={variant==='honey'? "translate(88 0) scale(-1 1)" : undefined} strokeLinecap="round"><path d="M19 72L-7 51M16 76L-9 56" stroke="#4d3325" strokeWidth="3.5"/><path d="M19 72L-7 51M16 76L-9 56" stroke="#d7b685" strokeWidth="1.8"/></g></svg>}{christmasScarf&&<svg className="cs-grey-scarf" viewBox="0 0 88 104" aria-hidden="true"><path d="M17 48Q44 57 69 48L69 57Q46 67 17 57Z" fill="#91969b" stroke="#383a3c" strokeWidth="2.5"/><path d="M48 56L64 54L65 82L50 85Z" fill="#aeb2b5" stroke="#383a3c" strokeWidth="2.4"/><path d="M52 78L64 76M53 81L65 79M23 54Q44 61 65 54" stroke="#70767a" strokeWidth="1.2"/></svg>}
   {christmasJacket&&<svg className="cs-knit-collar-overlay" viewBox="0 0 88 104" aria-hidden="true"><path d="M14 48Q20 55 34 56L44 68 31 62Q19 60 14 56Z M74 48Q68 55 54 56L44 68 57 62Q69 60 74 56Z" fill="#d0d2d2" stroke="#797d80" strokeWidth="1.1"/><path d="M18 53l3 6m3-5 3 7m3-5 3 6m37-9-3 6m-3-5-3 7m-3-5-3 6" stroke="#a9adae" strokeWidth=".7"/></svg>}<span className="dog-collar"><i/></span>{rain&&<RainShell/>}
   {variant==='honey'&&['rainplay','rainhold'].includes(scene)&&<LeafUmbrella/>}
   {variant==='snow'&&['carry','run'].includes(scene)&&<span className="dog-squishy-duck"><span className="squishy-body"/><span className="squishy-head"/><span className="squishy-cap"/><span className="squishy-jacket"/><span className="squishy-feet"/></span>}
   {summer&&!rain&&<span className="dog-summer-visor"/>}{scene==='icecream'&&<span className="dog-icecream"><i/><b/></span>}
   {variant==='honey'&&scene==='gift'&&<span className="dog-flower"><i/><b/></span>}
   <Crossbody white={variant==="snow"}/>
   {scene==='pushie'&&variant==='snow'&&<SeatedMaltese/>}
   {scene==='pushie'&&variant==='honey'&&<><span className="whistling"><i>♪</i><i>♫</i><i>♪</i></span><i className="comfort-kiss cheek-kiss">♥</i><svg className="pat-paw" viewBox="0 0 88 104"><path d="M18 54Q10 48 0 47C-12 46 -12 60 0 62Q10 64 16 69" stroke="#181414" strokeWidth="3.4" fill="var(--fur)" strokeLinecap="round"/></svg></>}
   {scene==='eat'&&variant==='snow'&&<span className="thermometer"><i/></span>}
   {scene==='eat'&&variant==='honey'&&<span className="sneeze">Achoo!</span>}
   <span className="dog-head">
    <ParkPortrait white={variant==='snow'}/>{christmasCap&&<span className="cs-flat-cap"><i/></span>}{(winter||fall)&&!rain&&<span className="dog-winter-scarf"/>}
    {winter&&!rain&&<span className="dog-beanie"/>}{rain&&<RainShell hood/>}
    <span className="dog-face">
    {variant==='honey'&&scene==='eat'&&<><i className="cream-dot"/><i className="wipe-tissue"/></>}
    {variant==='snow'&&scene==='gift'&&<i className="kiss-mark">♥</i>}
     <i className="dog-eye dog-eye-left"/><i className="dog-eye dog-eye-right"/>
     <i className="dog-cheek dog-cheek-left"/><i className="dog-cheek dog-cheek-right"/>
     <svg className="plush-mouth" viewBox="0 0 28 22" stroke="#171214" strokeWidth="3.1" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path className="plush-nose" d="M9.9 3.1C10 .7 18 .7 18.1 3.1Q18.2 4.7 15.2 6.8Q14 7.7 12.8 6.8Q9.8 4.7 9.9 3.1Z" fill="#171214" stroke="none"/>
      {christmasGasp?<><path d="M14 6V9" strokeWidth="1.8"/><ellipse cx="14" cy="15" rx="5.3" ry="6" fill="#38272b" stroke="#171214" strokeWidth="1.5"/></>:<><path className="tiny-tongue" d="M8 12 C9 23 19 22 20 12 Q17 12 14 10 Q11 12 8 12Z" fill="#c97567" strokeWidth="2.6"/><path className="dog-smile" d="M14 5L14 9 M3 10 Q9 15 14 9 Q19 15 25 10"/></>}
     </svg>
    </span>
   </span>
  </span>
 </span></PoseBlend>
}
const treatNames=['Tong Tong tteokbokki','LA galbi on rice','Japanese strawberry sandos','COATI strawberries and cream','Iced vanilla breve latte and hot Irish cream breve'];
function PinkDuck({scene}){
 return <span className="meadow-shared-ducky" data-play={scene}><span className="dog-squishy-duck"><span className="squishy-body"/><span className="squishy-head"/><span className="squishy-cap"/><span className="squishy-jacket"/><span className="squishy-feet"/></span></span>;
}
// Takeoff time, flight duration, peak height, and lateral landing offset.
const jumps=[[1100,410,9,-4],[1990,560,17,3],[3900,340,6,6],[4570,410,10,0],[6360,690,22,-7],[8920,500,14,-1],[9790,380,8,5],[11600,570,17,1],[13800,370,7,-6],[14550,340,6,-2],[15310,650,21,6],[17780,460,11,2],[19600,540,15,0]]
const littleJumps=jumps.filter((_,i)=>i!==3&&i!==8).map(([t,d,h,x],i)=>[t+280+i%3*50,d*.86,h*.62,x*.72])
function RainPlay({active,little=false}){
 const hops=little?littleJumps:jumps
 const pool=useRef(null)
 React.useLayoutEffect(()=>{
   if(!active)return
   const rig=little?pool.current.closest('.howie').querySelector('svg'):pool.current.closest('.ti-puppy-meadow').querySelector('.meadow-dog-snow .dog-rig')
   const frames=[]
   let last=0
   for(const [i,[start,duration,height,x]] of hops.entries()){
     const pose=(t,dx,y,sy=1)=>frames.push({offset:t/21500,transform:'translate('+dx+'px,'+y+'px) scale('+(2-sy)+','+sy+')'})
     pose(start-180,last,0);pose(start-95,last,0,.935)
     for(let i=0;i<=18;i++){
       const f=i/18
       pose(start+duration*f,last+(x-last)*f,-4*height*f*(1-f))
     }
     pose(start+duration+75,x,0,.92);pose(Math.min(start+duration+280,(hops[i+1]?.[0]??21740)-185),x,0)
     last=x
   }
   const motion=rig.animate(frames,{duration:21500,fill:'both'})
   return()=>motion.cancel()
 },[active,hops,little])
 const water=<span ref={pool} className={little?'paw-pool':'rain-puddle'}>
 {active&&hops.map(([t,d,h,x])=><span className="splash-hit" key={t} style={{'--hit':(t+d)+'ms','--splash':(-h-4)+'px',left:'calc(50% + '+x+'px)'}}><i/><i/><i/><i/></span>)}
 </span>
 return little?water:<div className="meadow-rain-props" aria-hidden="true">{water}</div>
}

function AppleTree(){
 return <svg viewBox="0 0 168 164" className="apple-tree" aria-hidden="true">
 <defs><g id="ripe-apple"><path fill="#b7342a" stroke="#712c22" strokeWidth="1.4" d="M0 -5C-11 -11 -10 9 -2 7Q0 6 2 7C10 9 11 -11 0 -5Z"/><path d="M0 -4L-1 -10" stroke="#63432b" strokeWidth="2"/><path fill="#607331" d="M0 -7Q2 -14 8 -11Q6 -6 0 -7"/><circle cx="-4" cy="-2" r="1.6" fill="#ffd6a5"/></g></defs>
 <path d="M70 158Q82 128 78 94L46 53 81 81 97 38 91 89 128 61 93 105Q88 136 99 158" fill="#845033" stroke="#563923" strokeWidth="3"/>
 <path d="M23 78C-6 64 12 30 35 33Q41 5 69 14Q95 -4 117 20Q151 14 149 48C177 69 145 102 122 90Q104 108 82 92Q48 105 23 78" fill="#aa622e" stroke="#784429" strokeWidth="3"/>
 {[[42,52,28],[71,40,29],[112,44,30],[135,59,18],[83,70,25],[34,70,19]].map(([x,y,r],i)=><circle key={x} cx={x} cy={y} r={r} fill={['#dc9033','#e7a745','#d98932'][i%3]}/>)}
 {[[43,43],[103,30],[123,57],[81,64],[23,65],[70,33]].map(([x,y])=><use key={x} href="#ripe-apple" x={x} y={y}/>)}
 <path d="M68 148Q84 120 100 148" fill="none" stroke="#754327" strokeWidth="4"/>
 {[-1,1,-1,1].map((side,i)=><g key={i} transform={'translate('+(84+side*18)+' 85)'}><use href="#ripe-apple" className="pick-fruit" style={{'--wait':(3+i*6)+'s','--dx':(-side*(i<2?10:15))+'px','--dy':(i<2?64:57)+'px'}}/></g>)}
 <path d="M62 146H106L101 161H67Z" fill="#d09350" stroke="#724323" strokeWidth="2"/><path d="M64 151H104M66 156H102" stroke="#89572d" strokeWidth="2"/>
 </svg>
}

export function SheepProcession({personal=false}){
 const m=useMeadowWeather(),[expanded,show]=useState(true)
 return <div className="meadow-wrap">
  {expanded&&<PuppyScene key={personal?'personal':'public'} m={m} personal={personal}/>}
  <div className="park-controls"><MeadowControls m={m}/><button type="button" aria-expanded={expanded} onClick={()=>show(v=>!v)}>{expanded?'Hide Puppies':'Show Puppies'}</button></div>
 </div>
}
function PuppyScene({m,personal}){
 const rain=m.condition==='rain'
 const pair=(name, duration=7000,x=[.34,.44])=>({name,x,duration,walk:950});
 const scenes=[pair(rain?'rainplay':'run',rain?21500:9000,[.25,.34]),...(personal?[pair('hug')]:[]),pair('squish',8500),pair('catch',7500),pair('balance',8500),pair(m.frozen?'ice':'ducks',m.frozen?10500:8000,m.frozen?[.78,.88]:[.57,.64]),pair(m.frozen?'build':'fish',9000,[.55,.64]),pair(m.flowers&&personal?'gift':'breeze'),pair(rain?'rainhold':'sun',rain?14000:8000),m.season==='fall'&&!m.frozen?pair('apples',30000):pair('breeze',6500),pair('carry'),pair('bench'),m.condition==='snow'?pair('camp',16500):pair('rest',14000),...(personal?[pair('chess',23000),pair('rest',13000),pair('readcube',17300)]:[]),pair('rest',12000)];
 const [transfer,stage]=useState(null),[pushie,hugToy]=useState(false)
 const lastIce=useRef(m.frozen),cancelTrip=useRef(()=>{})
 const [nap,sleep]=useState(false)
 const [solved,finish]=useState(false)
 const [index,setIndex]=useState(0),[treat,setTreat]=useState(null),[serving,setServing]=useState(-1),[reduced,setReduced]=useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
 useEffect(()=>{const motion=window.matchMedia('(prefers-reduced-motion: reduce)'),onChange=()=>setReduced(motion.matches);motion.addEventListener('change',onChange);return()=>motion.removeEventListener('change',onChange)},[]);
 useEffect(()=>{if(rain){setIndex(0);setTreat(null)}},[rain]);
 React.useLayoutEffect(()=>{
   const changed=lastIce.current!==m.frozen
   lastIce.current=m.frozen
   if(nap||reduced){stage(null);return}
   if(!changed)return
   setTreat(null);serve(null);hugToy(false);setIndex(scenes.findIndex(s=>s.name==="rest"))
   const steps=m.frozen?['meet','pick','carry','dip','lift','fill','home','place']:['meet','pick','carry','dip','tip','release','home','place']
   steps.push('stroll','look','return')
   const at=[0,3250,4150,7050,8150,9450,10600,13500,14900,18800,20100]
   stage(steps[0])
   const timers=at.slice(1).map((ms,i)=>setTimeout(()=>stage(steps[i+1]||null),ms))
   cancelTrip.current=()=>timers.forEach(clearTimeout);return cancelTrip.current
 },[m.frozen,nap,reduced])
 function walkBack(){
   if(transfer==='return')return
   cancelTrip.current()
   stage('return')
 }
 useEffect(()=>{
   if(transfer!=='return')return
   const end=setTimeout(()=>stage(null),2800)
   return()=>clearTimeout(end)
 },[transfer])
 const kind=serving%treatNames.length
 const tea=personal&&kind===4&&serving>=treatNames.length
 const treatName=tea?'Starbucks Medicine Ball tea and a temperature check':(personal?treatNames:['Rice cakes','Grilled ribs and rice','Strawberry sandwiches','Strawberries and cream','Warm and cold drinks'])[kind]
 useEffect(()=>{if(!pushie)return;const t=setTimeout(()=>hugToy(false),16200);return()=>clearTimeout(t)},[pushie])
 const [snack,serve]=useState(null),nextSnack=React.useRef('Pig Ear')
 const untilSnack=useRef(3),automatic=useRef(false)
 const duration=scenes[index].duration
 useEffect(()=>{
   if(nap||pushie||transfer||reduced||treat)return
   const timer=setTimeout(()=>{
     if(!snack&&--untilSnack.current<=0){
       untilSnack.current=3+Math.floor(Math.random()*4)
       automatic.current=true
       setServing(v=>(v+1)%(2*treatNames.length))
       setTreat('approach')
     }else setIndex(v=>(v+1)%scenes.length)
   },duration)
   return()=>clearTimeout(timer)
 },[index,treat,reduced,nap,rain,m.condition,pushie,transfer,snack,duration])
 useEffect(()=>{if(!treat)return;const timer=setTimeout(()=>{
   if(treat==='approach'){setTreat('eat');return}
   if(automatic.current)setIndex(v=>(v+1)%scenes.length)
   setTreat(null)
 },treat==='approach'?1300:[6400,6500,11600,14000,21000][kind]);return()=>clearTimeout(timer)},[treat,kind]);
 const current=nap?{name:'nap'}:transfer?pair('handoff'):pushie?pair('pushie',16200,[.33,.52]):treat?{name:treat,x:[.43,.57],walk:850}:reduced?{name:rain?'rainplay':'rest',x:[.39,.49],walk:0}:scenes[index];
 const tucked=nap||current.name==='camp'
 useEffect(()=>{
  if(!snack)return
  const end=setTimeout(()=>serve(null),15000)
  return()=>clearTimeout(end)
 },[snack])
 function giveHowie(){
  if(treat||snack)return
  serve(nextSnack.current)
  nextSnack.current=nextSnack.current==='Pig Ear'?'Beef Jerky':'Pig Ear'
 }
 const [feeder,feed]=useState('honey')
 const streak=React.useRef(0)
 useEffect(()=>{if(current.name==='ducks'){
  if(streak.current||Math.random()<.68){feed(v=>v==='honey'?'snow':'honey');streak.current=0}
  else streak.current++
 }},[current.name])
 const [cleaning,setCleaning]=useState(false)
 const activity=cleaning&&current.name==='rest'?'Cleanup':treat?(personal?['Rice Cakes','Galbi','Sandos','COATI',tea?'Hot Tea':'Coffee']:['Rice Cakes','Grilled Ribs','Sandwiches','Berries','Drinks'])[kind]:({
   nap:'Nap Time',camp:'Cocoa',handoff:transfer==='return'?'Walking Back':transfer==='stroll'?'Strolling':transfer==='look'?'Pond View':'Betta Move',pushie:'Plushie',rainhold:'Warm Up',chess:'Chess',readcube:'Cube Solve',
   run:'Running',carry:'Duck Walk',squish:'Squishy Duck',catch:'Catch',balance:'Balance',gift:'Sunflower',hug:'Hug',
   apples:'Apples',rest:'Resting',bench:'Bench',build:'Snowman',ducks:'Feed Ducks',ice:'Ice Watch',fish:'Fish Watch',sun:'Sky Watch',breeze:'Breeze',rainplay:'Splash'
 })[current.name]
 const status={apples:'Picking apples together and filling the basket',pushie:'Three squeezes, a cheek kiss and two pats. The toy says i love you once more.',handoff:m.frozen?'Bringing the bettas to their warm bowl':'Returning the bettas to open water',rainhold:personal?'Howie asks to warm up inside the white puppy’s coat':'The little dog warms up inside the white puppy’s coat',chess:'Bench chess · open game',readcube:'E-reader and nine-second cube solve',run:'Two puppies running together',carry:'The white puppy carries her pink squishy duck',squish:'The puppies squeeze the pink duck together',catch:'The puppies toss and catch their pink duck',balance:'The puppies balance their pink duck on each other’s heads and laugh',gift:'The apricot puppy picks a flower for the white puppy',hug:'The puppies hug',rest:'The puppies rest together',approach:'The puppies approach their '+treatName,eat:'The puppies share '+treatName,bench:'The puppies sit together on the park bench',build:'The puppies build a snowman',ducks:'The puppies feed the ducks from the shore',ice:'The puppies turn to watch a shooting star over the frozen pond',fish:'The puppies watch the betta fish swim',sun:'The puppies point at the sky',breeze:'The puppies shiver in the breeze',rainplay:'The apricot puppy holds a large green leaf over the white puppy as she splashes in a puddle'}[current.name];
 return <div className="ti-puppy-meadow" data-tea={tea&&treat==="eat"} data-transfer={transfer} data-feeder={feeder} data-mate={solved&&current.name==="chess"} data-solved={solved&&current.name==='readcube'} data-snack={treat==='eat'?kind:-1} data-season={m.season} data-light={m.light} data-weather={m.condition} data-frozen={m.frozen} data-scene={current.name} style={{'--twilight-depth':m.twilightDepth}} role="region" aria-label="Animated Maltese meadow">
  {solved&&current.name==='chess'&&<span className="mate-heart" aria-hidden="true">♥</span>}
  {current.name==='ice'&&<IceSky/>}
  <MeadowBackdrop transfer={transfer} m={m} scene={current.name} personal={personal}/>
  <Howie personal={personal} puddle={<RainPlay active={!reduced} little/>} onCleanup={setCleaning} snack={snack} frozen={m.frozen} reduced={reduced||tucked} weather={m.condition} season={m.season} scene={current.name} spill={treat==='eat'&&(kind===2||kind===3)} sandwich={kind===2}/>
  {tucked?<TuckedIn nap={nap}/>:<div className="meadow-actors" aria-label={status}>{['snow','honey'].map((variant,i)=><MaltesePuppet key={variant} frozen={m.frozen} winter={m.frozen||m.season==='winter'} fall={m.season==='fall'} summer={m.season==='summer'} rain={rain} variant={variant} scene={['chess','readcube'].includes(current.name)?'bench':current.name} x={current.x[i]} walk={current.walk}/>)}</div>}
  {['chess','readcube'].includes(current.name)&&<Bench onFinish={finish} key={current.name} chess={current.name==='chess'}/>}
  {['squish','catch','balance'].includes(current.name)&&<PinkDuck scene={current.name}/>}
  {rain&&!m.frozen&&<span className="pool-still"/>}{['rainplay','rainhold'].includes(current.name)&&<RainPlay active={!reduced&&current.name==='rainplay'}/>}{current.name==='apples'&&<AppleTree/>}
  {current.name==='hug'&&<span className="meadow-love" aria-hidden="true">♥</span>}
  {treat==='eat'&&<div className="snack-stage"><Picnic personal={personal} tea={tea} kind={kind} label={treatName}/></div>}
  <div className="meadow-tools"><button aria-label={treat?'Sharing '+treatName:'Give a treat'} type="button" onClick={()=>{automatic.current=false;setServing(v=>(v+1)%(2*treatNames.length));setTreat(reduced?'eat':'approach')}} disabled={nap||pushie||!!transfer||!!treat||!!snack}><span className="tool-long">{treat?'Sharing…':'Give a treat'}</span><span className="tool-short">Treat</span></button><button type="button" onClick={()=>{if(pushie){hugToy(false);return}if(transfer){walkBack();return}setTreat(null);setIndex(v=>(v+1)%scenes.length)}} disabled={nap||reduced||transfer==='return'} className="next-activity"  aria-label="Next activity" aria-describedby="meadow-now"><span className="tool-long">Next Activity</span><span className="tool-short">Next</span><small id="meadow-now">{activity}</small></button><button type="button" aria-label={personal?"Give Howie a Treat":"Give little dog a treat"} disabled={pushie||!!transfer||tucked||!!snack||!!treat||current.name==='rainhold'} onClick={giveHowie}><span className="tool-long">{snack||(personal?'Give Howie a Treat':'Little dog treat')}</span><span className="tool-short">{personal?"Howie":"Little dog"}</span></button>
  <label className="nap-switch"><input type="checkbox" checked={nap} onChange={e=>{setTreat(null);serve(null);hugToy(false);sleep(e.target.checked);if(!e.target.checked)setIndex(0)}}/>Nap Time</label>
  {personal&&<button type="button" aria-pressed={pushie} disabled={nap||!!transfer||!!snack||!!treat} onClick={()=>hugToy(v=>!v)}>Plushie</button>}</div>
 </div>;
}

