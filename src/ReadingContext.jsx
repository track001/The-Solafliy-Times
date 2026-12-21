import PlainTerms from './PlainTerms.jsx';
import React from 'react';
import {readingContext} from './articleContext.js';
import {displayProse} from './editorialTypography.js';
export default function ReadingContext({item,topic,sourceLink=false}){
 const r=readingContext(item,topic);
 return <div className="article-reading-context" style={{fontSize:'0.92rem',lineHeight:1.55}}>
  <p style={{margin:'8px 0'}}><strong className="reading-label">{r.study?'Mini breakdown (study note)':r.preprint?'Mini breakdown (authors’ excerpt)':'Mini breakdown (source excerpt)'}:</strong> {displayProse(r.excerpt||'Source details unavailable. Open the original to verify the report.')}</p>
  <p className="article-why"><strong>Why it matters (editorial context):</strong> {displayProse(r.context)}</p>
  <p className="article-question"><strong>Think it through:</strong> {displayProse(r.question)}</p><PlainTerms text={[item.title,r.excerpt,r.context].join(' ')}/>
  {!!r.highlights.length&&<details className="compact-disclosure"><summary>Source highlights</summary><ul>{r.highlights.map((v,i)=><li key={i}>{displayProse(v)}</li>)}</ul></details>}
  {r.preprint&&<small className="muted">Preprint: findings have not necessarily completed peer review.</small>}
  {sourceLink&&item.url&&<p><a href={item.url} target="_blank" rel="noreferrer">Read original source</a></p>}
 </div>;
}
