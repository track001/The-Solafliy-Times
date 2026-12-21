import React,{useState} from 'react';
import {MONTHS,DOMINIC_LETTERS,METHOD_SOURCE,makeRound,answerIsCorrect,memoryHint} from './monthMemory.js';
import './monthMemory.css';

const modes=[['story','Memory story'],['number','Number to month'],['month','Month to number'],['code','Code to month'],['order','Months in order']];
export default function MonthMemory(){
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
 return <section className="panel month-memory" aria-labelledby="month-memory-title">
  <header><h3 id="month-memory-title">Months of the year</h3><p className="muted">Learn the month numbers with the Dominic System, Person–Action–Object (PAO) cues, and a memory palace.</p></header>
  <div className="month-mode" aria-label="Month practice mode">{modes.map(([id,label])=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>begin(id)}>{label}</button>)}</div>
  {mode==='story'?<>
   <div className="month-method">
    <h4>1. Turn digits into initials</h4>
    <div className="month-digit-code" aria-label="Dominic number to letter key">{DOMINIC_LETTERS.map((letter,digit)=><div key={digit}><span>{digit}</span><strong>{letter}</strong></div>)}</div>
    <p>Write each month as two digits. For example, 01 becomes OA, the initials of Orion Astronaut.</p>
    <h4>2. Create a Person–Action–Object image</h4>
    <p>Give each pair of initials a distinctive character, action, and object. The examples below are original characters whose roles make their actions easy to picture.</p>
    <h4>3. Walk through a memory palace</h4>
    <p>Imagine twelve stops in a familiar home. At each stop, picture its scene, say the month and number, and mentally move to the next location. Recall the route in order or jump to a particular code.</p>
    <a href={METHOD_SOURCE} target="_blank" rel="noreferrer">Read Jonne’s original method at The Unlazy Way</a>
   </div>
   <ol className="month-story">{MONTHS.map(m=><li key={m.number}><div className="month-card-index"><span className="month-number" aria-label={'Month '+m.number}>{String(m.number).padStart(2,'0')}</span><span className="month-code">{m.code}</span></div><div><strong>{m.name}</strong><span className="month-peg">{m.locus}</span><div className="month-pao"><strong>{m.person}</strong><span>{m.action} {m.object}</span></div><p>{m.scene}</p></div></li>)}</ol>
   <button type="button" className="month-start" onClick={()=>begin('order')}>Practice the sequence</button>
  </>:complete?<div className="month-complete" role="status"><h4>All twelve months recalled.</h4><p>Try another round without looking at the story. Practice again tomorrow to make the sequence stick.</p><button type="button" onClick={()=>begin(mode)}>Practice again</button><button type="button" onClick={()=>begin('story')}>Review the story</button></div>:<>
   <div className="month-progress"><span>{mode==='order'?'Position':'Question'} {step+1} of 12</span><progress value={step+(correct?1:0)} max="12" aria-label="Months recalled"/></div>
   {mode==='order'&&<ol className="month-recalled" aria-label="Months in order">{MONTHS.slice(0,step).map(m=><li key={m.number}>{m.name}</li>)}</ol>}
   <h4 className="month-question">{mode==='order'?'Which month comes '+(step===0?'first?':'next?'):mode==='number'?'Which month is number '+target.number+'?':mode==='code'?'Which month matches '+target.code+'?':'What number is '+target.name+'?'}</h4>
   <div className={'month-choices'+(mode==='month'?' month-numbers':'')}>{choices.map(c=><button key={c.number} type="button" disabled={correct} aria-label={mode==='month'?'Month number '+c.number:c.name} className={correct&&answerIsCorrect(target,c)?'month-correct':''} onClick={()=>choose(c)}>{mode==='month'?c.number:c.name}</button>)}</div>
   <p className="month-feedback" role="status">{feedback}</p>
   {!correct&&<><button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?'Hide memory cue':'Reveal memory cue'}</button>{hint&&<p className="month-hint">{memoryHint(target)}</p>}</>}
   {correct&&<button type="button" onClick={next}>{step===11?'Finish round':'Next question'}</button>}
  </>}
 </section>
}
