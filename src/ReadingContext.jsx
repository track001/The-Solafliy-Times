import {LearningSections} from './LearningSections.jsx';
import {ReadingActions} from './ReadingProgress.jsx';
import StoryConnections,{clean} from './StoryConnections.jsx';
import PlainTerms from './PlainTerms.jsx';
import React from 'react';
import {readingPreview} from './readingPreview.js';
import {readingContext} from './articleContext.js';
import {displayProse} from './editorialTypography.js';
export default function ReadingContext({item,topic,sourceLink=false}){
 const r=readingContext(item,topic);
 return <div className="article-reading-context">
  <ReadingActions item={item}/>
  <p className="reading-excerpt"><strong className="reading-label">{r.study?'Mini breakdown (study note)':r.preprint?'Mini breakdown (authors’ excerpt)':'Mini breakdown (source excerpt)'}:</strong> {displayProse(readingPreview(clean(r.excerpt)||'Source details unavailable. Open the original to verify the report.'))}</p>
  <LearningSections><StoryConnections item={item}/><PlainTerms text={[item.title,r.excerpt,r.context].join(' ')}/></LearningSections>
  {!!r.highlights.length&&<details className="compact-disclosure"><summary>Source highlights</summary><ul>{r.highlights.map((v,i)=><li key={i}>{clean(v)}</li>)}</ul></details>}
  {r.preprint&&<small className="muted">Preprint: findings have not necessarily completed peer review.</small>}
  {sourceLink&&item.url&&<p><a href={item.url} target="_blank" rel="noreferrer">Read original source</a></p>}
 </div>;
}
