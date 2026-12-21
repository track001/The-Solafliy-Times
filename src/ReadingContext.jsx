import React from 'react';
import {readingContext} from './articleContext.js';
import {displayProse} from './editorialTypography.js';
export default function ReadingContext({item,topic,sourceLink=false}){
 const r=readingContext(item,topic);
 return <div className="article-reading-context" style={{fontSize:'0.92rem',lineHeight:1.55}}>
  <p style={{margin:'8px 0'}}><strong>{r.study?'Mini breakdown (study note)':r.preprint?'Mini breakdown (authors’ excerpt)':'Mini breakdown (source excerpt)'}:</strong> {displayProse(r.excerpt||'Source details unavailable. Open the original to verify the report.')}</p>
  {!r.study&&<p style={{margin:'8px 0'}}><strong>Why it matters (editorial context):</strong> {displayProse(r.context)}</p>}
  {r.study&&r.question&&<p style={{margin:'8px 0'}}><strong>Why it matters:</strong> Apply this concept by considering: {displayProse(r.question)}</p>}
  {!r.study&&r.question&&<p style={{margin:'8px 0'}}><strong>What to look for:</strong> {displayProse(r.question)}</p>}
  {!!r.highlights.length&&<details className="compact-disclosure"><summary>Source highlights</summary><ul>{r.highlights.map((v,i)=><li key={i}>{displayProse(v)}</li>)}</ul></details>}
  {r.preprint&&<small className="muted">Preprint: findings have not necessarily completed peer review.</small>}
  {sourceLink&&item.url&&<p><a href={item.url} target="_blank" rel="noreferrer">Read original source</a></p>}
 </div>;
}
