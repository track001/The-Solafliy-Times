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
    return {v:1,month,title:typeof x.title==='string'?x.title.slice(0,180):'',note:x.note.slice(0,6000),status:x.status,updatedAt:typeof x.updatedAt==='string'&&Number.isFinite(Date.parse(x.updatedAt))?x.updatedAt:null,workspace:x.workspace&&typeof x.workspace==='object'?x.workspace:null,study:normalizeStudy(x.study)};
  }catch{return null;}
}
export function restoreWorkspace(saved,sheets){
  const ids=sheets.map(s=>s.id);
  const selected=Array.isArray(saved?.selected)?[...new Set(saved.selected.filter(id=>ids.includes(id)))]:ids.slice(0,1);
  const active=selected.includes(saved?.active)?saved.active:selected[0]||'';
  const layers=Object.fromEntries(ids.map(id=>[id,boundedLayer(defaultLayer(),saved?.layers?.[id]&&typeof saved.layers[id]==='object'?saved.layers[id]:{})]));
  return {selected,active,layers,view:saved?.view==='layers'?'layers':'sheets',blend:['source-over','difference','screen','multiply'].includes(saved?.blend)?saved.blend:'source-over',marks:normalizeMarks(saved?.marks),register:saved?.register===true};
}

export function normalizeStudy(data){if(!data||typeof data!=='object')return {};const out={};for(const k of ['observations','assumptions','deductions','next'])if(typeof data[k]==='string')out[k]=data[k].slice(0,1200);if(Array.isArray(data.constraints))out.constraints=data.constraints.slice(0,24).filter(x=>typeof x?.text==='string').map(x=>({text:x.text.slice(0,240),checked:x.checked===true}));if(Array.isArray(data.rows))out.rows=data.rows.slice(0,30).filter(Array.isArray).map(row=>row.slice(0,8).map(c=>typeof c==='string'?c.slice(0,120):''));return out;}
export function normalizeMarks(marks){if(!Array.isArray(marks))return [];const number=(v,lo,hi)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):lo;let pointsLeft=6000;return marks.slice(0,120).flatMap(m=>{if(!m||!/^#[a-f\d]{6}$/i.test(m.color))return [];const base={color:m.color,opacity:number(m.opacity??100,0,100)};if(typeof m.text==='string')return [{...base,text:m.text.slice(0,300),x:number(m.x,0,1800),y:number(m.y,0,1800),size:number(m.size,1,180)}];if(!Array.isArray(m.points)||pointsLeft<=0)return [];const points=m.points.slice(0,Math.min(1000,pointsLeft)).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)).map(([x,y])=>[Math.round(number(x,0,1800)),Math.round(number(y,0,1800))]);pointsLeft-=points.length;return points.length?[{...base,width:number(m.width,1,50),points}]:[];});}
