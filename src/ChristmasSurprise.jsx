import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react'
import {accountStorage,accountReady,getAccountSnapshot,subscribeAccount,getPrivateInvitation} from './accountStorage.js'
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
   try{const invitation=await getPrivateInvitation();if(live&&getAccountSnapshot().user?.id===owner)setGrant(invitation?.canAccept===true?owner:null)}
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
 {title:'merry christmas, i love you!',body:'',label:'Two puppies pop out of their Christmas presents'},
 {title:'present no. 1',body:'a little newspaper made just for you.',label:'The white puppy gives the brown puppy a laptop showing The Solafliy Times'},
 {title:'our next adventure',body:'from the USA to Sicily, together.',label:'The puppies fly across the Atlantic'},
 {title:'a little taste of christmas',body:'omakase at kizaki, tuna, genmaicha, and you.',label:'The puppies smile at each other across a candlelit table with tuna sushi and green tea'},
 {title:'one more little gift...',body:'i love you, and i’m so excited to keep eating good food with you.',label:'The puppies with a small last Christmas present'}
]
function Puppy({white,style,winter=false,kind=''}){return <div className={'cs-puppy '+kind+' '+(white?'cs-white':'cs-honey')} style={style}><div className="ti-puppy-meadow"><div className="meadow-actors"><MaltesePuppet variant={white?'snow':'honey'} scene="christmas" x={.5} walk={0} winter={winter} rain={false} frozen={false} fall={false} summer={false}/></div></div></div>}
function Present({className='',style}){return <div className={'cs-present '+className} style={style}><div className="cs-box"/><div className="cs-lid"><i/><b/></div></div>}
function Snow(){return <><div className="cs-moon"/><div className="cs-mountains"/><div className="cs-trees">{Array.from({length:9},(_,i)=><i key={i} style={{left:(i*12)+'%',height:(36+i%3*17)+'%',opacity:.45+i%3*.14}}/>)}</div><div className="cs-snowground"/><div className="cs-flakes">{Array.from({length:25},(_,i)=><i key={i} style={{left:(i*37%100)+'%',animationDelay:-(i%11)*.63+'s',animationDuration:(4+i%4)+'s'}}/>)}</div></>}
function Arrival(){return <div className="cs-scene cs-snow" role="img" aria-label="Two winter puppies pulling a big Christmas present on a blue sled across the snow"><Snow/><div className="cs-sled-team"><div className="cs-sled"/><Present className="cs-sled-gift"/><div className="cs-rope"/><Puppy white winter kind="cs-pulling" style={{left:'65%',bottom:'0%'}}/><Puppy winter kind="cs-pulling" style={{left:'85%',bottom:'0%'}}/></div></div>}
function Laptop(){return <div className="cs-laptop"><div className="cs-screen"><img src={homepage} alt="The Solafliy Times homepage"/></div><div className="cs-keyboard"/></div>}
function Flags(){return <div className="cs-route"><span><svg viewBox="0 0 60 40" aria-hidden="true"><rect width="60" height="40" fill="#fff"/>{Array.from({length:7},(_,i)=><rect key={i} x="0" y={i*6} width="60" height="3" fill="#b84b59"/>)}<rect width="27" height="22" fill="#31517d"/>{Array.from({length:15},(_,i)=><circle key={i} cx={3+i%5*5} cy={4+Math.floor(i/5)*7} r="1.2" fill="white"/>)}</svg>USA</span><i/><span><svg viewBox="0 0 60 40" aria-hidden="true"><path d="M0 0H60L0 40Z" fill="#dfb94b"/><path d="M60 0V40H0Z" fill="#bb4550"/><g fill="none" stroke="#fff1cf" strokeWidth="4" strokeLinecap="round"><path d="M30 20l-3-9 8-6M30 20l10 2 5 8M30 20l-6 7-9-2"/></g><circle cx="30" cy="20" r="4" fill="#fff1cf"/></svg>Sicily</span></div>}
function Sushi(){return <div className="cs-dinner"><div className="cs-wall"/><div className="cs-lamp"/><div className="cs-bench"/><Puppy white style={{left:'25%',bottom:'22%'}} kind="cs-dining"/><Puppy style={{left:'75%',bottom:'22%'}} kind="cs-dining"/><div className="cs-table"><div className="cs-plate cs-plate-left"><i/><i/></div><div className="cs-plate cs-plate-right"><i/><i/></div><div className="cs-tea cs-tea-left"><i/></div><div className="cs-tea cs-tea-right"><i/></div><div className="cs-candle"/></div></div>}
function Scene({page}){return <div className={'cs-scene cs-slide-'+page} role="img" aria-label={slides[page].label}>
 {page===0?<><Snow/><div className="cs-pop cs-pop-left"><Puppy white winter kind="cs-popping"/><Present className="cs-pop-gift"/></div><div className="cs-pop cs-pop-right"><Puppy winter kind="cs-popping"/><Present className="cs-pop-gift"/></div><div className="cs-exclaim">merry christmas!</div></>:
 page===1?<><div className="cs-room-glow"/><div className="cs-floor"/><Puppy white style={{left:'25%',bottom:'13%'}} kind="cs-giving"/><Puppy style={{left:'75%',bottom:'13%'}} kind="cs-receiving"/><Laptop/></>:
 page===2?<><div className="cs-clouds"/><Flags/><div className="cs-plane"><div className="cs-wing"/><div className="cs-fuselage"><div className="cs-window"><Puppy white kind="cs-passenger"/></div><div className="cs-window"><Puppy kind="cs-passenger"/></div><div className="cs-window cs-cockpit"/></div><div className="cs-tail"/></div></>:
 page===3?<Sushi/>:<><Snow/><Puppy white winter style={{left:'28%',bottom:'16%'}}/><Puppy winter style={{left:'72%',bottom:'16%'}}/><Present className="cs-last-gift"/><div className="cs-heart">♥</div></>}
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
