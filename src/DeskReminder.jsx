import React,{useEffect,useState} from 'react';
import {getDeskReminder} from './accountStorage.js';
import {calendarDays,reminderDate,validateReminder,safeRegistrarLink} from './deskReminderLogic.js';
export default function DeskReminder(){
 const [reminder,setReminder]=useState(null),[now,setNow]=useState(Date.now);
 useEffect(()=>{let active=true;getDeskReminder().then(r=>{if(active)setReminder(validateReminder(r))}).catch(()=>{});const tick=()=>setNow(Date.now());const timer=setInterval(tick,60000);window.addEventListener('focus',tick);return()=>{active=false;clearInterval(timer);window.removeEventListener('focus',tick)}},[]);
 if(!reminder)return null;
 const end=calendarDays(reminder.endDate,now),semester=calendarDays(reminder.semesterDate,now),start=calendarDays(reminder.startDate,now);
 if(semester<0)return null;
 const label=(n,past)=>n>0?n+' '+(n===1?'day':'days'):n===0?'Today':past;
 const short=safeRegistrarLink(reminder.sourceShort),term=safeRegistrarLink(reminder.sourceTerm);
 return <section className="desk-window" aria-label="Academic reminder" style={{margin:'0 0 16px',padding:14,background:'rgba(185,155,84,.06)'}}>
 <small className="muted">{reminder.subtitle}</small><h3 style={{margin:'7px 0'}}>{reminder.title}</h3>
 <p style={{fontSize:13}}>{start===0?'Starts today':start>0?'Starts '+reminderDate(reminder.startDate):'Started '+reminderDate(reminder.startDate)} · {reminderDate(reminder.endDate)}</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,160px),1fr))',gap:8,margin:'12px 0'}}>
 {[[end,'Interim class ends',reminder.endDate,'Completed'],[semester,'Spring semester begins',reminder.semesterDate,'Started']].map(([days,caption,date,past])=><div key={caption} style={{border:'1px solid #8884',borderRadius:8,padding:10}}><small>{caption}</small><strong style={{display:'block',fontSize:24,fontVariantNumeric:'tabular-nums'}}>{label(days,past)}</strong><small>{reminderDate(date)}</small></div>)}
 </div>
 <p><strong>Case study:</strong> {reminder.definition}</p><p><strong>Why it matters:</strong> {reminder.importance}</p><p style={{fontStyle:'italic',marginBottom:8}}>{reminder.note}</p>
 <small className="muted">Countdowns use Colorado calendar days. {short&&<a href={short} target="_blank" rel="noopener noreferrer">Course dates</a>}{short&&term?' · ':null}{term&&<a href={term} target="_blank" rel="noopener noreferrer">Semester dates</a>}</small>
 </section>
}
