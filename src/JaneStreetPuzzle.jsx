import React, {useEffect, useState, useRef, useSyncExternalStore, useCallback} from 'react';
import bundledPuzzle from '../public/data/jane-street-puzzle.json';
import {CURRENT_PUZZLE, PUZZLE_ARCHIVE, puzzleStatus, validPuzzle} from './janeStreetHints.js';
import JaneStreetWorkspace from './JaneStreetWorkspace.jsx';
import {normalizeMaterial,safePdf,officialLogo} from './janeStreetSheets.js';
import bundledArchive from '../public/data/jane-street-archive.json';
import {subscribeAccount,getAccountSnapshot,accountStorage} from './accountStorage.js';
import {archiveItems,readWork} from './janeStreetWork.js';
import {JaneStreetArchive,JaneStreetNotebook} from './JaneStreetArchive.jsx';
import {profileFor} from './janeStreetProfiles.js';
import {PuzzleAcademy} from './JaneStreetStudy.jsx';
import PuzzleCoach,{usedHints} from './PuzzleCoach.jsx';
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
  const onProgressChange=useCallback(progress=>{progressRef.current=progress;},[]);
  const items=archiveItems(archive);
  const [archived,setArchived]=useState(null);
  const [archiveMaterials,setArchiveMaterials]=useState(null);
  const selected=archived||puzzle;
  const switchPuzzle=item=>{if((item?.month||puzzle.month)===selected.month)return;if(!window.confirm('Switch puzzle? Save your notebook and export local imports first if needed.'))return;setArchived(item);setArchiveMaterials(null);progressRef.current=null;};
  useEffect(()=>{if(!archived)return;let active=true;fetch(import.meta.env.BASE_URL+'data/jane-street-labs/'+archived.month+'.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No preview');return r.json()}).then(data=>{if(active)setArchiveMaterials(data)}).catch(()=>{if(active)setArchiveMaterials({})});return()=>{active=false};},[archived]);
  const {fresh,newlyDetected} = puzzleStatus(puzzle);
  const root=useRef(null)
  const [assisted,setAssisted]=useState({})
  const practice=assisted[selected.month]||usedHints(owner,selected.month)||usedHints(null,selected.month)
  const mark=()=>setAssisted(prev=>({...prev,[selected.month]:true}))
  const saved=owner?readWork(accountStorage,selected.month):null;
  const profile=archived?profileFor(archived):null;
  const current = fresh && !loadFailed;
  const materials=normalizeMaterial(archived?archiveMaterials:rawMaterials,selected);
  const pdf=materials?.pdf||(!archived?safePdf(puzzle.assets?.pdf):null);
  const logo=materials?.logo?import.meta.env.BASE_URL+materials.logo:officialLogo;
  return <section ref={root} className="panel jane-street-puzzle" aria-labelledby="jane-street-title">
    <div className="jsp-top">
      <div>
        <h3 id="jane-street-title" className="jsp-brand"><img key={logo} src={logo} alt="" width="24" height="24" onLoad={e=>{e.currentTarget.hidden=false;}} onError={e=>{e.currentTarget.hidden=true;}}/> Jane Street Puzzles</h3>
        <p className="muted jsp-intro">Use this desk to try an idea, mark up the puzzle, and save a place to pick up later.</p>
      </div>
      <span className={'jsp-status'+(!archived&&newlyDetected&&current?' jsp-new':'')}>{archived?'Archived puzzle':!current?'Last verified':newlyDetected?'New puzzle detected':'Current puzzle'}</span>
    </div>
    <div className="jsp-feature">
      <div className="jsp-title">
        <span className="jsp-month">{monthLabel(selected.month)} edition</span>
        <h4>{selected.title}</h4>
        <p className="muted jsp-checked">{archived?'Archive checked: ':'Last checked: '}{archived?dateLabel(archive.checkedAt||puzzle.checkedAt):dateLabel(puzzle.checkedAt)}{newlyDetected && current && puzzle.detectedAt?' · Detected '+dateLabel(puzzle.detectedAt):''}</p>
      </div>
      <div className="jsp-links">
        {practice?<strong role="status" className="jsp-practice">Practice only · Do not submit</strong>:<a className="jsp-primary" href={archived?archived.puzzleUrl:CURRENT_PUZZLE} target="_blank" rel="noopener noreferrer">{archived?'Open Original Puzzle':'Open Current Puzzle'}</a>}
        {archived&&<button className="jsp-inline-button" onClick={()=>switchPuzzle(null)}>Return to Current Puzzle</button>}
        <a href={PUZZLE_ARCHIVE} target="_blank" rel="noopener noreferrer">Puzzle Archive</a>
      </div>
    </div>
    {!current && !practice && <p className="muted jsp-notice" role="status">The latest check may be delayed or unavailable. Open Jane Street to confirm the current puzzle.</p>}
    <PuzzleCoach key={'coach:'+selected.month} {...{root,puzzle:selected,owner,materials:materials||((archived?archiveMaterials:rawMaterials||materialsFailed)?{}:null),archived,profile,practice,mark}}/>
    {(materials||(archived?archiveMaterials:rawMaterials||materialsFailed))?<JaneStreetWorkspace key={'materials:'+selected.month+selected.title} materials={materials||{month:selected.month,title:selected.title,pdf,sheets:[],photos:[]}} initialProgress={saved?.title===selected.title?saved.workspace:null} onProgressChange={onProgressChange}/>:<p className="muted" role="status">Loading puzzle lab…</p>}
    <JaneStreetNotebook key={selected.month} puzzle={selected} items={[puzzle,...items]} owner={owner} progressRef={progressRef} profile={profile}/>
    <JaneStreetArchive items={items} puzzle={puzzle} complete={archive.complete===true} onLoad={switchPuzzle}/>
    <details className="jsp-guide"><summary>Practice techniques on a separate example</summary><PuzzleAcademy/></details>
    <p className="muted jsp-foot">Checked with the morning and evening editions. Jane Street publishes the puzzle month, not necessarily an exact posting time.</p>
  </section>;
}
