import {boundedLayer,defaultLayer} from './janeStreetSheets.js';
export const monthOK=month=>typeof month==='string'&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(month);
export const workKey=month=>'solafliy:puzzle-work:'+month;
export const statuses=['Not Started','In Progress','Completed'];
export const officialLink=(value,kind)=>{
  if(typeof value!=='string'||!/^https:\/\/www\.janestreet\.com\/puzzles\/[A-Za-z0-9_/-]+\/?$/.test(value))return null;
  if(kind==='puzzle'&&/solution/i.test(value))return null;
  return value;
};
export function archiveItems(data){
  if(data?.schema!==1||!Array.isArray(data.items))return [];
  return data.items.slice(0,600).filter(x=>monthOK(x?.month)&&typeof x.title==='string'&&x.title.length>0&&x.title.length<=180&&officialLink(x.puzzleUrl,'puzzle'))
    .map(x=>({month:x.month,title:x.title,puzzleUrl:officialLink(x.puzzleUrl,'puzzle'),solutionUrl:officialLink(x.solutionUrl,'solution')}))
    .sort((a,b)=>b.month.localeCompare(a.month));
}
export function readWork(storage,month){
  if(!monthOK(month))return null;
  try{
    const x=JSON.parse(storage.getItem(workKey(month))||'null');
    if(x?.v!==1||x.month!==month||typeof x.note!=='string'||!statuses.includes(x.status))return null;
    return {v:1,month,title:typeof x.title==='string'?x.title.slice(0,180):'',note:x.note.slice(0,6000),status:x.status,updatedAt:typeof x.updatedAt==='string'&&Number.isFinite(Date.parse(x.updatedAt))?x.updatedAt:null,workspace:x.workspace&&typeof x.workspace==='object'?x.workspace:null};
  }catch{return null;}
}
export function restoreWorkspace(saved,sheets){
  const ids=sheets.map(s=>s.id);
  const selected=Array.isArray(saved?.selected)?[...new Set(saved.selected.filter(id=>ids.includes(id)))]:ids;
  const active=selected.includes(saved?.active)?saved.active:selected[0]||'';
  const layers=Object.fromEntries(ids.map(id=>[id,boundedLayer(defaultLayer(),saved?.layers?.[id]&&typeof saved.layers[id]==='object'?saved.layers[id]:{})]));
  return {selected,active,layers,view:ids.length>0&&saved?.view!=='sheets'?'layers':'sheets',blend:['source-over','difference','screen','multiply'].includes(saved?.blend)?saved.blend:'multiply'};
}
