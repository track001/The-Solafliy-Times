import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {accountStorage,accountReady,getAccountSnapshot,subscribeAccount,canOpenChristmasSurprise} from './accountStorage.js'
import {MaltesePuppet} from './meadow/PuppyMeadow.jsx'
import './ChristmasSurprise.css'
import homepage from './christmas-homepage.jpg'

const seenKey='solafliy:christmas-2026-seen'
const isChristmas=()=>{const parts=Object.fromEntries(new Intl.DateTimeFormat("en-US",{timeZone:"America/Denver",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date()).map(({type,value})=>[type,value]));return parts.year==="2026"&&parts.month==="12"&&parts.day==="25"}
export function useChristmasSurprise(){
 const auth=useSyncExternalStore(subscribeAccount,getAccountSnapshot)
 const owner=auth.state==='signed-in'&&!auth.diningOnly?auth.user?.id:null
 const [grant,setGrant]=useState(null),[mode,setMode]=useState(''),presented=useRef(null)
 useEffect(()=>{
  let live=true;setGrant(null);setMode('');presented.current=null
  if(!owner)return
  let retry
  async function verify(){
   try{const allowed=await canOpenChristmasSurprise();if(live&&getAccountSnapshot().user?.id===owner)setGrant(allowed===true?owner:null)}
   catch{if(live)retry=setTimeout(verify,12000)}
  }
  verify();return()=>{live=false;clearTimeout(retry)}
 },[owner])
 const eligible=!!owner&&grant===owner
 useEffect(()=>{
  if(!eligible||!isChristmas()||accountStorage.getItem(seenKey)||presented.current===owner)return
  let live=true
  const tryOpen=()=>{
   if(!live||presented.current===owner||accountStorage.getItem(seenKey)||!accountReady()||getAccountSnapshot().user?.id!==owner||document.querySelector('dialog[open]'))return
   presented.current=owner;setMode('arrival')
  }
  const timer=setInterval(tryOpen,400);tryOpen()
  return()=>{live=false;clearInterval(timer)}
 },[eligible,owner])
 function remember(){if(eligible&&getAccountSnapshot().user?.id===owner){presented.current=owner;void accountStorage.setItem(seenKey,'seen')}}
 return {eligible,mode:eligible?mode:'',replay(){if(eligible){remember();setMode('arrival')}},unwrap(){remember();setMode('slides')},close(){remember();setMode('')}}
}
const slides=[
 {title:'merry christmas, i love you!',body:'',label:'Two puppies pop out of their Christmas presents with both paws raised in excitement'},
 {title:'present no. 1',body:'a little newspaper made just for you.',label:'Both smiling puppies strain together to hold up a giant screen showing The Solafliy Times'},
 {title:'our next adventure',body:'this february, we get to spend valentine’s day and our 13-month anniversary together in sicily!',label:'The puppies fly from the USA across the Atlantic Ocean to Sicily on a globe'},
 {title:'a little taste of christmas',body:'omakase at kizaki, tuna, genmaicha, and you.',label:'The puppies smile at each other across a warmly lit table with tuna sushi, green tea, and a small black table lamp'},
 {title:'one more little gift...',body:'i have one more small gift to give you later today. i love you, and i’m so excited to keep eating good food with you.',label:'The puppies exchange two small wrapped Christmas presents while the pink squishy duck sits on the white puppy’s head'}
]
function Puppy({white,style,winter=false,kind='',duck=false}){return <div className={'cs-puppy '+kind+' '+(white?'cs-white':'cs-honey')} style={style}><div className="ti-puppy-meadow"><div className="meadow-actors"><MaltesePuppet variant={white?'snow':'honey'} scene="christmas" x={.5} walk={0} winter={winter} rain={false} frozen={false} fall={false} summer={false}/></div></div>{duck&&<span className="dog-squishy-duck cs-head-ducky" aria-hidden="true"><span className="squishy-body"/><span className="squishy-head"/><span className="squishy-cap"/><span className="squishy-jacket"/><span className="squishy-feet"/></span>}</div>}
function Present({className='',style}){return <div className={'cs-present '+className} style={style}><div className="cs-box"/><div className="cs-lid"><i/><b/></div></div>}
function Snow(){return <><div className="cs-moon"/><div className="cs-mountains"/><div className="cs-trees">{Array.from({length:9},(_,i)=><i key={i} style={{left:(i*12)+'%',height:(36+i%3*17)+'%',opacity:.45+i%3*.14}}/>)}</div><div className="cs-snowground"/><div className="cs-flakes">{Array.from({length:25},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i%11)*.63+'s',animationDuration:(4+i%4)+'s'}}/>)}</div></>}
function Arrival(){return <div className="cs-scene cs-snow" role="img" aria-label="Two winter puppies pulling a big Christmas present on a blue sled across the snow"><Snow/><div className="cs-sled-team"><div className="cs-sled"/><Present className="cs-sled-gift"/><div className="cs-rope"/><Puppy white winter kind="cs-pulling" style={{left:'65%',bottom:'0%'}}/><Puppy winter kind="cs-pulling" style={{left:'85%',bottom:'0%'}}/></div></div>}
function Laptop(){return <div className="cs-laptop"><div className="cs-screen"><img src={homepage} alt="The Solafliy Times homepage with Cameron’s usual illustrated background"/><i className="cs-screen-firefly" aria-hidden="true"><b/></i></div><div className="cs-monitor-bezel"/></div>}
function Flags(){return <div className="cs-route"><span><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fff"/>{Array.from({length:7},(_,i)=><rect key={i} x="0" y={i*6} width="60" height="3" fill="#b84b59"/>)}<rect width="27" height="22" fill="#31517d"/>{Array.from({length:15},(_,i)=><circle key={i} cx={3+i%5*5} cy={4+Math.floor(i/5)*7} r="1.2" fill="white"/>)}</svg>USA</span><i/><span><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M0 0H60L0 40Z" fill="#dfb94b"/><path d="M60 0V40H0Z" fill="#bb4550"/><g fill="none" stroke="#fff1cf" strokeWidth="4" strokeLinecap="round"><path d="M30 20l-3-9 8-6M30 20l10 2 5 8M30 20l-6 7-9-2"/></g><circle cx="30" cy="20" r="4" fill="#fff1cf"/></svg>Sicily</span></div>}
function AtlanticGlobe(){return <svg className="cs-globe" viewBox="0 0 600 320" aria-hidden="true">
 <defs><radialGradient id="cs-ocean" cx=".36" cy=".25" r=".78"><stop stopColor="#91c4d4"/><stop offset="1" stopColor="#315f82"/></radialGradient><clipPath id="cs-globe-mask"><circle cx="300" cy="160" r="143"/></clipPath></defs>
 <circle cx="300" cy="160" r="148" fill="#c9e9ec" opacity=".15"/>
 <circle cx="300" cy="160" r="143" fill="url(#cs-ocean)" stroke="#b6d5d8" strokeWidth="2"/>
 <g clipPath="url(#cs-globe-mask)" fill="none" stroke="#d1e8e7" strokeOpacity=".23" strokeWidth="1.1"><ellipse cx="300" cy="160" rx="100" ry="143"/><ellipse cx="300" cy="160" rx="49" ry="143"/><path d="M157 160H443M174 91Q300 126 426 91M174 229Q300 194 426 229M300 17V303"/></g>
 <g clipPath="url(#cs-globe-mask)" fill="#88a986" stroke="#557875" strokeWidth="1.4" strokeLinejoin="round">
 <path d="M150 27L198 29 210 40 233 36 251 49 259 65 243 78 252 87 235 96 240 108 224 121 215 132 205 133 198 145 211 158 207 168 195 164 185 151 173 149 159 132 149 112Z"/>
 <path d="M215 165L226 173 232 187 244 188 250 199 239 202 230 194 220 183Z"/>
 <path d="M246 197L266 202 281 216 286 232 276 244 273 263 260 284 247 300 243 281 248 261 240 241 234 225Z"/>
 <path d="M252 30L272 18 283 25 279 44 269 62 255 55 250 40Z"/>
 <path d="M353 52L360 36 370 34 369 52 363 68 356 78 347 84 352 96 343 103 352 111 359 107 365 124 374 126 368 113 377 111 386 120 397 108 416 103 440 90 453 56 414 26 375 23Z"/>
 <path d="M343 119L357 119 370 126 386 128 399 138 417 157 409 183 397 193 390 212 378 229 366 225 361 207 347 187 336 173 328 151 333 134Z"/>
 <path d="M338 83L344 76 348 82 344 94 337 93Z"/>
 </g>
 <path d="M213 122Q291 38 371 115" fill="none" stroke="#fff0bb" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round"/>
 <g fill="#f6dda1" stroke="#415b69" strokeWidth="1.5"><circle cx="213" cy="122" r="4.5"/><circle cx="371" cy="115" r="4.5"/></g>
 <text x="300" y="153" textAnchor="middle" fill="#f7f0dc" fontSize="12" fontWeight="600">ATLANTIC OCEAN</text>
 </svg>}
function Sushi(){return <div className="cs-dinner"><div className="cs-wall"/><div className="cs-lamp"/><div className="cs-bench"/><Puppy white style={{left:'25%',bottom:'22%'}} kind="cs-dining"/><Puppy style={{left:'75%',bottom:'22%'}} kind="cs-dining"/><div className="cs-table"><div className="cs-plate cs-plate-left"><i/><i/></div><div className="cs-plate cs-plate-right"><i/><i/></div><div className="cs-tea cs-tea-left"><i/></div><div className="cs-tea cs-tea-right"><i/></div><div className="cs-table-lamp" aria-hidden="true"><span className="cs-table-lamp-glow"/><span className="cs-table-lamp-shade"/><span className="cs-table-lamp-stem"/><span className="cs-table-lamp-base"/></div></div></div>}
function Scene({page}){return <div className={'cs-scene cs-slide-'+page} role="img" aria-label={slides[page].label}>
 {page===0?<><Snow/><div className="cs-pop cs-pop-left"><Puppy white winter kind="cs-popping"/><Present className="cs-pop-gift"/></div><div className="cs-pop cs-pop-right"><Puppy winter kind="cs-popping"/><Present className="cs-pop-gift"/></div><div className="cs-exclaim">merry christmas!</div></>:
 page===1?<><div className="cs-room-glow"/><div className="cs-floor"/><Laptop/><Puppy white style={{left:'19%',bottom:'8%'}} kind="cs-lifting cs-giving"/><Puppy style={{left:'81%',bottom:'8%'}} kind="cs-lifting cs-receiving"/></>:
 page===2?<><div className="cs-clouds"/><AtlanticGlobe/><Flags/><div className="cs-plane cs-transatlantic"><div className="cs-wing"/><div className="cs-fuselage"><div className="cs-window"><Puppy white kind="cs-passenger"/></div><div className="cs-window"><Puppy kind="cs-passenger"/></div><div className="cs-window cs-cockpit"/></div><div className="cs-tail"/></div></>:
 page===3?<Sushi/>:<><Snow/><Puppy white winter duck style={{left:'28%',bottom:'16%'}} kind="cs-exchange"/><Puppy winter style={{left:'72%',bottom:'16%'}} kind="cs-exchange"/><Present className="cs-exchange-gift cs-exchange-left"/><Present className="cs-exchange-gift cs-exchange-right"/><div className="cs-heart">♥</div></>}
 </div>}
export default function ChristmasSurprise({surprise}){
 const dialog=useRef(null),[page,setPage]=useState(0)
 const {mode}=surprise
 useEffect(()=>{const d=dialog.current;if(!mode||!d)return;d.showModal();return()=>{if(d.open)d.close()}},[!!mode])
 useEffect(()=>{if(mode==='arrival')setPage(0)},[mode])
 if(!mode)return null
 const arrival=mode==='arrival'
 function advance(){if(page===slides.length-1)surprise.close();else setPage(p=>p+1)}
 return <dialog ref={dialog} className="cs-dialog" aria-label="Christmas surprise" onCancel={e=>{e.preventDefault();surprise.close()}} onKeyDown={e=>{if(!arrival&&e.key==='ArrowRight'){e.preventDefault();advance()}else if(!arrival&&e.key==='ArrowLeft'){e.preventDefault();setPage(p=>Math.max(0,p-1))}}}>
 <header className="cs-header"><span>christmas 2026</span><button type="button" onClick={surprise.close}>Close</button></header>
 {arrival?<><button type="button" className="cs-delivery" aria-label="Unwrap the Christmas present" onClick={surprise.unwrap}><Arrival/></button><div className="cs-copy"><h2>a christmas delivery for you</h2><p>from ti, with love.</p></div><button type="button" className="cs-open" onClick={surprise.unwrap}>Open your present</button></>:<>
 <Scene key={page} page={page}/><div className="cs-copy" aria-live="polite"><h2>{slides[page].title}</h2>{slides[page].body&&<p>{slides[page].body}</p>}</div>
 <footer className="cs-controls"><button type="button" disabled={page===0} onClick={()=>setPage(p=>p-1)}>Back</button><span>{page+1} / {slides.length}</span><button type="button" className="cs-open" onClick={advance}>{page===slides.length-1?'Finish':'Next'}</button></footer></>}
 </dialog>
}
