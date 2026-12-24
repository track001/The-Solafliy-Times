import GoogleMark from './GoogleMark.jsx';
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {subscribeAccount,getAccountSnapshot,signInForArcade,loadArcadeLeaderboard,submitArcadeScore,removeArcadeScore} from './accountStorage.js';

import RecordCrowd from './RecordCrowd.jsx';
import {isNewRecord} from './arcadeRecord.js';

export default function ArcadeLeaderboard({pending,onSaved,onBack}){
 const [record,celebrate]=useState(null);
 const auth=useSyncExternalStore(subscribeAccount,getAccountSnapshot);
 const [rows,R]=useState([]),[alias,A]=useState(''),[mode,Mode]=useState('alias'),[busy,B]=useState(false),[message,M]=useState(''),[loading,L]=useState(false),[signing,S]=useState(false);
 const userId=auth.user?.id,signInAttempt=useRef(null);
 useEffect(()=>()=>signInAttempt.current?.abort(),[]);
 useEffect(()=>{
   let alive=true;celebrate(null);R([]);A('');Mode('alias');M('');L(false);
   if(auth.state!=='signed-in'||!userId)return;
   L(true);loadArcadeLeaderboard().then(result=>{
     if(!alive)return;const data=Array.isArray(result)?result:[];R(data);const own=data.find(x=>x.is_you);Mode(own?.display_mode||'alias');A(own?.display_mode==='google'?'':own?.alias||'');
   }).catch(()=>{if(alive)M('Could not load leaderboard. Try again.');}).finally(()=>{if(alive)L(false);});
   return()=>{alive=false;};
 },[auth.state,userId]);
 async function run(task){
   if(busy||auth.state!=='signed-in')return;B(true);M('');
   try{await task()}catch{if(getAccountSnapshot().user?.id===userId)M('Unable to complete the request. Please try again.')}
   finally{B(false)}
 }
 async function refresh(){
   const result=await loadArcadeLeaderboard();
   if(getAccountSnapshot().user?.id!==userId)return;
   R(Array.isArray(result)?result:[]);return result;
 }
 function save(e){
   e.preventDefault();const nick=alias.trim();
   if(!pending||(mode==='alias'&&!(/^[A-Za-z0-9 _.-]{2,20}$/.test(nick))))return;
   run(async()=>{
     const before=await loadArcadeLeaderboard();
     if(getAccountSnapshot().user?.id!==userId)return;
     const saved=await submitArcadeScore(nick,pending,mode);
     if(getAccountSnapshot().user?.id!==userId)return;
     onSaved();M(Number(saved)>pending.score?'Your higher account record was retained.':'Score saved to your Google account.');
     const after=await refresh();
     const high=isNewRecord(before,after,pending.score);
     if(high||after?.some(row=>row.is_you&&row.boss_defeated)&&pending.bossDefeated)
       celebrate({userId,alias:after?.find(row=>row.is_you)?.alias||nick||'Player',score:pending.score,victory:!high});
   });
 }
 async function connect(){
   if(signing)return;S(true);M('');
   const controller=new AbortController();signInAttempt.current=controller;
   try{await signInForArcade({signal:controller.signal})}catch(e){M(e.message||'Unable to sign in. Your score is still here.')}finally{if(signInAttempt.current===controller){signInAttempt.current=null;S(false)}}
 }
 if(userId&&record?.userId===userId)return <RecordCrowd record={record} close={()=>celebrate(null)}/>;
 const own=rows.find(x=>x.is_you);
 return <section className="orbit-leaderboard" aria-label="Arcade leaderboard">
   <div className="orbit-rank-heading"><h3>Leaderboard</h3><button type="button" onClick={onBack}>Back</button></div>
   <p className="orbit-rank-note">Season 2 · Best run per player. Only signed-in readers can view the rankings. Your Google email stays private. Choose a gamer tag or publish your Google profile name and picture.</p>
   {pending&&<div className="orbit-pending"><strong>Unsaved run: {pending.score.toLocaleString()} pts</strong><span>{pending.apples} apples{pending.bossDefeated?' · Flying fortress defeated':''}</span></div>}
   {auth.state!=='signed-in'?<div className="orbit-rank-signin"><p>{auth.state==='unavailable'?'Account connection unavailable.':'Sign in with Google to view rankings or save a run across devices.'}</p><button className="orbit-primary" type="button" onClick={connect} disabled={signing}><GoogleMark/>{signing?'Waiting for Google…':'Sign in with Google'}</button><small>{signing?'Complete sign-in in the Google window.':'Sign in without leaving the leaderboard.'} {pending?'Your unsaved score will still be here.':''}</small>{signing&&<div className="orbit-rank-tools"><button type="button" onClick={()=>signInAttempt.current?.abort()}>Cancel sign-in</button><button type="button" onClick={()=>{signInAttempt.current?.abort();signInForArcade({redirectOnly:true})}}><GoogleMark/>Use this tab instead</button></div>}</div>:<>
     {pending&&<form className="orbit-rank-form" onSubmit={save}><fieldset className="orbit-identity"><legend>Leaderboard name</legend><label><input type="radio" checked={mode==='alias'} onChange={()=>Mode('alias')}/> Alias</label><label><input type="radio" checked={mode==='google'} onChange={()=>Mode('google')}/> Google profile</label></fieldset>{mode==='alias'?<label>Gamer tag <input value={alias} onChange={e=>A(e.target.value)} maxLength={20} placeholder="Your gamer tag" required autoComplete="off" /></label>:<p className="orbit-rank-note">Publish your Google name and profile picture (if available) to signed-in readers.</p>}<button type="submit" className="orbit-primary" disabled={busy||(mode==='alias'&&!(/^[A-Za-z0-9 _.-]{2,20}$/.test(alias.trim())))}>Save score</button></form>}
     <div className="orbit-rank-tools"><strong>Top 10 + fortress winners {own&&Number(own.rank)>10?' + your rank':''}</strong><button type="button" disabled={busy||loading} onClick={()=>run(refresh)}>Refresh</button></div>
     {loading?<p role="status">Loading scores…</p>:rows.length?<div className="orbit-rank-scroll"><table><thead><tr><th>Rank</th><th>Player</th><th>Score</th><th>Apples</th></tr></thead><tbody>{rows.map(r=><tr key={r.rank} className={r.is_you?'orbit-rank-you':''}><td>#{r.rank}</td><td>{r.avatar_url&&<img className="orbit-profile-avatar" src={r.avatar_url} alt="" referrerPolicy="no-referrer" onError={e=>e.currentTarget.hidden=true}/>} {r.alias}{r.is_you?' (you)':''}{r.boss_defeated?<span title="Flying fortress defeated"> ★</span>:null}</td><td>{Number(r.score).toLocaleString()}</td><td>{r.apples}</td></tr>)}</tbody></table></div>:<p>No scores yet. Be the first!</p>}
     {own&&<button className="orbit-remove-score" type="button" disabled={busy} onClick={()=>{if(confirm('Remove your published leaderboard score? Your local personal best is not affected.'))run(async()=>{await removeArcadeScore();await refresh();M('Your leaderboard entry was removed.');})}}>Remove my score</button>}
   </>}
   {message&&<p role="status" className="orbit-rank-note">{message}</p>}
   <small>Friendly leaderboard; scores are reported by the browser, not independently verified for competitive play.</small>
 </section>;
}
