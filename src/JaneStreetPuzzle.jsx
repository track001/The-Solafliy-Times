import React, {useEffect, useState, useRef, useSyncExternalStore, useCallback} from 'react';
import bundledPuzzle from '../public/data/jane-street-puzzle.json';
import {CURRENT_PUZZLE, PUZZLE_ARCHIVE, hintsFor, puzzleStatus, validPuzzle} from './janeStreetHints.js';
import JaneStreetWorkspace from './JaneStreetWorkspace.jsx';
import {normalizeMaterial,safePdf,officialLogo} from './janeStreetSheets.js';
import bundledArchive from '../public/data/jane-street-archive.json';
import {subscribeAccount,getAccountSnapshot,accountStorage} from './accountStorage.js';
import {archiveItems,readWork} from './janeStreetWork.js';
import {JaneStreetArchive,JaneStreetNotebook} from './JaneStreetArchive.jsx';
import './janeStreetPuzzle.css';

const monthLabel = month => new Intl.DateTimeFormat('en-US', {month:'long', year:'numeric', timeZone:'UTC'}).format(new Date(month+'-01T00:00:00Z'));
const dateLabel = value => /^\d{4}-\d{2}-\d{2}$/.test(value)
  ? new Intl.DateTimeFormat('en-US', {dateStyle:'long', timeZone:'UTC'}).format(new Date(value+'T00:00:00Z'))
  : new Intl.DateTimeFormat('en-US', {dateStyle:'medium', timeStyle:'short', timeZone:'America/Denver'}).format(new Date(value))+' MT';

export default function JaneStreetPuzzle() {
  const [puzzle, setPuzzle] = useState(bundledPuzzle);
  const [archive,setArchive]=useState(bundledArchive);
  const account=useSyncExternalStore(subscribeAccount,getAccountSnapshot,getAccountSnapshot);
  const owner=account.state==='signed-in'?account.user?.id:null;
  const [loadFailed, setLoadFailed] = useState(false);
  const [rawMaterials,setRawMaterials]=useState(null);
  const [materialsFailed,setMaterialsFailed]=useState(false);
  useEffect(() => {
    let active = true;
    fetch(import.meta.env.BASE_URL+'data/jane-street-puzzle.json', {cache:'no-cache'})
      .then(response => {if (!response.ok) throw Error('Puzzle feed unavailable'); return response.json();})
      .then(data => {if (!validPuzzle(data)) throw Error('Invalid puzzle feed'); if(active) setPuzzle(data);})
      .catch(() => {if(active) setLoadFailed(true);});
    fetch(import.meta.env.BASE_URL+'data/jane-street-archive.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('Archive unavailable');return r.json();}).then(data=>{if(active&&archiveItems(data).length)setArchive(data);}).catch(()=>{});
    fetch(import.meta.env.BASE_URL+'data/jane-street-sheets.json', {cache:'no-cache'})
      .then(response=>{if(!response.ok)throw Error('Puzzle images unavailable');return response.json();})
      .then(data=>{if(active)setRawMaterials(data);})
      .catch(()=>{if(active)setMaterialsFailed(true);});
    return () => {active = false;};
  }, []);
  return <PuzzleSession key={(owner||'guest')+':'+puzzle.month+':'+puzzle.title} {...{owner,puzzle,archive,loadFailed,rawMaterials,materialsFailed}}/>;
}
function PuzzleSession({owner,puzzle,archive,loadFailed,rawMaterials,materialsFailed}){
  const progressRef=useRef(null);
  const saved=owner?readWork(accountStorage,puzzle.month):null;
  const onProgressChange=useCallback(progress=>{progressRef.current=progress;},[]);
  const items=archiveItems(archive);
  const {fresh,newlyDetected} = puzzleStatus(puzzle);
  const {specific,prompts} = hintsFor(puzzle);
  const current = fresh && !loadFailed;
  const materials=normalizeMaterial(rawMaterials,puzzle);
  const pdf=materials?.pdf||safePdf(puzzle.assets?.pdf);
  const logo=materials?.logo?import.meta.env.BASE_URL+materials.logo:officialLogo;
  return <section className="panel jane-street-puzzle" aria-labelledby="jane-street-title">
    <div className="jsp-top">
      <div>
        <h3 id="jane-street-title" className="jsp-brand"><img key={logo} src={logo} alt="" width="24" height="24" onLoad={e=>{e.currentTarget.hidden=false;}} onError={e=>{e.currentTarget.hidden=true;}}/> Jane Street Puzzles</h3>
        <p className="muted jsp-intro">Logic, mathematics, and creative problem solving from the quantitative trading firm.</p>
      </div>
      <span className={'jsp-status'+(newlyDetected && current?' jsp-new':'')}>{!current?'Last verified':newlyDetected?'New puzzle detected':'Current puzzle'}</span>
    </div>
    <div className="jsp-feature">
      <div className="jsp-title">
        <span className="jsp-month">{monthLabel(puzzle.month)} edition</span>
        <h4>{puzzle.title}</h4>
        <p className="muted jsp-checked">Last checked: {dateLabel(puzzle.checkedAt)}{newlyDetected && current && puzzle.detectedAt?' · Detected '+dateLabel(puzzle.detectedAt):''}</p>
      </div>
      <div className="jsp-links">
        <a className="jsp-primary" href={CURRENT_PUZZLE} target="_blank" rel="noopener noreferrer">Open Current Puzzle</a>
        <a href={PUZZLE_ARCHIVE} target="_blank" rel="noopener noreferrer">Puzzle Archive</a>
      </div>
    </div>
    {!current && <p className="muted jsp-notice" role="status">The latest check may be delayed or unavailable. Open Jane Street to confirm the current puzzle.</p>}
    {materials&&(materials.sheets.length||materials.photos.length||materials.pdf)?<JaneStreetWorkspace key={'materials:'+puzzle.month+puzzle.title} materials={materials} initialProgress={saved?.title===puzzle.title?saved.workspace:null} onProgressChange={onProgressChange}/>:
      pdf?<div className="jsp-material-fallback"><a className="jsp-inline-button" href={pdf} target="_blank" rel="noopener noreferrer">Original Printable PDF</a>{materialsFailed||rawMaterials?<p className="muted">Sheet previews are unavailable; open the original to print or save.</p>:<p className="muted" role="status">Loading printable sheets…</p>}</div>:null}
    <JaneStreetNotebook puzzle={puzzle} items={items} owner={owner} progressRef={progressRef}/>
    <JaneStreetArchive items={items} puzzle={puzzle} complete={archive.complete===true}/>
    <details className="jsp-guide jsp-hints" key={'hints:'+puzzle.month+puzzle.title}>
      <summary>Need a Hint? <span className="muted">Optional, no answers</span></summary>
      <p className="muted">{specific?'Thought prompts for this puzzle, not a verified solution.':'General problem-solving prompts until puzzle-specific guidance is reviewed.'} Try the puzzle first, then reveal only what you need.</p>
      {prompts.map(([heading,content],i)=><details className="jsp-hint" key={heading}><summary>Hint {i+1}: {heading}</summary><p>{content}</p></details>)}
    </details>
    <p className="muted jsp-foot">Checked with the morning and evening editions. Jane Street publishes the puzzle month, not necessarily an exact posting time.</p>
  </section>;
}
