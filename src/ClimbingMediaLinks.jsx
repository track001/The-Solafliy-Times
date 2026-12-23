import React,{useState} from 'react'
import {Mountain,BookOpen,Newspaper,Film,Mic,Headphones,TreePine} from 'lucide-react'
import './climbingNavigation.css'
const links=[
 ['8a.nu','https://www.8a.nu/news/',Mountain],
 ['Climbing','https://www.climbing.com/',BookOpen],
 ['Climbing Business Journal','https://climbingbusinessjournal.com/',Newspaper],
 ['Reel Rock screenings','https://reelrocktour.com/',Film],
 ['Impact Driver podcast','https://www.google.com/search?q=Impact+Driver+climbing+podcast',Mic],
 ['ClimbingNoise','https://www.google.com/search?q=ClimbingNoise+climbing',Headphones],
 ['Colorado climbing stewardship','https://www.accessfund.org/',TreePine]
]
function SourceLogo({url,Icon}){
 const [loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false)
 const direct=new URL(url).hostname!=='www.google.com'
 return <span className="climb-logo-slot" aria-hidden="true">
  {!loaded&&<Icon size={18} strokeWidth={1.7}/>}
  {direct&&!failed&&<img src={new URL('/favicon.ico',url).href} alt="" width="18" height="18" referrerPolicy="no-referrer" data-loaded={loaded} onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);setLoaded(false)}}/>}
 </span>
}
export default function ClimbingMediaLinks(){
 return <><h3>Community &amp; media watch</h3><nav className="climb-resource-nav" aria-label="Climbing community and media sources">
  {links.map(([name,url,Icon])=><a key={url} href={url} target="_blank" rel="noopener noreferrer"><SourceLogo url={url} Icon={Icon}/><span className="climb-nav-label">{name}</span></a>)}
 </nav></>
}
