import GoogleMark from './GoogleMark.jsx';
import React,{useEffect,useRef,useState,useSyncExternalStore} from 'react';
import {accountStorage,requireAccount,accountReady,subscribeAccount,getAccountSnapshot} from './accountStorage.js';
import {ROUTES,displayStop,matchesStop,makeRailRound,parseRailRecord,serializeRailRecord,railCue,RAIL_STORAGE_KEY} from './railMemory.js';
import './railMemory.css';
import PersonalMemoryCue from './PersonalMemoryCue.jsx';

function StarIcon({filled=false}){return <svg width="17" height="17" viewBox="0 0 24 24" fill={filled?'currentColor':'none'} stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/></svg>}

export default function RailMemory({initialRouteId,initialStopId}={}){
 const auth=useSyncExternalStore(subscribeAccount,getAccountSnapshot);
 const [routeId,setRouteId]=useState(()=>ROUTES.some(r=>r.id===initialRouteId)?initialRouteId:ROUTES[0].id);
 const route=ROUTES.find(r=>r.id===routeId)||ROUTES[0];
 return <RailLab key={route.id+':'+(auth.user?.id||'guest')} route={route} auth={auth} routeId={routeId} setRouteId={setRouteId} initialStopId={initialStopId}/>;
}
function RailRain({direction='forward'}){
 const [paused,setPaused]=useState(false);
 return <div className="rail-ambience"><div className={'rail-rain-scene'+(paused?' rail-paused':'')+(direction==='reverse'?' rail-reverse':'')} aria-hidden="true"><div className="rail-rain-city"/><div className="rail-chicago-towers"><i/><i/><i/><i/><i/></div><span className="rail-chicago-label">Chicago · night ride</span><div className="rail-rain-track"/><div className="rail-rain-train"><i/><i><span className="rail-duck"><b/><em/></span></i><i/><i/></div>{Array.from({length:18},(_,i)=><span className="rail-raindrop" key={i} style={{left:((i*41+5)%100)+'%',animationDelay:-(i*.37)+'s',animationDuration:(1.35+(i%5)*.17)+'s'}}/>)}</div><button type="button" className="rail-rain-toggle" aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?'Resume animation':'Pause animation'}</button></div>;
}
function RailLab({route,auth,routeId,setRouteId,initialStopId}){
 const signedIn=auth.state==='signed-in'&&!!auth.user?.id;
 const readRecord=()=>parseRailRecord(accountStorage.getItem(RAIL_STORAGE_KEY),route);
 const [record,setRecord]=useState(readRecord),[mode,setMode]=useState('study'),[direction,setDirection]=useState('forward'),[scope,setScope]=useState('all');
 const [selected,setSelected]=useState(()=>route.stops.some(s=>s.id===initialStopId)?initialStopId:route.stops[0].id),[notesFor,setNotesFor]=useState('route'),[draft,setDraft]=useState(()=>readRecord().note),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const [round,setRound]=useState([]),[step,setStep]=useState(0),[guess,setGuess]=useState(''),[hint,setHint]=useState(false),[feedback,setFeedback]=useState(''),[resolved,setResolved]=useState(false),[results,setResults]=useState([]);
 const saving=useRef(false),alive=useRef(true),input=useRef(null),editor=useRef(null);
 useEffect(()=>{alive.current=true;return()=>{alive.current=false}},[]);
 const target=round[step]?.stop,finished=mode==='quiz'&&round.length>0&&!target;
 const sortedStars=route.stops.filter(s=>record.stars.includes(s.id));
 function changeEditor(id){if(id===notesFor)return;const stored=notesFor==='route'?record.note:record.stationNotes[notesFor]||'';if(draft!==stored&&!window.confirm('Discard the unsaved note?'))return;setNotesFor(id);setDraft(id==='route'?record.note:record.stationNotes[id]||'');}
 async function save(patch){
  if(!requireAccount()||!accountReady()||saving.current)return false;
  const owner=getAccountSnapshot().user?.id;
  saving.current=true;setBusy(true);setStatus('Saving to your account…');
  let ok=false;
  try{const prior=accountStorage.getItem(RAIL_STORAGE_KEY);ok=await accountStorage.setItem(RAIL_STORAGE_KEY,serializeRailRecord(prior,route,patch));}
  catch{}finally{saving.current=false}
  if(!alive.current||getAccountSnapshot().user?.id!==owner)return false;
  setBusy(false);
  if(ok){setRecord(readRecord());setStatus('Saved to your account.')}else setStatus('Could not save. Please try again.');
  return ok;
 }
 function toggleStar(stop){
  if(!requireAccount())return;
  const latest=readRecord();
  return save({stars:latest.stars.includes(stop.id)?latest.stars.filter(id=>id!==stop.id):[...latest.stars,stop.id]});
 }
 function saveNote(){
  if(!signedIn)return requireAccount();
  const latest=readRecord();
  return save(notesFor==='route'?{note:draft}:{stationNotes:{...latest.stationNotes,[notesFor]:draft}});
 }
 async function saveMnemonic(stop,value){
  if(!signedIn)return requireAccount();
  const current=readRecord();
  const mnemonics={...current.mnemonics};
  if(value.trim())mnemonics[stop.id]=value.trim();else delete mnemonics[stop.id];
  return save({mnemonics});
 }
 const cueEditor=stop=><PersonalMemoryCue key={stop.id+':'+(record.mnemonics[stop.id]||'')} label={displayStop(stop)} defaultCue={stop.hint} customCue={record.mnemonics[stop.id]} signedIn={signedIn} busy={busy} onSignIn={()=>requireAccount()} onSave={value=>saveMnemonic(stop,value)}/>;
 function start(dir=direction,chosenScope=scope){
  const next=makeRailRound(route,{direction:dir,scope:chosenScope,stars:record.stars});
  if(!next.length){setStatus('Star at least one stop to review it.');return}
  setDirection(dir);setScope(chosenScope);setRound(next);setStep(0);setGuess('');setHint(false);setFeedback('');setResolved(false);setResults([]);setMode('quiz');
 }
 function answer(e){
  e.preventDefault();if(!target||resolved||!guess.trim())return;
  if(matchesStop(target,guess)){setFeedback('Correct! '+displayStop(target)+'.');setResolved(true);setResults(old=>[...old,{id:target.id,correct:true}]);}
  else setFeedback('Not quite. Try again, reveal a cue, or check the answer.');
 }
 function reveal(){if(!target||resolved)return;setFeedback('The stop is '+displayStop(target)+'.');setResolved(true);setResults(old=>[...old,{id:target.id,correct:false}]);}
 function next(){setStep(s=>s+1);setGuess('');setHint(false);setFeedback('');setResolved(false);requestAnimationFrame(()=>input.current?.focus());}
 function viewStudy(){setDirection('forward');setMode('study');setFeedback('');}
 function noteOnStop(stop){changeEditor(stop.id);editor.current?.scrollIntoView({block:'nearest',behavior:'instant'});}
 const StarButton=({stop,compact=false,concealed=false})=><button type="button" className="rail-star" disabled={busy} title={record.stars.includes(stop.id)?'Remove from starred stops':'Star for review'} aria-label={(record.stars.includes(stop.id)?'Unstar ':'Star ')+(concealed?'current stop':displayStop(stop))} aria-pressed={record.stars.includes(stop.id)} onClick={()=>toggleStar(stop)}><StarIcon filled={record.stars.includes(stop.id)}/>{!compact&&<span>{record.stars.includes(stop.id)?'Starred for review':'Star for review'}</span>}</button>;
 return <section className="panel rail-memory" data-signed-in={signedIn} aria-labelledby="rail-memory-title" style={{'--rail-color':route.color}}>
  <header className="rail-header"><div><h3 id="rail-memory-title">Train lines</h3><p className="muted">Build a mental route through the stops, then recall the journey in either direction.</p></div><label className="rail-route-label">Choose a line<select aria-label="Choose a line" value={routeId} disabled={busy} onChange={e=>setRouteId(e.target.value)}>{ROUTES.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select></label></header>
  <div className="rail-route-heading"><span className="rail-dot" aria-hidden="true"/><div><h4>{route.name}</h4><span className="muted">{route.description} · {route.stops.length} {route.countLabel||'stops'}</span></div></div>
  <RailRain direction={direction}/>
  <div className="rail-modes" aria-label="Train practice mode">{[['study','Study route'],['forward','Forward recall'],['reverse','Reverse recall']].map(([id,label])=><button type="button" key={id} aria-pressed={id==='study'?mode==='study':mode==='quiz'&&direction===id} onClick={()=>id==='study'?viewStudy():start(id)}>{label}</button>)}</div>
  <div className="rail-settings"><label>Practice section<select aria-label="Practice section" value={scope} onChange={e=>{const s=e.target.value;if(mode==='quiz')start(direction,s);else setScope(s)}}><option value="all">Entire {route.countLabel?'connection':'line'}</option>{route.sections.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}<option value="starred" disabled={!sortedStars.length}>Starred stops ({sortedStars.length})</option></select></label>{mode==='study'?<><button type="button" onClick={()=>start('forward')}>Start forward</button><button type="button" onClick={()=>start('reverse')}>Start reverse</button></>:<button type="button" onClick={()=>start()}>Restart round</button>}</div>
  {mode==='study'?<>
   <p className="muted rail-method">Memory palace: picture the train itself as your mental route. At each stop, imagine its ridiculous scene, link it to the next one, and recall the journey backwards. Learn one section at a time. Select any station to see its memory picture.</p>
   <div className="rail-diagram" aria-label={route.name+' schematic station diagram'} data-sections={route.sections.length}>{route.sections.map(section=><section className="rail-branch" key={section.id}><h5>{section.label}</h5><ol start={section.start+1}>{route.stops.slice(section.start,section.end).map(stop=><li key={stop.id} className={'rail-stop'+(selected===stop.id?' is-selected':'')}><div className="rail-stop-row"><span className="rail-node" aria-hidden="true"/><button type="button" className="rail-stop-pick" aria-expanded={selected===stop.id} aria-label={'Memory cue for '+displayStop(stop)} onClick={()=>setSelected(selected===stop.id?'':stop.id)}><span className="rail-position">{String(stop.number).padStart(2,'0')}</span><span>{stop.name}{stop.branch&&<small>{stop.branch==='airport'?'Airport terminal':stop.branch}</small>}</span></button><StarButton stop={stop} compact/></div>{selected===stop.id&&<div className="rail-inline-cue"><strong>Memory picture</strong><p>{railCue(stop,record)}</p>{cueEditor(stop)}<button type="button" onClick={()=>noteOnStop(stop)}>Add station note</button></div>}</li>)}</ol></section>)}</div>
   <p className="rail-source-note muted">{route.note}</p>
  </>:finished?<div className="rail-quiz" role="status"><h4>Round complete</h4><p>{results.filter(r=>r.correct).length} of {round.length} recalled without revealing the answer.</p>{results.some(r=>!r.correct)&&<div><p>Review these stops:</p><ul className="rail-review">{results.filter(r=>!r.correct).map(r=>{const stop=route.stops.find(s=>s.id===r.id);return <li key={r.id}><span>{displayStop(stop)}</span><StarButton stop={stop}/></li>})}</ul></div>}<button type="button" onClick={()=>start()}>Practice again</button> <button type="button" onClick={viewStudy}>Review route</button></div>:target&&<div className="rail-quiz">
   <div className="rail-progress"><span>Stop {step+1} of {round.length} · Toward {direction==='forward'?route.forward:route.reverse}</span><progress aria-label="Stops practiced" value={step+(resolved?1:0)} max={round.length}/></div>
   <h4>{round[step].previous?'Which stop follows '+displayStop(round[step].previous)+'?':'Which station begins the journey?'}</h4>
   <form className="rail-guess-form" onSubmit={answer}><label htmlFor="rail-guess">Station name</label><div><input ref={input} id="rail-guess" autoComplete="off" spellCheck={false} placeholder="Type the station name" value={guess} onChange={e=>setGuess(e.target.value)} disabled={resolved} maxLength={100}/><button type="submit" disabled={resolved||!guess.trim()}>Check</button></div></form>
   <p className="rail-feedback" role="status">{feedback}</p>
   {!resolved&&<div className="rail-quiz-buttons"><button type="button" aria-expanded={hint} onClick={()=>setHint(h=>!h)}>{hint?'Hide hint':'Reveal hint'}</button><button type="button" onClick={reveal}>Reveal answer</button><StarButton stop={target} concealed/></div>}
   {!resolved&&hint&&<p className="rail-hint">{railCue(target,record)} <strong>Starts with {target.name[0]}.</strong></p>}
   {resolved&&<><div className="rail-quiz-buttons"><StarButton stop={target}/><button type="button" onClick={()=>noteOnStop(target)}>Add station note</button><button type="button" onClick={next}>{step===round.length-1?'Finish round':'Next stop'}</button></div>{cueEditor(target)}</>}
  </div>}
  <section className="rail-private" ref={editor} aria-label="Private route study notes">
   <h4>Study notebook</h4>
   {!signedIn?<><p className="muted">Sign in to save difficult stops, personal mnemonics, and notes to your private account. Practice is available to everyone.</p><button type="button" onClick={()=>requireAccount()}><GoogleMark/>Sign in to save progress</button></>:<>
    <div className="rail-star-list"><strong>Starred stops ({sortedStars.length})</strong>{!sortedStars.length?<p className="muted">Star a stop that needs another pass.</p>:<ul>{sortedStars.map(stop=><li key={stop.id}><button type="button" onClick={()=>noteOnStop(stop)}>{displayStop(stop)}</button><StarButton stop={stop} compact/></li>)}</ul>}</div>
    <label>Note for<select aria-label="Note for" value={notesFor} onChange={e=>changeEditor(e.target.value)}><option value="route">Entire route</option>{route.stops.map(stop=><option key={stop.id} value={stop.id}>{displayStop(stop)}</option>)}</select></label>
    <label htmlFor="rail-note">What are you working on or stuck on?</label><textarea id="rail-note" rows={3} value={draft} maxLength={notesFor==='route'?2000:1000} placeholder="Write a troublesome stop, study goal, or note…" onChange={e=>setDraft(e.target.value)} disabled={busy}/>
    <button type="button" disabled={busy||draft===(notesFor==='route'?record.note:record.stationNotes[notesFor]||'')} onClick={saveNote}>Save note</button>
   </>}
   <p className="rail-save-status" role="status">{status}</p>
  </section>
  <footer className="rail-sources muted"><strong>Route sources</strong><p><a href={route.source} target="_blank" rel="noopener noreferrer">{route.sourceLabel}</a>{route.transferSource&&<> · <a href={route.transferSource} target="_blank" rel="noopener noreferrer">{route.transferLabel}</a></>}</p><p>Station list last updated December 21, 2026. Curated route order, not live schedules or service alerts. Check the operator before traveling.</p><p>{route.note}</p></footer>
 </section>;
}