import React,{useEffect,useState,useSyncExternalStore} from 'react';
import {getAccountSnapshot,subscribeAccount,canUsePersonalMeadow} from '../accountStorage.js';
import {SheepProcession} from './PuppyMeadow.jsx';

export default function HumanMeadow(){
 const account=useSyncExternalStore(subscribeAccount,getAccountSnapshot,getAccountSnapshot),owner=account.state==='signed-in'&&!account.diningOnly?account.user?.id:null;
 const [permitted,allow]=useState(null);
 useEffect(()=>{
  let active=true;
  allow(null);
  if(owner)canUsePersonalMeadow().then(ok=>{if(active&&ok&&getAccountSnapshot().user?.id===owner)allow(owner)}).catch(()=>{});
  return()=>{active=false};
 },[owner]);
 const personal=!!owner&&permitted===owner;
 return <section className="panel human-puppy-meadow" aria-label="Puppy meadow"><h2>A little quiet time</h2><SheepProcession personal={personal}/></section>;
}
