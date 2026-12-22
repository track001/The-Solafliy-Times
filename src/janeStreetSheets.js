export const officialLogo='https://www.janestreet.com/assets/logo-icon-9e6fdb3acda4d55b6bd69fdbd70de6ee35c1e766594753226b6b144866872951.png';
export const safePdf = url => typeof url==='string' && /^https:\/\/www\.janestreet\.com\/static\/pdfs\/puzzles\/[A-Za-z0-9_-]+\.pdf$/i.test(url) && !/solution/i.test(url) ? url : null;
const safeImage = url => typeof url==='string' && /^https:\/\/www\.janestreet\.com\/(?:puzzles|static\/img\/puzzles)\/[A-Za-z0-9_-]+\.(?:jpg|jpeg|png|webp)$/i.test(url) && !/solution/i.test(url) ? url : null;
const localPath = path => typeof path==='string' && /^jane-street-sheets\/(?:20\d{2}-(?:0[1-9]|1[0-2])\/)?(?:page-\d+\.png|reference-\d+\.(?:jpg|jpeg|png|webp)|logo\.png)$/i.test(path);
export function normalizeMaterial(data,puzzle) {
  if(data?.schema!==1 || data.month!==puzzle.month || data.title!==puzzle.title)return null;
  const normalizeList = input => Array.isArray(input) ? input.slice(0,12).filter(s=>s&&typeof s.id==='string'&&/^(?:page|reference)-\d+$/.test(s.id)&&localPath(s.path)&&s.path!=='jane-street-sheets/logo.png').map(s=>({id:s.id,label:s.id.startsWith('page-')?'Sheet '+s.id.split('-')[1]:'Original Image '+s.id.split('-')[1],path:s.path,source:safeImage(s.source)})) : [];
  return {month:data.month,title:data.title,pdf:safePdf(data.pdf),logo:data.logo==='jane-street-sheets/logo.png'?data.logo:null,sheets:normalizeList(data.sheets),photos:normalizeList(data.photos)};
}
export const defaultLayer = () => ({x:0,y:0,scale:100,rotation:0,opacity:75});
export const clamp = (value,min,max) => Math.max(min,Math.min(max,value));
export function boundedLayer(layer,changes) {
  const result={...layer};
  for(const [key,min,max] of [['x',-100,100],['y',-100,100],['scale',20,200],['rotation',-180,180],['opacity',0,100]]) {
    if(Object.hasOwn(changes,key)&&Number.isFinite(Number(changes[key])))result[key]=clamp(Number(changes[key]),min,max);
  }
  if(['original','rose','blue','green','violet','amber'].includes(changes.tint))result.tint=changes.tint;
  for(const key of ['flipX','flipY'])if(typeof changes[key]==='boolean')result[key]=changes[key];
  return result;
}
export function scaledImage(width,height,maxWidth,maxHeight,stage=1800,scale=100){
  const base=stage*.82/Math.max(maxWidth,maxHeight,1);
  return {width:width*base*scale/100,height:height*base*scale/100};
}
export function materialMode(sheets){return sheets.length>1?'multiple':sheets.length===1?'single':'source';}
