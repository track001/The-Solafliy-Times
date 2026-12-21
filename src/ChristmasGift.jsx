import React from 'react';
import {accountStorage,accountReady,getPrivateInvitation,requireAccount,getAccountSnapshot,subscribeAccount} from './accountStorage.js';
import './giftFeatures.css';

export default function ChristmasGift({open,setOpen}){
 const auth=React.useSyncExternalStore(subscribeAccount,getAccountSnapshot);
 const [accepted,setAccepted]=React.useState(false),[data,setData]=React.useState(null),[state,setState]=React.useState('loading'),[attempt,retry]=React.useState(0),[saving,setSaving]=React.useState(false),[saveError,setSaveError]=React.useState('');
 const closeRef=React.useRef(null),cardRef=React.useRef(null),owner=auth.user?.id;
 React.useEffect(()=>{
  if(!open)return;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  closeRef.current?.focus({preventScroll:true});
  const dismiss=e=>{
   if(e.key==='Escape'){e.stopPropagation();setOpen(false);return}
   if(e.key!=='Tab')return;
   const focusable=[...cardRef.current?.querySelectorAll('button:not([disabled]),a[href],summary')||[]].filter(el=>el.getClientRects().length);
   if(!focusable.length)return;
   if(e.shiftKey&&document.activeElement===focusable[0]){e.preventDefault();focusable.at(-1).focus()}
   else if(!e.shiftKey&&document.activeElement===focusable.at(-1)){e.preventDefault();focusable[0].focus()}
  };
  document.addEventListener('keydown',dismiss);
  return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',dismiss);requestAnimationFrame(()=>{if(document.activeElement===document.body||!document.activeElement)document.querySelector('.christmas-circuit-spark')?.focus({preventScroll:true})})};
 },[open,setOpen]);
 React.useEffect(()=>{
  let live=true;
  setData(null);setState('loading');setSaveError('');setSaving(false);
  if(!open||!owner||!accountReady())return;
  setAccepted(accountStorage.getItem('solafliy:christmas-rsvp-final')==='yes');
  getPrivateInvitation().then(payload=>{
   if(live&&getAccountSnapshot().user?.id===owner&&accountReady()){
    setData(payload);setState(payload?'ready':'unavailable');
   }
  }).catch(()=>{if(live)setState('error')});
  return()=>{live=false};
 },[open,owner,attempt]);
 async function accept(){
  if(!requireAccount('private-content')||saving)return;
  setSaving(true);setSaveError('');
  const ok=await accountStorage.setItem('solafliy:christmas-rsvp-final','yes');
  if(getAccountSnapshot().user?.id!==owner)return;
  setSaving(false);
  if(ok)setAccepted(true);else setSaveError('Unable to confirm your response. Please try again.');
 }
 if(!open||!owner||!accountReady())return null;
 return <div role="dialog" aria-modal="true" aria-label="Private invitation" className="christmas-overlay" onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
   <section ref={cardRef} className="panel christmas-card gift-compact">
    <div className="gift-landscape" aria-hidden="true" style={{backgroundImage:'linear-gradient(180deg,#26372fba,#26372fd9),url("'+import.meta.env.BASE_URL+'lantern-city.svg")'}}/>
    <button ref={closeRef} type="button" className="gift-close" onClick={()=>setOpen(false)} aria-label="Close invitation">×</button>
    {state!=='ready'||!data?<div className="gift-message"><h2>Private invitation</h2><p role="status">{state==='loading'?'Opening your invitation…':state==='unavailable'?'This invitation is not available for your account.':'Unable to load your invitation securely.'}</p>{state==='error'&&<button onClick={()=>retry(n=>n+1)}>Try again</button>}</div>:<>
    <div className="gift-mast">
     <div className="gift-heading">
      <p className="gift-date">{data.date}</p>
      <p className="gift-from">{data.from}</p>
      <h2 className="christmas-title">{data.title}</h2>
      <div className="gift-star-label"><span aria-hidden="true">✦</span> {data.label}</div>
     </div>
     <div className="gift-dog" aria-hidden="true"><img src={import.meta.env.BASE_URL+'scrungle-dog.png'} alt=""/><span>✧</span></div>
    </div>
    <div className="gift-body">
     <div className="gift-message">{Array.isArray(data.message)&&data.message.map((message,i)=><p key={i}>{message}</p>)}</div>
     <details className="gift-reservation">
      <summary className="gift-confirmed">Reservation confirmed · OpenTable</summary>
      <div className="gift-reservation-details">
       <strong>{data.reservationTitle}</strong>
       <span>{data.date}</span>
       <span>{data.reservationName}</span>
       <span>{data.address}</span>
       <div className="gift-directions"><a href={'tel:'+String(data.phone||'').replace(/[^0-9+]/g,'')}>{data.phone}</a><a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(data.address||'')} target="_blank" rel="noreferrer">Directions</a></div>
      </div>
     </details>
    </div>
    <details className="gift-chef"><summary>{data.chefTitle} <span>Why he matters</span></summary><p>{data.chefText} {Array.isArray(data.chefLinks)&&data.chefLinks.filter(link=>typeof link.url==='string'&&/^https:\/\//.test(link.url)).map(link=><React.Fragment key={link.url}> · <a href={link.url} target="_blank" rel="noreferrer">{link.label}</a></React.Fragment>)}</p></details>
    <div className="gift-footer">
     <h3 className="christmas-greeting">{data.greeting}</h3>
     <button type="button" className="gift-accept" disabled={saving||accepted} onClick={accept}>{saving?'Saving…':accepted?'Accepted ♡':'Accept invitation ♡'}</button>
     {saveError&&<p role="alert">{saveError}</p>}
    </div></>}
   </section>
  </div>
}
