import React,{useEffect,useState} from 'react'
import {createPortal} from 'react-dom'
import {helpUser,loadListeningCard} from './accountStorage.js'
import './listeningStar.css'

const tracks=[
 ['Parfum d’étoiles','G3_WW8XRqes'],
 ['Asleep Among Endives','9aED02XuLwo'],
 ['Dawn in the Adan','2L3OCqW76hE'],
 ['bouquet','1XTzo1q4nF8'],
 ['いきのこり●ぼくら','4kzYOqNRrco']
]
// Cutouts use the original 447 px artwork. Keep all image data in the signed-in player.
const bodyInk='M159 169 L164 166 L178 162 L195 149 L218 143 L245 144 L260 145 L272 141 L283 132 L288 132 L291 139 L294 144 L289 149 L279 155 L269 163 L263 168 L251 176 L232 185 L216 189 L198 186 L180 182 L159 174 Z'
const stars=[
 [166,159,'M157 164L159 154L175 151L175 159L165 166Z',.03],
 [234,139,'M230 135H239V143H230Z',.16],
 [248,137,'M242 133H253V142H242Z',.28],
 [267,140,'M263 136H272V142L263 144Z',.403],
 [295,134,'M290 130H302V140H292Z',.54],
 [294,153,'M290 149H300V159H289Z',.69],
 [271,166,'M265 168L274 160H277V171H265Z',.88]
]
const letters=[
 'M146 177H159V185H146Z','M159 184H181V194H159Z',
 'M181 187H199V199H181Z','M199 190H215V199H199Z',
 'M215 190H229V199H215Z','M229 189H244V197H229Z',
 'M244 184H253V196H244Z','M253 182H266V193H253Z',
 'M267 180L279 174V189H267Z','M279 168H293V182H279Z',
 'M151 199H173V206H151Z','M173 198H189V206H173Z',
 'M189 199H203V207H189Z','M203 199H226V208H203Z',
 'M226 198H239V209H226Z','M239 198H256V207H239Z',
 'M256 196H274V206H256Z','M278 194H297V204H278Z'
]
const planets=['M179 136H203V145L186 152H179Z','M205 123H234L229 134L221 143H205Z']
function inkTiming(i){
 return {'--spark':(3.2+(i*13%23)/6)+'s','--delay':(-i*1.717-.4)+'s','--sway':(6+i%6*.68)+'s','--lean':(i%2?1.6:-1.6)+'px'}
}
function reduceMotion(){return window.matchMedia('(prefers-reduced-motion: reduce)').matches}
function listenMotion(fn){
 const m=window.matchMedia('(prefers-reduced-motion: reduce)')
 m.addEventListener('change',fn)
 return ()=>m.removeEventListener('change',fn)
}
function MoonWhale({id,still}){
 const tail=[
 'M234 163 C251 162 269 158 280 143 C284 131 294 126 304 127 Q302 137 287 145 Q298 145 304 155 Q289 158 280 149 C265 170 249 179 229 180Z',
 'M234 163 C251 165 268 179 282 171 C291 162 301 164 305 166 Q300 174 289 175 Q298 181 298 190 Q286 188 281 178 C260 183 246 179 229 180Z',
 'M234 163 C253 153 264 140 273 132 C276 120 285 115 294 115 Q294 125 281 133 Q292 132 300 140 Q285 146 275 139 C263 150 251 172 229 180Z'
 ]
 const body='M159 163 C170 145 200 141 221 149 Q234 153 249 165 Q244 177 230 181 C207 191 177 189 161 176 Q154 170 159 163Z'
 return <g className="moon-whale" strokeLinecap="round" strokeLinejoin="round">
  <defs>
   <linearGradient id={id+'sea'} x1="0" y1="0" x2="0.4" y2="1">
    <stop stopColor="#628d92"/><stop offset=".42" stopColor="#315666"/><stop offset="1" stopColor="#132a41"/>
   </linearGradient>
   <linearGradient id={id+'silk'}><stop stopColor="#fff4c6"/><stop offset="1" stopColor="#d6b27a"/></linearGradient>
  </defs>
  <g stroke="#ecd39c" strokeWidth=".85" fill={'url(#'+id+'sea)'}>
   <path className="far-fin" d="M210 163 Q223 143 246 143 Q238 155 226 164Z"/>
   <path d={tail[0]}>{!still&&<animate attributeName="d" dur="5.8s" repeatCount="indefinite" values={[tail[0],tail[1],tail[0],tail[2],tail[0]].join(';')} calcMode="spline" keyTimes="0;0.25;0.5;0.75;1" keySplines=".42 0 .58 1;.42 0 .58 1;.42 0 .58 1;.42 0 .58 1"/>}</path>
   <g className="whale-breath">
    <path d={body} stroke="none"/>
    <path d="M247 164 Q234 153 221 149 C200 141 170 145 159 163 Q154 170 161 176 C177 189 207 191 230 181" fill="none"/>
    <path d="M159 170 Q181 178 201 172 Q213 177 232 180 C210 190 177 189 161 176Z" fill={'url(#'+id+'silk)'} stroke="none"/>
    {[0,1,2].map(i=><path key={i} fill="none" stroke="#987455" strokeWidth=".38" d={'M'+(163+i*4)+' '+(174+i*2)+' Q185 '+(182+i*2)+' 204 '+(175+i*3)}/>)}
    <path d="M167 160 Q185 146 210 151" stroke="#b6ebde" strokeWidth=".6" fill="none"/>
    <ellipse className="whale-eye" cx="180" cy="165" rx="1.65" ry="1.85" fill="#102332" stroke="#f5deae" strokeWidth=".45"/>
    <circle cx="179.6" cy="164.3" r=".43" fill="white" stroke="none"/>
    <path d="M183 168l4 -.5" stroke="#edb29c" strokeWidth="1.3" opacity=".75"/>
    <path className="near-fin" d="M202 169 Q213 167 234 189 Q218 193 202 174" fill="#305767"/>
    <g fill="#ffefbb" stroke="none">{Array.from({length:22},(_,i)=><circle key={i} cx={191+i*13%42} cy={154+i*7%11} r={i%4?.37:.75}/>)}</g>
   </g>
  </g>
  {Array.from({length:7},(_,i)=><circle className="whale-mist" key={i} cx="193" cy="146" r={.45+i%3*.24} fill="#d6fff5" style={{'--spray':(i-3)*3+'px',animationDelay:i*.07+'s'}}/>)}
 </g>
}
function ShirtPrint({src,original}){
 const id='ink'+React.useId().replace(/[^a-z0-9]/gi,'')
 const clips=[bodyInk,...stars.map(o=>o[2]),...planets,...letters]
 const ink=i=><g clipPath={'url(#'+id+'c'+i+')'}><use href={'#'+id}/></g>
 // Cache one tinted crop so shimmering groups do not filter a full shirt each frame.
 const tinted=React.useMemo(()=>{
  const print='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="648" height="376" viewBox="143 117 162 94"><filter id="gold" color-interpolation-filters="sRGB"><feColorMatrix values="0 0 0 0 1 0 0 0 0 .93 0 0 0 0 .50 2 3 -1 0 -1.01"/></filter><image width="447" height="447" filter="url(#gold)" xlink:href="data:image/webp;base64,'+src.replace(/[^A-Za-z0-9+/=]/g,'')+'"/></svg>'
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(print)
 },[src])
 const still=React.useSyncExternalStore(listenMotion,reduceMotion,()=>true)
 return <svg className="aoba-print" role="img" aria-label="The golden sea creature and stars from Ichiko Aoba’s shirt" viewBox="125 99 198 124">
 <defs><radialGradient id="plankton"><stop stopColor="#ffffaf"/><stop offset="1" stopColor="#eeee63" stopOpacity="0"/></radialGradient>
 <image id={id} x="143" y="117" width="162" height="94" href={tinted}/>
 {clips.map((d,i)=><clipPath key={i} id={id+'c'+i}><path d={d}/></clipPath>)}
 </defs>
 {Array.from({length:24},(_,i)=><circle key={i} className="aoba-dust" cx={132+i*73%184} cy={104+i*37%112} r={i%3===0?.65:.34} fill="#eaf6ff" style={{animationDelay:-i*.93+'s'}}/>)}
 <g fill="none" stroke="#e3d09b" opacity=".38" strokeWidth=".42"><circle cx="220" cy="158" r="46" strokeDasharray="1 3"/><path d="M164 188Q217 202 285 185"/></g>
 <path fill="#fff0bf" d="M257 110a10 10 0 1 0 12 15A12 12 0 0 1 257 110Z"/>
 <g className="aoba-drift">
 
 {original?ink(0):<MoonWhale id={id} still={still}/>}
 {planets.map((_,i)=><g key={'p'+i} className="aoba-bob" style={inkTiming(i+6)}><g className="aoba-spark">{ink(1+stars.length+i)}</g></g>)}
 <g className="aoba-arc">
 {letters.map((_,i)=><g key={'l'+i} className="aoba-script" style={inkTiming(i+11)}><g className="aoba-spark">{ink(1+stars.length+planets.length+i)}</g></g>)}
 </g>
 {stars.map(([x,y,,phase],i)=><g key={'o'+i} transform={still?'translate('+x+' '+y+')':undefined}>
  {!still&&<animateMotion path="M143 166 C143 133 185 114 224 114 S307 115 309 149 C312 190 274 213 228 214 S143 202 143 166Z" dur="94s" begin={(-phase*94)+'s'} repeatCount="indefinite" rotate="0"/>}
  <g transform={'translate('+(-x)+' '+(-y)+')'}><g className="aoba-spark" style={inkTiming(i)}>{ink(i+1)}</g></g>
 </g>)}
 {[[194,158],[211,153],[224,150],[229,171],[249,153]].map(([x,y],i)=>
  <g key={x} transform={'translate('+x+' '+y+')'}><g className="aoba-glint" style={{animationDelay:(-i*1.3)+'s'}}>
   <circle r="5" fill="url(#plankton)" opacity=".48"/><path fill="#fffcb1" d="M0 -2.6L.45 -.45 2.5 0 .45 .46 0 2.6 -.45 .46 -2.5 0 -.45 -.45Z"/>
  </g></g>)}
 {original&&<path className="aoba-tide" fill="none" stroke="#fffca1" strokeLinecap="round" strokeWidth=".72" d="M161 169Q178 182 210 184Q232 192 262 167Q277 154 289 145"/>}
 {[0,1,2,3].map(i=><circle key={i} className="aoba-air" cx={165-i*3} cy="165" r={.6+i*.11} fill="none" stroke="#f5ed94" strokeWidth=".42" style={{animationDelay:-1.45*i+'s'}}/>)}
 </g>
 {[0,1,2].map(i=><path className="aoba-wave" key={i} fill="none" stroke="#71c6e2" strokeWidth=".55" style={{animationDelay:-i*3+'s'}} d={'M75 '+(212+3*i)+' q24 -5 48 0t48 0t48 0t48 0t48 0t48 0'}/>)}
 </svg>
}
export default function ListeningStar({expanded,stopPick}){
 const [original,showOriginal]=useState(false),[letter,showLetter]=useState(false)
 const [card,setCard]=useState(null),[sound,enable]=useState(false),[index,pick]=useState(0),[busy,wait]=useState(false),[err,fail]=useState(false)
 const [title,id]=tracks[index]
 const [pop,setPop]=useState(null),[blocked,setBlocked]=useState(false)
 const windowRef=React.useRef(null)
 function dock(){
   const child=windowRef.current
   windowRef.current=null
   setPop(null)
   child?.close()
 }
 function close(){showLetter(false);showOriginal(false);enable(false);setCard(null);dock();setBlocked(false)}
 function detach(){
   const child=window.open('','_blank','popup,width=316,height=392')
   setBlocked(!child)
   if(!child)return
   windowRef.current=child
   const doc=child.document
   doc.title='青葉市子 · Ichiko Aoba'
   const meta=doc.createElement('meta');meta.name='viewport';meta.content='width=device-width, initial-scale=1';doc.head.append(meta)
   doc.body.className='aoba-window'
   document.querySelectorAll('link[rel=stylesheet],style').forEach(n=>doc.head.append(n.cloneNode(true)))
   child.addEventListener('pagehide',()=>{
     if(windowRef.current===child){windowRef.current=null;enable(false);setPop(null)}
   },{once:true})
   setPop(doc.body)
 }
 useEffect(()=>{
   const quit=()=>windowRef.current?.close()
   window.addEventListener('pagehide',quit)
   return()=>{window.removeEventListener('pagehide',quit);quit()}
 },[])
 useEffect(()=>{
   if(!card)return
   const check=()=>{if(!helpUser()||helpUser()?.id!==card.owner)close()}
   const interval=setInterval(check,3000)
   window.addEventListener('focus',check)
   return()=>{clearInterval(interval);window.removeEventListener('focus',check)}
 },[card])
 async function reveal(){
   wait(true);fail(false)
   try{
     const data=await loadListeningCard()
     if(!data?.print_webp||!helpUser())throw Error()
     pick(Math.floor(Math.random()*tracks.length))
     setCard({...data,owner:helpUser().id})
   }catch{fail(true)}finally{wait(false)}
 }
 return <>
 {expanded&&<div className="star-entry">
 <button type="button" title={card?"Close Ichiko Aoba":"Open Ichiko Aoba"} aria-label="Ichiko Aoba" aria-expanded={!!card} disabled={busy} onClick={card?close:reveal}>
 <span aria-hidden="true">✧</span> {busy?'Opening…':'Ichiko Aoba'}</button>
 {err&&<small>Couldn’t load the artwork. Check your Google sign-in and try again.</small>}
 </div>}
 {card&&createPortal(<aside className="aoba-card" aria-label="Ichiko Aoba listening card">
 <header><strong>青葉市子 <span>Ichiko Aoba</span></strong><button type="button" className="aoba-pop" aria-label={pop?"Return to Paper":"Pop Out Player"} onClick={pop?dock:detach}>{pop?"Dock":"Pop out"}</button><button type="button" aria-label="Close Listening Card" onClick={close}>×</button></header>

 {blocked&&<small>Allow pop-ups for this newspaper to open the player.</small>}
 <button type="button" className="whale-scene" onClick={()=>showOriginal(v=>!v)} aria-label={original?"Show swimming whale":"Show original shirt print"} title={original?"Show swimming whale":"Show original shirt print"}><ShirtPrint src={card.print_webp} original={original}/></button>
 {card.pairNote&&<p className="aoba-note">{card.pairNote}</p>}
 {card.note&&<div className="whale-letter"><button type="button" aria-expanded={letter} onClick={()=>showLetter(v=>!v)}>{letter?"Fold letter":"A little letter"}</button>{letter&&<p className="aoba-note">{card.note}</p>}</div>}
 <div className="aoba-row"><span aria-live="polite">{title}</span><button type="button" onClick={()=>pick(n=>(n+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length)}>Shuffle</button></div>
 <div className="aoba-row"><label><input type="checkbox" aria-label="Enable Sound" checked={sound} onChange={e=>{if(e.target.checked)stopPick();enable(e.target.checked)}}/> Sound</label>
 <a href="https://open.spotify.com/artist/6ignRjbPmLvKdtMLj9a5Xs" target="_blank" rel="noopener noreferrer">Spotify</a></div>
 {sound&&<><iframe key={id} title={'Ichiko Aoba · '+title} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" src={'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0&origin='+encodeURIComponent(location.origin)}/>
 <small>If playback is blocked, press Play or <a target="_blank" rel="noopener noreferrer" href={'https://www.youtube.com/watch?v='+id}>open YouTube</a>.</small></>}
 </aside>,pop||document.body)}
 </>
}
