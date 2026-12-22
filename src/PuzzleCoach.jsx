import React,{useState} from 'react'
import {accountStorage} from './accountStorage.js'
import {hintsFor} from './janeStreetHints.js'

export function practiceKey(month){return 'solafliy:puzzle-practice:'+month}
export function usedHints(owner,month){
 const key=practiceKey(month)
 try{return (owner?accountStorage:sessionStorage).getItem(key)==='practice'}catch{return false}
}

export default function PuzzleCoach({root,puzzle,owner,materials,archived,profile,practice,mark}){
 const [pending,P]=useState(false),[error,E]=useState('')
 const hints=hintsFor(puzzle,true,profile)
 function visit(selector){
  const target=root.current.querySelector(selector)
  if(!target)return
  const desk=target.closest('.jsp-materials')
  if(desk)desk.open=true
  if(target.tagName==='DETAILS')target.open=true
  const focus=target.querySelector('summary,h4,button')||target
  if(!focus.matches('summary,button'))focus.tabIndex=-1
  focus.focus({preventScroll:true})
  target.scrollIntoView({block:'start'})
 }
 async function accept(){
  if(pending)return
  P(true);E('')
  try{
   const key=practiceKey(puzzle.month)
   if(owner){if(!await accountStorage.setItem(key,'practice'))throw Error()}
   else sessionStorage.setItem(key,'practice')
   mark()
  }catch{E('Could not save practice mode. No hints were revealed. Try again.')}
  finally{P(false)}
 }
 const photos=!!materials?.photos?.length,sheets=!!materials?.sheets?.length
 return <section className="jsp-coach" aria-label="Getting started">
  <div className="jsp-course">
   <button type="button" onClick={()=>visit(photos?'.jsp-reference':'.jsp-materials')} disabled={!materials}>
    <b>1. Read the puzzle</b><span>{photos?'Open the original image. Zoom in to read any handwritten clues.':'Read the original above. Open the desk here for files or blank paper.'}</span>
   </button>
   <button type="button" disabled={!materials} onClick={()=>visit(sheets?'.jsp-sheet-library':'.jsp-materials')}>
    <b>2. Try a move</b><span>{sheets?'Pick a sheet, then Move / edit sheet. Choose Write / draw to mark it. Undo reverses the last change.':'Import an image or PDF, or choose Layer Sheets to draw on blank paper.'}</span>
   </button>
   <button type="button" onClick={()=>visit('.jsp-notebook')}><b>3. Save your work</b><span>In My Puzzle Notebook, write down what you tried and choose Save Progress. {owner?'Export local imports separately.':'Sign in first to keep your work.'}</span></button>
  </div>
  <details className="jsp-guide jsp-hints">
   <summary>Hints for learning <span>{practice?'Practice only':'Read before revealing'}</span></summary>
   {!practice?<div className="jsp-consent"><strong>Want to submit this puzzle? Keep solving independently.</strong>
    <p>Revealing a hint marks {puzzle.title} as practice only. Do not submit an assisted answer to Jane Street. This choice cannot be undone in the lab.</p>
    <p>{owner?'The practice label stays with this puzzle in your account.':'The label lasts in this tab. The no-submission rule still applies if you sign in or close the tab.'} Other puzzles are unaffected.</p>
    <button type="button" disabled={pending} onClick={accept}>{pending?'Saving…':'I won’t submit this puzzle. Unlock hints'}</button>
    <button type="button" disabled={pending} onClick={e=>{const box=e.currentTarget.closest('details');box.open=false;box.querySelector('summary').focus()}}>Keep solving independently</button>
    {error&&<p role="alert">{error}</p>}</div>:<>
    <p role="status">Practice only. Do not submit this puzzle. {hints.specific?'Try each suggestion before opening the next one.':'These are general strategies for this edition.'}</p>
    {hints.prompts.map(([heading,content],i)=><details className="jsp-hint" key={heading}><summary>Hint {i+1} · {heading}</summary><p>{content}</p></details>)}
   </>}
  </details>
  {!archived&&!practice&&<p className="muted">Submitting? Use Open Current Puzzle to enter your own answer on Jane Street. This lab never submits for you.</p>}
 </section>
}