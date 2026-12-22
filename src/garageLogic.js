export const GARAGE_KEY='solafliy:garage-v1';
export const CATEGORIES=['Maintenance','Engine','Electrical','Brakes','Tires & wheels','Suspension & steering','Transmission & drivetrain','HVAC','Body & interior','Diagnostics','Hybrid & EV','Other'];
export const blankVehicle={year:'',make:'',model:'',trim:'',category:'',issue:''};
export const vehicleName=v=>[v.year,v.make,v.model,v.trim].filter(Boolean).join(' ');
export const queryFor=v=>[vehicleName(v),v.category,v.issue].filter(Boolean).join(' ').trim();
const enc=encodeURIComponent;
const google=(q)=>'https://www.google.com/search?q='+enc(q);
export function researchLinks(v){
 const name=vehicleName(v),q=queryFor(v);
 if(!q)return [];
 return [
 ['Repair manuals & specifications',google(q+' factory service manual specifications'),'Manufacturer or reference; verify exact configuration'],
 ['Manufacturer service bulletins',google(name+' '+(v.issue||v.category||'')+' manufacturer technical service bulletin'),'Manufacturer documents; confirm applicability'],
 ['Diagrams & component locations',google(q+' OEM repair diagram component location'),'Confirm source and model before use'],
 ['YouTube repair videos','https://www.youtube.com/results?search_query='+enc(q+' repair diagnosis'),'Community instruction; cross-check with manual'],
 ['Reddit owner discussions','https://www.reddit.com/search/?q='+enc(q),'Anecdotal reports, not verified diagnoses'],
 ['RepairPal estimates','https://repairpal.com/estimator','Estimate by vehicle and location'],
 ['Kelley Blue Book',google('site:kbb.com '+name+' value'),'Market guide, external search'],
 ['Edmunds',google('site:edmunds.com '+name+' specs reviews'),'Vehicle research, external search'],
 ['NHTSA recalls','https://www.nhtsa.gov/recalls','Official safety recalls and VIN lookup'],
 ['EPA fuel economy',google('site:fueleconomy.gov '+name+' mpg'),'Official fuel economy database']
 ];
}
export const completeVehicle=v=>/^\d{4}$/.test(v.year||'')&&Number(v.year)>=1900&&Number(v.year)<=2100&&!!v.make?.trim()&&!!v.model?.trim();
export function vehicleEndpoints(v){
 if(!completeVehicle(v))return null;
 const p=new URLSearchParams({make:v.make.trim(),model:v.model.trim(),modelYear:v.year});
 return {recalls:'https://api.nhtsa.gov/recalls/recallsByVehicle?'+p,complaints:'https://api.nhtsa.gov/complaints/complaintsByVehicle?'+p,epa:'https://www.fueleconomy.gov/ws/rest/vehicle/menu/options?'+new URLSearchParams({year:v.year,make:v.make.trim(),model:v.model.trim()})};
}
export const vinEndpoint=vin=>/^[A-HJ-NPR-Z0-9]{17}$/i.test(vin.trim())?'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+enc(vin.trim().toUpperCase())+'?format=json':null;
export const epaEndpoint=id=>/^\d+$/.test(String(id))?'https://www.fueleconomy.gov/ws/rest/vehicle/'+id:null;
export async function fetchPublic(url,signal){
 if(!url)throw Error('Missing lookup');
 const r=await fetch(url,{headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal:signal?AbortSignal.any([signal,AbortSignal.timeout(12000)]):AbortSignal.timeout(12000)});
 if(!r.ok)throw Error('Source returned '+r.status);
 return r.json();
}
export const asList=x=>Array.isArray(x)?x:x?[x]:[];
export function parseGarage(raw){try{const p=JSON.parse(raw);return {jobs:Array.isArray(p?.jobs)?p.jobs.filter(x=>x&&typeof x.id==='string'):[],wishlist:Array.isArray(p?.wishlist)?p.wishlist.filter(x=>x&&typeof x.id==='string'):[]}}catch{return {jobs:[],wishlist:[]}}}
export const dividerVoltage=(s,a,b)=>s*b/(a+b);
export const money=n=>Number(n||0);
export function totals(jobs){return jobs.reduce((t,j)=>({cost:t.cost+money(j.partsCost)+money(j.otherCost),earned:t.earned+money(j.earned)}),{cost:0,earned:0})}
