import PublisherPage from './PublisherPage.jsx';
import {LearningSections} from './LearningSections.jsx';
import {ReadingActions} from './ReadingProgress.jsx';
import StoryConnections,{clean} from './StoryConnections.jsx';
import PlainTerms from './PlainTerms.jsx';
import React from 'react';
import {readingPreview} from './readingPreview.js';
import {readingContext} from './articleContext.js';
import {displayProse} from './editorialTypography.js';
export default function ReadingContext({item,topic,sourceLink=false,inline=false}){
 const r=readingContext(item,topic);
 const description=clean(String(item.description||'').replace(/<[^>]*>/g,' '));
 const original=clean(r.excerpt);
 const expanded=inline && original?.endsWith('…') && description?.startsWith(original.slice(0,-1)) ? description : original;
 return <div className="article-reading-context">
  {!inline&&<ReadingActions item={item}/>}
  {inline?<PublisherPage item={item} fallback={expanded||item.summary}/>:<p className="reading-excerpt"><strong className="reading-label">{r.study?'Mini breakdown (study note)':r.preprint?'Mini breakdown (authors’ excerpt)':'Mini breakdown (source excerpt)'}:</strong> {displayProse(readingPreview(expanded||'The source did not provide enough detail here. Open the original report to read more.'))}</p>}
  <LearningSections><StoryConnections item={item}/><PlainTerms text={[item.title,r.excerpt,r.context].join(' ')}/></LearningSections>
  {!!r.highlights.length&&<details className="compact-disclosure"><summary>Source highlights</summary><ul>{r.highlights.map((v,i)=><li key={i}>{clean(v)}</li>)}</ul></details>}
  {r.preprint&&<small className="muted">Preprint: this work may not have been peer reviewed yet.</small>}
  {sourceLink&&item.url&&<p><a href={item.url} target="_blank" rel="noreferrer">Read original source</a></p>}
 </div>;
}
