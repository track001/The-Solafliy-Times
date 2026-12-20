import React from 'react';
import {accountStorage,requireAccount} from './accountStorage.js';
import './giftFeatures.css';

export default function ChristmasGift({open,setOpen}){
 const [accepted,setAccepted]=React.useState(()=>accountStorage.getItem('solafliy:christmas-rsvp-final')==='yes');
 const closeRef=React.useRef(null);
 React.useEffect(()=>{
  if(!open)return;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  closeRef.current?.focus({preventScroll:true});
  const dismiss=e=>{if(e.key==='Escape'){e.stopPropagation();setOpen(false)}};
  document.addEventListener('keydown',dismiss);
  return()=>{document.body.style.overflow=previousOverflow;document.removeEventListener('keydown',dismiss);requestAnimationFrame(()=>{if(document.activeElement===document.body||!document.activeElement)document.querySelector('.christmas-circuit-spark')?.focus({preventScroll:true})})};
 },[open,setOpen]);
 if(!open)return null;
 return <div role="dialog" aria-modal="true" aria-label="Christmas dinner invitation" className="christmas-overlay" onClick={e=>{if(e.target===e.currentTarget)setOpen(false)}}>
   <section className="panel christmas-card gift-compact">
    <div className="gift-landscape" aria-hidden="true" style={{backgroundImage:'linear-gradient(180deg,#26372fba,#26372fd9),url("'+import.meta.env.BASE_URL+'lantern-city.svg")'}}/>
    <button ref={closeRef} type="button" className="gift-close" onClick={()=>setOpen(false)} aria-label="Close invitation">×</button>
    <div className="gift-mast">
     <div className="gift-heading">
      <p className="gift-date">Wednesday, December 23, 2026 · 8:00 PM</p>
      <p className="gift-from">A Christmas gift from Ti, for Cameron</p>
      <h2 className="christmas-title">Kizaki</h2>
      <div className="gift-star-label"><span aria-hidden="true">✦</span> One Michelin star · Omakase for two</div>
     </div>
     <div className="gift-dog" aria-hidden="true"><img src={import.meta.env.BASE_URL+'scrungle-dog.png'} alt=""/><span>✧</span></div>
    </div>
    <div className="gift-body">
     <div className="gift-message">
      <p>For our love of omakase, I wanted to make this one extra special (: We’re going to Kizaki, the only sushi omakase on Colorado’s 2026 Michelin-starred list.</p>
      <p>About 20 courses of Edomae sushi, prepared with traditional Tokyo techniques. Dinner is taken care of.</p>
     </div>
     <details className="gift-reservation">
      <summary className="gift-confirmed">✓ Reservation confirmed · OpenTable</summary>
      <div className="gift-reservation-details">
       <strong>Kizaki · Omakase table</strong>
       <span>Wednesday, December 23, 2026 · 8:00 PM</span>
       <span>2 guests · Reserved under Tiana Schwarz</span>
       <span>1551 S Pearl St, Denver, CO 80210</span>
       <div className="gift-directions"><a href="tel:+17205122753">(720) 512-2753</a><a href="https://www.google.com/maps/search/?api=1&query=1551+S+Pearl+St+Denver+CO" target="_blank" rel="noreferrer">Directions ↗</a></div>
      </div>
     </details>
    </div>
    <details className="gift-chef"><summary>Meet Chef Toshi Kizaki <span>Why he matters</span></summary><p>Chef Kizaki helped establish Denver’s modern sushi scene when he opened Sushi Den in 1984. This namesake counter is the culmination of more than four decades of craftsmanship, honoring Edomae sushi through curing, aging, and carefully seasoned rice. <a href="https://www.kizakiden.com/" target="_blank" rel="noreferrer">Meet the chef ↗</a> · <a href="https://guide.michelin.com/us/en/colorado/denver_1261491/restaurant/kizaki" target="_blank" rel="noreferrer">Michelin Guide ↗</a></p></details>
    <div className="gift-footer">
     <h3 className="christmas-greeting">merry christmas, stinky ♡</h3>
     <button type="button" className="gift-accept" onClick={()=>{if(!requireAccount())return;accountStorage.setItem('solafliy:christmas-rsvp-final','yes');setAccepted(true)}}>{accepted?'Accepted ♡':'Accept invitation ♡'}</button>
    </div>
   </section>
  </div>
}
