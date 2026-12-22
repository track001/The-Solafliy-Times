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
function ShirtPrint({src}){
 return <svg className="aoba-print" role="img" aria-label="The golden sea creature and stars from Ichiko Aoba’s shirt" viewBox="128 100 192 123">
 <defs><radialGradient id="plankton"><stop stopColor="#ffffaf"/><stop offset="1" stopColor="#eeee63" stopOpacity="0"/></radialGradient>
 <filter id="gold-ink" colorInterpolationFilters="sRGB">
  <feColorMatrix type="matrix" values="0 0 0 0 1   0 0 0 0 .93   0 0 0 0 .50   2 3 -1 0 -1.01"/>
 </filter></defs>
 {Array.from({length:24},(_,i)=><circle key={i} className="aoba-dust" cx={132+i*73%184} cy={104+i*37%112} r={i%3===0?.65:.34} fill="#eaf6ff" style={{animationDelay:-i*.93+'s'}}/>)}
 <g className="aoba-drift">
 
 <image filter="url(#gold-ink)" width="447" height="447" href={'data:image/webp;base64,'+src}/>
 {[[165,158],[185,142],[212,136],[235,138],[247,137],[267,141],[296,134],[294,152],[270,165],[228,171],[199,167]].map(([x,y],i)=>
  <g key={x} transform={'translate('+x+' '+y+')'}><g className="aoba-glint" style={{animationDelay:(-i*1.3)+'s'}}>
   <circle r="5" fill="url(#plankton)" opacity=".48"/><path fill="#fffcb1" d="M0 -2.6L.45 -.45 2.5 0 .45 .46 0 2.6 -.45 .46 -2.5 0 -.45 -.45Z"/>
  </g></g>)}
 <path className="aoba-tide" fill="none" stroke="#fffca1" strokeLinecap="round" strokeWidth=".72" d="M161 169Q178 182 210 184Q232 192 262 167Q277 154 289 145"/>
 {[0,1,2,3].map(i=><circle key={i} className="aoba-air" cx={165-i*3} cy="165" r={.6+i*.11} fill="none" stroke="#f5ed94" strokeWidth=".42" style={{animationDelay:-1.45*i+'s'}}/>)}
 </g>
 {[0,1,2].map(i=><path className="aoba-wave" key={i} fill="none" stroke="#71c6e2" strokeWidth=".55" style={{animationDelay:-i*3+'s'}} d={'M75 '+(212+3*i)+' q24 -5 48 0t48 0t48 0t48 0t48 0t48 0'}/>)}
 </svg>
}
export default function ListeningStar({expanded,stopPick}){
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
 function close(){enable(false);setCard(null);dock();setBlocked(false)}
 function detach(){
   const child=window.open('','_blank','popup,width=428,height=770')
   setBlocked(!child)
   if(!child)return
   windowRef.current=child
   const doc=child.document
   doc.title='Ichiko Aoba'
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
   const check=()=>{if(!helpUser())close()}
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
     setCard(data)
   }catch{fail(true)}finally{wait(false)}
 }
 return <>
 {expanded&&<div className="star-entry">
 <button type="button" aria-label="Ichiko Aoba" aria-expanded={!!card} disabled={busy} onClick={card?close:reveal}>
 <span aria-hidden="true">✧</span> {busy?'Opening…':card?'Close Ichiko Aoba':'Ichiko Aoba'}</button>
 {err&&<small>Couldn’t load the artwork. Check your Google sign-in and try again.</small>}
 </div>}
 {card&&createPortal(<aside className="aoba-card" aria-label="Ichiko Aoba listening card">
 <header><strong>青葉市子 · Ichiko Aoba</strong><button type="button" aria-label="Close Listening Card" onClick={close}>×</button></header>
 <button type="button" className="aoba-pop" onClick={pop?dock:detach}>{pop?'Return to Paper':'Pop Out Player'}</button>
 {blocked&&<small>Allow pop-ups for this newspaper to open the player.</small>}
 <ShirtPrint src={card.print_webp}/>
 {card.note&&<p className="aoba-note">{card.note}</p>}
 <div className="aoba-row"><span aria-live="polite">{title}</span><button type="button" onClick={()=>pick(n=>(n+1+Math.floor(Math.random()*(tracks.length-1)))%tracks.length)}>Shuffle</button></div>
 <div className="aoba-row"><label><input type="checkbox" checked={sound} onChange={e=>{if(e.target.checked)stopPick();enable(e.target.checked)}}/> Enable Sound</label>
 <a href="https://open.spotify.com/artist/6ignRjbPmLvKdtMLj9a5Xs" target="_blank" rel="noopener noreferrer">Spotify</a></div>
 {sound&&<><iframe key={id} title={'Ichiko Aoba · '+title} referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" src={'https://www.youtube-nocookie.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0&origin='+encodeURIComponent(location.origin)}/>
 <small>If playback is blocked, press Play or <a target="_blank" rel="noopener noreferrer" href={'https://www.youtube.com/watch?v='+id}>open YouTube</a>.</small></>}
 </aside>,pop||document.body)}
 </>
}
