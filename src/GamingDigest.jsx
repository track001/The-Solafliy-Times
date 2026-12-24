import ReadingContext from './ReadingContext.jsx';
import React from 'react';
import GameVignette from './GameVignette.jsx';
import {displayTitle,displayProse} from './editorialTypography.js';

const sources=[
 ['Fortnite','https://www.fortnite.com/news'],
 ['Roblox','https://corp.roblox.com/newsroom'],
 ['Deadlock','https://store.steampowered.com/news/app/1422450'],
 ['Counter-Strike 2','https://store.steampowered.com/news/app/730'],
 ['Rocket League','https://www.rocketleague.com/en/news'],
 ['Geometry Dash','https://store.steampowered.com/news/app/322170'],
];
const games=new Set(sources.map(([name])=>name));
const date=a=>Date.parse(a.date||a.published||'');
function valid(a){
 if(!a?.title||!games.has(a.game)||!Number.isFinite(date(a)))return false;
 try{const url=new URL(a.url);return url.protocol==='https:'&&!url.username&&!url.password}catch{return false}
}
export default function GamingDigest({articles,saved,savedIdFor,toggle}){
 const [limit,setLimit]=React.useState(12);
 const ordered=[...new Map((articles||[]).filter(valid).map(a=>[a.url,a])).values()].sort((a,b)=>date(b)-date(a));
 return <section className="edition-content gaming-digest">
  <section className="panel game-digest-header">
   <div className="game-updates-heading">
    <h2 style={{margin:0}}>Gaming</h2>
   </div>
   <p className="muted" style={{margin:'8px 0'}}>Patch notes, news, and events from the six games below. {ordered.length} collected updates, newest first.</p>
   <div className="game-coverage"><strong>Following:</strong> {sources.map(([name,url],i)=><React.Fragment key={name}>{i>0&&<span aria-hidden="true"> · </span>}<a href={url} target="_blank" rel="noreferrer" title={name+' official updates'}>{name}</a></React.Fragment>)}</div>
   <GameVignette game="Rocket League"/>
  </section>
  <div className="edition-news compact-news gaming-news">
   {ordered.slice(0,limit).map(a=>{
    const record={...a,kind:'article',category:'Gaming'},id=savedIdFor('article:'+a.url,record),active=!!saved[id];
    const summary=displayProse(a.summary||'');
    return <article className="edition-story" key={a.url}>
     <button className="save-star" aria-label={(active?'Unstar ':'Star ')+a.title} aria-pressed={active} onClick={()=>toggle('article:'+a.url,record)}>{active?'★':'☆'}</button>
     <a href={a.url} target="_blank" rel="noreferrer">
      <div className="story-meta"><strong style={{color:'#e8bc69'}}>{a.game}</strong><span className="game-source">{a.source||'Publisher'} · {new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(date(a)))}</span></div>
      <h3>{displayTitle(a.title)}</h3>
     </a>
     <ReadingContext item={a} topic="Gaming"/>
    </article>;
   })}
  </div>
  {!ordered.length&&<p className="muted">No dated gaming updates are available yet. The official sources above are available directly.</p>}
  {ordered.length>limit&&<button onClick={()=>setLimit(n=>n+12)}>Show more updates ({ordered.length-limit} remaining)</button>}
  <div className="gaming-footer-scene"><span>Counter-Strike 2</span><GameVignette game="Counter-Strike 2"/></div>
  <style>{`.game-coverage{font-size:13px;line-height:1.8}.game-coverage a{color:#a9c9ee;white-space:nowrap}.gaming-summary{font-size:13px;line-height:1.45;margin:6px 0 0;opacity:.87}.gaming-news{margin:12px 0}`}</style>
 </section>;
}
