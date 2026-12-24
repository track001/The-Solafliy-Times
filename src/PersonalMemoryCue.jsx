import GoogleMark from './GoogleMark.jsx';
import React,{useState} from 'react';
import './personalMemoryCue.css';

// Personal cues are text, not executable markup. Parents own account-scoped writes.
export default function PersonalMemoryCue({label,defaultCue,customCue='',signedIn,busy=false,onSignIn,onSave}){
 const [editing,setEditing]=useState(false),[draft,setDraft]=useState(customCue||defaultCue);
 async function save(value){
  const ok=await onSave(value);
  if(ok){setDraft(value||defaultCue);setEditing(false)}
 }
 return <div className="personal-memory-cue">
  {customCue&&<span className="muted personal-cue-label">Your mnemonic</span>}
  {!editing?<div className="personal-cue-actions"><button type="button" disabled={busy} onClick={()=>{if(!signedIn){onSignIn();return}setDraft(customCue||defaultCue);setEditing(true)}}>{!signedIn&&<GoogleMark/>}Edit mnemonic</button>{customCue&&<button type="button" disabled={busy} onClick={()=>save('')}>Use default</button>}</div>:<>
   <label className="personal-cue-input">Mnemonic for {label}<textarea aria-label={'Mnemonic for '+label} rows={3} maxLength={300} value={draft} disabled={busy} onChange={e=>setDraft(e.target.value)}/></label>
   <small className="muted">{draft.length}/300 · Private to your signed-in account.</small>
   <div className="personal-cue-actions"><button type="button" disabled={busy||!draft.trim()||draft.trim()===(customCue||defaultCue)} onClick={()=>save(draft.trim())}>Save mnemonic</button><button type="button" disabled={busy} onClick={()=>setEditing(false)}>Cancel</button></div>
  </>}
 </div>;
}
