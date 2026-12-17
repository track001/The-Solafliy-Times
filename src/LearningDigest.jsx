import React from 'react';
import {displayTitle,displayProse} from './editorialTypography.js';
import './learningDigest.css';

const tones={
  'Digital Signal Processing':'#9bcfda',
  'Electrical Engineering':'#e9c886',
  'Quantitative Finance':'#a8cfae',
  'AI & Emerging Technology':'#c7b3e9',
  'Speedcubing':'#dcbf9a',
  'Chess':'#c7c9da'
};
export const isLearningTopic=topic=>Object.keys(tones).slice(0,4).includes(topic);
const cleanBrief=s=>s&&!/^(Read the original|Open the original|Abstract-based highlights)/i.test(s)?displayProse(s):'';
function readingDate(a){
  const d=new Date(a.published||a.date||'');
  return Number.isNaN(d.getTime())?'':d.toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
}
export default function LearningDigest({topic,articles=[],saved={},toggle,savedIdFor=(id)=>id,limit=6}){
  const rows=articles.filter(a=>a?.url&&a.title).slice(0,limit);
  const study=rows.filter(a=>a.learningBrief?.kind==='study').length;
  return <section className="reading-digest" style={{'--reading-accent':tones[topic]||'#e9c886'}} aria-label={topic+' reading digest'}>
    <div className="reading-digest-heading"><h3>Reading digest</h3><small>{rows.length?rows.length+' reads'+(study?' · '+study+' study picks':''):'No matching reads'}</small></div>
    {rows.length===0?<p className="muted">No matching reading briefs. Try another topic or clear the filters.</p>:<div className="reading-digest-grid">
      {rows.map(a=>{
        const brief=a.learningBrief||{};
        const item={...a,kind:'article',category:a.category||topic};
        const id='article:'+a.url;
        const starred=!!saved[savedIdFor(id,item)];
        const title=a.title.endsWith(' - '+a.source)?a.title.slice(0,-a.source.length-3):a.title;
        const context=cleanBrief(brief.takeaway||a.summary);
        const kind=brief.kind==='study'?'Study pick':brief.kind==='preprint'?'Research preprint':'Article';
        return <article className="reading-brief" key={a.url}>
          <div className="reading-meta"><span className="reading-kind">{kind}</span>{brief.concept&&<span>{brief.concept}</span>}</div>
          <button type="button" className="reading-star" aria-label={starred?'Unstar article':'Star article'} aria-pressed={starred} title={starred?'Remove from My Desk':'Save to My Desk'} onClick={()=>toggle(id,item)}>{starred?'★':'☆'}</button>
          <h4><a href={a.url} target="_blank" rel="noreferrer">{displayTitle(title)}</a></h4>
          <small className="reading-source">{[a.source,brief.kind==='study'?'':readingDate(a)].filter(Boolean).join(' · ')}</small>
          {brief.evidence?<p className="reading-takeaway"><span className="reading-evidence-label">{brief.kind==='preprint'?'Authors report:':'Source insight:'}</span> “{brief.evidence}”</p>:context&&<p className="reading-takeaway">{context}</p>}
          <details className="reading-details">
            <summary>{brief.kind==='study'?'Try the idea':brief.evidence?'Why it matters & quick question':'Read details'}</summary>
            {brief.evidence&&context&&<div className="reading-extra"><strong>Learning context</strong><p>{context}</p>{brief.kind==='preprint'&&<small>Author-reported findings; not peer-reviewed.</small>}</div>}
            {brief.question&&<div className="reading-extra"><strong>Think it through</strong><p>{brief.question}</p></div>}
            {!brief.evidence&&!brief.question&&a.bullets?.length>0&&<ul>{a.bullets.slice(0,3).map((b,i)=><li key={i}>{displayProse(b)}</li>)}</ul>}
            <a className="reading-open" href={a.url} target="_blank" rel="noreferrer">{brief.kind==='study'?'Open learning resource':'Read original source'} ↗</a>
          </details>
        </article>
      })}
    </div>}
  </section>;
}
