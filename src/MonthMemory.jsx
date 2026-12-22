import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {accountStorage,accountReady,requireAccount,subscribeAccount,getAccountSnapshot} from './accountStorage.js';
import PersonalMemoryCue from './PersonalMemoryCue.jsx';
import {MONTHS,DOMINIC_LETTERS,METHOD_SOURCE,makeRound,answerIsCorrect,monthCue,monthPracticeHint,parseMonthCues,serializeMonthCue,MONTH_CUE_KEY} from './monthMemory.js';
import './monthMemory.css';

const modes=[['story','Memory story'],['number','Number to month'],['month','Month to number'],['code','Code to month'],['order','Months in order']];
export default function MonthMemory(){
 const auth=useSyncExternalStore(subscribeAccount,getAccountSnapshot);
 return <MonthLab key={auth.user?.id||'guest'} auth={auth}/>;
}
function MonthLab({auth}){
 const signedIn=auth.state==='signed-in'&&!!auth.user?.id;
 const [cues,setCues]=useState(()=>parseMonthCues(accountStorage.getItem(MONTH_CUE_KEY))),[saving,setSaving]=useState(false),[saveStatus,setSaveStatus]=useState('');
 const pending=useRef(false),alive=useRef(true);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 async function saveCue(month,value){
  if(!requireAccount()||!accountReady()||pending.current)return false;
  const owner=getAccountSnapshot().user?.id;
  pending.current=true;setSaving(true);setSaveStatus('Saving to your account…');
  let ok=false;
  try{ok=await accountStorage.setItem(MONTH_CUE_KEY,serializeMonthCue(accountStorage.getItem(MONTH_CUE_KEY),month.number,value))}catch{}finally{pending.current=false}
  if(!alive.current||getAccountSnapshot().user?.id!==owner)return false;
  setSaving(false);
  if(ok){setCues(parseMonthCues(accountStorage.getItem(MONTH_CUE_KEY)));setSaveStatus('Saved to your account.')}else setSaveStatus('Could not save. Please try again.');
  return ok;
 }
 const editorFor=m=><PersonalMemoryCue key={m.number+':'+(cues[m.number]||'')} label={m.name} defaultCue={m.scene} customCue={cues[m.number]} signedIn={signedIn} busy={saving} onSignIn={()=>requireAccount()} onSave={value=>saveCue(m,value)}/>;
 const [mode,setMode]=useState('story'),[round,setRound]=useState(null),[step,setStep]=useState(0),[correct,setCorrect]=useState(false),[feedback,setFeedback]=useState(''),[hint,setHint]=useState(false);
 const target=round?.deck[step],complete=mode!=='story'&&!target;
 function begin(next){setMode(next);setRound(next==='story'?null:makeRound(next));setStep(0);setCorrect(false);setFeedback('');setHint(false)}
 function choose(choice){
  if(!target||correct)return;
  if(!answerIsCorrect(target,choice)){setFeedback('Not quite. Try again, or reveal the memory cue.');return}
  if(mode==='order'){setStep(i=>i+1);setFeedback(target.name+' is month '+target.number+'.');setHint(false)}
  else{setCorrect(true);setFeedback('Correct! '+target.name+' is month '+target.number+'.');setHint(false)}
 }
 function next(){setStep(i=>i+1);setCorrect(false);setFeedback('');setHint(false)}
 const choices=round?.choices.filter(c=>mode!=='order'||c.number>step)||[];
 return <section className="panel month-memory" data-signed-in={signedIn} aria-labelledby="month-memory-title">
  <header><h3 id="month-memory-title">Months of the year</h3><p className="muted">Learn the month numbers with the Dominic System, Person–Action–Object (PAO) cues, and a memory palace.</p></header>
  <div className="month-mode" aria-label="Month practice mode">{modes.map(([id,label])=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>begin(id)}>{label}</button>)}</div>
  {mode==='story'?<>
   <details className="study-fold"><summary>How to build a memory palace in three steps</summary><div className="month-method">
    <h4>1. Turn digits into initials</h4>
    <div className="month-digit-code" aria-label="Dominic number to letter key">{DOMINIC_LETTERS.map((letter,digit)=><div key={digit}><span>{digit}</span><strong>{letter}</strong></div>)}</div>
    <p>Write each month as two digits. For example, 01 becomes OA, the initials of Orion Astronaut.</p>
    <h4>2. Create a Person–Action–Object image</h4>
    <p>Give each pair of initials a distinctive character, action, and object. The examples below are original characters whose roles make their actions easy to picture. Replace any scene with your own memorable image; the digit code and month number stay the same.</p>
    <h4>3. Walk through a memory palace</h4>
    <p>Imagine twelve stops in a familiar home. At each stop, picture its scene, say the month and number, and mentally move to the next location. Recall the route in order or jump to a particular code.</p>
    <a href={METHOD_SOURCE} target="_blank" rel="noreferrer">Read Jonne’s original method at The Unlazy Way</a>
   </div></details>
   <ol className="month-story">{MONTHS.map(m=><li key={m.number}><div className="month-card-index"><span className="month-number" aria-label={'Month '+m.number}>{String(m.number).padStart(2,'0')}</span><span className="month-code">{m.code}</span></div><div><strong>{m.name}</strong><span className="month-peg">{m.locus}</span><details className="study-fold"><summary>Reveal the scene</summary>{!cues[m.number]&&<div className="month-pao"><strong>{m.person}</strong><span>{m.action} {m.object}</span></div>}<p>{monthCue(m,cues)}</p>{editorFor(m)}</details></div></li>)}</ol>
   <p className="muted">Your custom mnemonics are private and require sign-in to save. {saveStatus&&<span role="status">{saveStatus}</span>}</p>
   <button type="button" className="month-start" onClick={()=>begin('order')}>Practice the sequence</button>
  </>:complete?<div className="month-complete" role="status"><h4>All twelve months recalled.</h4><p>Try another round without looking at the story. Practice again tomorrow to make the sequence stick.</p><button type="button" onClick={()=>begin(mode)}>Practice again</button><button type="button" onClick={()=>begin('story')}>Review the story</button></div>:<>
   <div className="month-progress"><span>{mode==='order'?'Position':'Question'} {step+1} of 12</span><progress value={step+(correct?1:0)} max="12" aria-label="Months recalled"/></div>
   {mode==='order'&&<ol className="month-recalled" aria-label="Months in order">{MONTHS.slice(0,step).map(m=><li key={m.number}>{m.name}</li>)}</ol>}
   <h4 className="month-question">{mode==='order'?'Which month comes '+(step===0?'first?':'next?'):mode==='number'?'Which month is number '+target.number+'?':mode==='code'?'Which month matches '+target.code+'?':'What number is '+target.name+'?'}</h4>
   <div className={'month-choices'+(mode==='month'?' month-numbers':'')}>{choices.map(c=><button key={c.number} type="button" disabled={correct} aria-label={mode==='month'?'Month number '+c.number:c.name} className={correct&&answerIsCorrect(target,c)?'month-correct':''} onClick={()=>choose(c)}>{mode==='month'?c.number:c.name}</button>)}</div>
   <p className="month-feedback" role="status">{feedback}</p>
   {!correct&&<><button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?'Hide memory cue':'Reveal memory cue'}</button>{hint&&<p className="month-hint">{monthPracticeHint(target,cues)}</p>}</>}
   {correct&&<button type="button" onClick={next}>{step===11?'Finish round':'Next question'}</button>}
  </>}
 </section>
}
