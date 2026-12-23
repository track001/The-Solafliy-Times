import React,{useState,useId} from 'react';
import {Search,ChevronRight} from 'lucide-react';
import {findFeatures} from './featureDiscovery.js';
import './featureDiscovery.css';
export default function FeatureFinder({navigate,member=false,toolbelt=false,petAccess=false}){
 const [query,setQuery]=useState('');
 const id=useId();
 const results=findFeatures(query,{member,toolbelt,petAccess});
 const featured=['The Garage','Quantitative Finance','Learning','Toolbelt'];
 const shown=query.trim()?results:[...results.filter(x=>featured.includes(x.route)),...results.filter(x=>!featured.includes(x.route))];
 return <div className="feature-finder">
  <label htmlFor={id}>Find a feature</label>
  <div className="feature-search"><Search size={16} aria-hidden="true"/><input id={id} type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Try Jane Street, car repair, or PDF"/></div>
  <p className="muted feature-count" role="status">{results.length} {results.length===1?'feature':'features'} available{!member?' with your current access':''}.</p>
  <div className="feature-results">{shown.map(x=><button key={x.route} type="button" style={{'--feature-accent':x.color}} onClick={()=>navigate(x.route)}><span><strong>{x.label}</strong><small>{x.description}</small></span><ChevronRight size={16} aria-hidden="true"/></button>)}</div>
  {!shown.length&&<p>No matching features. Try a shorter search or clear it.</p>}
 </div>
}
