import GoogleMark from './GoogleMark.jsx';
import React,{useState,useMemo,useRef} from 'react';
import {accountStorage,accountReady,getAccountSnapshot,signIn} from './accountStorage.js';
import {profileFor} from './janeStreetProfiles.js';
import {StudyNotes,GuidedStudy} from './JaneStreetStudy.jsx';
import {readWork,workKey,statuses} from './janeStreetWork.js';
const monthLabel=month=>new Intl.DateTimeFormat('en-US',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
const archiveURL='https://www.janestreet.com/puzzles/archive/';
export function JaneStreetArchive({items,puzzle,complete,onLoad}){
  const [query,setQuery]=useState(''),[year,setYear]=useState('all'),[page,setPage]=useState(0),[revealed,setRevealed]=useState('');
  const past=items.filter(item=>item.month<puzzle.month&& !item.puzzleUrl.includes('/current-puzzle/'));
  const years=[...new Set(past.map(x=>x.month.slice(0,4)))];
  const filtered=past.filter(x=>(year==='all'||x.month.startsWith(year))&&(monthLabel(x.month)+' '+x.title).toLowerCase().includes(query.trim().toLowerCase()));
  const pages=Math.max(1,Math.ceil(filtered.length/10)),currentPage=Math.min(page,pages-1);
  return <details className="jsp-guide jsp-archive">
    <summary>Past Puzzles &amp; Official Solutions <span className="muted">{past.length} indexed</span></summary>
    <p className="muted">Browse previous editions. Solutions stay hidden unless you choose to reveal their links.</p>
    <div className="jsp-archive-filters"><label>Search<input value={query} placeholder="Puzzle or month" onChange={e=>{setQuery(e.target.value);setPage(0);setRevealed('');}}/></label><label>Year<select value={year} onChange={e=>{setYear(e.target.value);setPage(0);setRevealed('');}}><option value="all">All Years</option>{years.map(y=><option key={y}>{y}</option>)}</select></label></div>
    <div className="jsp-archive-list">{filtered.slice(currentPage*10,currentPage*10+10).map(item=>{
      const id=item.month+item.title,open=revealed===id;
      return <article key={id} className="jsp-archive-row"><div><small className="muted">{monthLabel(item.month)}</small><strong>{item.title}</strong></div><div className="jsp-material-actions"><button type="button" onClick={()=>onLoad(item)}>{profileFor(item)?'Load Lab':'Load Puzzle'}</button><a className="jsp-inline-button" href={item.puzzleUrl} target="_blank" rel="noopener noreferrer">Open Puzzle</a>{item.solutionUrl?<button type="button" aria-expanded={open} onClick={()=>setRevealed(open?'':id)}>{open?'Hide Solution':'Reveal Solution'}</button>:<small className="muted">Solution Not Published</small>}</div>{open&&<div className="jsp-spoiler"><p>Contains the answer and explanation.</p><a href={item.solutionUrl} target="_blank" rel="noopener noreferrer">Open Official Solution</a></div>}</article>;
    })}{!filtered.length&&<p className="muted">No matching past puzzles.</p>}</div>
    {pages>1&&<div className="jsp-archive-pages"><button type="button" disabled={currentPage===0} onClick={()=>{setPage(currentPage-1);setRevealed('');}}>Previous</button><small>Page {currentPage+1} of {pages}</small><button type="button" disabled={currentPage+1===pages} onClick={()=>{setPage(currentPage+1);setRevealed('');}}>Next</button></div>}
    <p className="muted">{complete?'Links are collected from Jane Street’s official archive.':'The full index is still being collected.'} <a href={archiveURL} target="_blank" rel="noopener noreferrer">Open Full Official Archive</a></p>
  </details>;
}
function WorkEditor({item,current,owner,progressRef,onSaved,dirtyRef,profile}){
  const [saved,setSaved]=useState(()=>readWork(accountStorage,item.month)),[note,setNote]=useState(saved?.note||''),[status,setStatus]=useState(saved?.status||'In Progress'),[message,setMessage]=useState(''),[busy,setBusy]=useState(false);
  const [study,setStudy]=useState(saved?.study||{});
  async function save(){
    if(!accountReady()||getAccountSnapshot().user?.id!==owner){setMessage('Sign in again before saving.');return;}
    setBusy(true);setMessage('Saving…');
    const workspace=current&&progressRef.current?progressRef.current:(saved?.workspace||null);
    const record={v:1,month:item.month,title:item.title,note,status,workspace,study,updatedAt:new Date().toISOString()};
    const ok=await accountStorage.setItem(workKey(item.month),JSON.stringify(record));
    if(getAccountSnapshot().user?.id!==owner)return;
    setBusy(false);setMessage(ok?'Saved to your private account.':'Could not save. Your draft is still here; please retry.');
    if(ok){setSaved(record);onSaved();}
  }
  const dirty=note!==(saved?.note||'')||status!==(saved?.status||'In Progress')||JSON.stringify(study)!==JSON.stringify(saved?.study||{});
  dirtyRef.current=dirty;
  return <div className="jsp-work-editor">
    <label>Progress<select value={status} onChange={e=>{setStatus(e.target.value);setMessage('');}}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label>
    <label>Where I Left Off<textarea value={note} maxLength={6000} rows={5} onChange={e=>{setNote(e.target.value);setMessage('');}} placeholder="Observations, attempted approaches, questions, and next steps."/></label>
    <StudyNotes data={study} onChange={setStudy}/>
    {current&&profile&&<GuidedStudy key={item.month} profile={profile} item={item} data={study} onChange={setStudy}/>}
    <small className="muted">{note.length}/6000 characters{dirty?' · Unsaved changes':''}</small>
    {current?<p className="muted">Saving also captures your current sheet selection, layer adjustments, and bounded canvas annotations. Imported files are session-only.</p>:saved?.workspace&&<p className="muted">Saved layer settings are retained. Load that month from the archive to revisit its materials.</p>}
    <div className="jsp-material-actions"><button type="button" disabled={busy} onClick={save}>{busy?'Saving…':'Save Progress'}</button>{saved?.updatedAt&&<small className="muted">Last saved {new Date(saved.updatedAt).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'})}</small>}</div>
    {message&&<p className="muted" role="status">{message}</p>}
  </div>;
}
export function JaneStreetNotebook({puzzle,items,owner,progressRef,profile}){
  const [month,setMonth]=useState(puzzle.month),[,setRevision]=useState(0),[savedOnly,setSavedOnly]=useState(false);
  const dirtyRef=useRef(false);
  const choices=useMemo(()=>[...new Map([puzzle,...items.filter(x=>x.month!==puzzle.month)].map(x=>[x.month,x])).values()].sort((a,b)=>b.month.localeCompare(a.month)),[puzzle,items]);
  const current=choices.find(x=>x.month===month)||puzzle;
  const savedCount=owner?choices.filter(x=>readWork(accountStorage,x.month)).length:0;
  const options=choices.filter(x=>!savedOnly||x.month===current.month||readWork(accountStorage,x.month));
  return <details className="jsp-guide jsp-notebook" open={!!owner}>
    <summary>My Puzzle Notebook <span className="muted">{owner?savedCount+' saved':'Private'}</span></summary>
    {!owner?<div><p className="muted">Sign in to save your personal notes and layer settings by month. Other readers cannot see your work.</p><button type="button" onClick={()=>signIn(false,{returnToTab:true})}><GoogleMark/>Sign In to Save Progress</button></div>:<>
      <div className="jsp-archive-filters"><label>Puzzle Month<select value={current.month} onChange={e=>{if(!dirtyRef.current||window.confirm("Switch months without saving these notes?")){dirtyRef.current=false;setMonth(e.target.value);}}}>{options.map(x=><option key={x.month} value={x.month}>{monthLabel(x.month)}: {x.title}{readWork(accountStorage,x.month)?' (Saved)':''}</option>)}</select></label><label className="jsp-saved-only"><input type="checkbox" checked={savedOnly} onChange={e=>setSavedOnly(e.target.checked)}/> Saved Months Only</label></div>
      <p className="muted">Only your signed-in account can read or edit this work. Save before changing months.</p>
      <WorkEditor key={owner+':'+current.month} item={current} current={current.month===puzzle.month} owner={owner} progressRef={progressRef} profile={profile} dirtyRef={dirtyRef} onSaved={()=>setRevision(n=>n+1)}/>
    </>}
  </details>;
}
