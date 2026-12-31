export const GARAGE_KEY='solafliy:garage-v1';
export const CATEGORIES=['Maintenance','Engine','Electrical','Brakes','Tires & wheels','Suspension & steering','Transmission & drivetrain','HVAC','Body & interior','Diagnostics','Hybrid & EV','Other'];
export const blankVehicle={year:'',make:'',model:'',trim:'',category:'',issue:''};
export const vehicleName=v=>[v.year,v.make,v.model,v.trim].filter(Boolean).join(' ');
export const queryFor=v=>[vehicleName(v),v.category,v.issue].filter(Boolean).join(' ').trim();
const enc=encodeURIComponent;
// Reviewed direct destinations, not links to search engines. Unknown vehicles
// receive clearly labelled official portals and live NHTSA/EPA data.
const reviewedModels={
 'toyota|4runner|2008':[
 ['2008 4Runner owner and maintenance manuals','https://www.toyota.com/owners/warranty-owners-manuals/vehicle/4runner/2008','Factory owner manuals and scheduled maintenance, free'],
 ['Kelley Blue Book: 2008 4Runner','https://www.kbb.com/toyota/4runner/2008/','Model-specific market value and reviews'],
 ['Edmunds: 2008 4Runner specifications','https://www.edmunds.com/toyota/4runner/2008/features-specs/','Model specifications; select the exact trim']
 ],
 'tesla|model y|2021':[
 ['Kelley Blue Book: 2021 Model Y','https://www.kbb.com/tesla/model-y/2021/','Model-specific market value and reviews'],
 ['Edmunds: 2021 Model Y specifications','https://www.edmunds.com/tesla/model-y/2021/features-specs/','Model specifications; select the exact trim']
 ]
};
const codePages={
 P0302:['Cylinder 2 misfire (P0302)','https://repairpal.com/obd-ii-code-p0302','Code meaning and potential causes, not a diagnosis']
};
export const manufacturerService=v=>{
 const make=String(v.make||'').trim().toLowerCase();
 const portals={toyota:'https://techinfo.toyota.com/',honda:'https://techinfo.honda.com/',ford:'https://www.motorcraftservice.com/',chevrolet:'https://www.acdelcotds.com/subscriptions',gmc:'https://www.acdelcotds.com/subscriptions',bmw:'https://bmwtechinfo.bmwgroup.com/',hyundai:'https://hyundaitechinfo.com/',jeep:'https://www.techauthority.com/',ram:'https://www.techauthority.com/',tesla:'https://service.tesla.com/'};
 return portals[make]||'https://oem1stop.com/';
};
export function researchLinks(v){
 if(!queryFor(v))return [];
 const make=catalogKey(v.make),model=catalogKey(v.model),year=Number(v.year),tesla=make==='tesla',toyota=make==='toyota',modelY=tesla&&model==='model y',modelY2020=modelY&&year>=2020&&year<=2024;
 const exact=reviewedModels[[make,model,v.year].join('|')]||[];
 const code=String(v.issue||'').toUpperCase().match(/\b[PCBU][0-9A-F]{4}\b/g)||[];
 const links=[[v.make+' factory service portal',manufacturerService(v),'Select exact model and powertrain; factory procedures may require a subscription'],...code.filter(c=>!tesla&&codePages[c]).map(c=>codePages[c]),...exact,
 ...(toyota?[['Toyota Technical Information System','https://techinfo.toyota.com/','Factory repair manuals, wiring diagrams, and service bulletins; subscription may apply']]:[]),
 ...(toyota&&model==='4runner'&&year>=2003&&year<=2009?[['4th-generation 4Runner common problems','https://www.youtube.com/watch?v=84I2Cq3ziR4','Toyota master diagnostic technician overview, 2003–2009'],...(/brake/i.test(queryFor(v))?[['4Runner front brake demonstration','https://www.youtube.com/watch?v=6i1yoRsGF5g','TRQ 2003–2009 demonstration; verify factory instructions and specifications']]:[])]:[]),
 ...(tesla?[['Tesla service information','https://service.tesla.com/','Official manufacturer service manuals and repair information'],['Tesla owner manuals','https://www.tesla.com/ownersmanual/','Official manuals by model and generation']]:[]),
 ...(modelY2020?[['Tesla Model Y 2020–2024 service manual','https://service.tesla.com/docs/ModelY/ServiceManual/en-us/index.html','Factory service information for qualified technicians'],['Tesla Model Y 2020–2024 owner manual','https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/','Official owner instructions and vehicle care']]:[]),
 ['PPLD Auto Repair Source','https://research.ppld.org/automotiveresources/home','Free with eligible library access; repair procedures, specifications, and wiring diagrams'],
 ['ALLDATA at PPLD','https://research.ppld.org/automotiveresources/alldata','Factory manuals, diagrams, and service information at participating branches'],
 ['OEM1Stop manufacturer service portals','https://oem1stop.com/','Choose the manufacturer; some factory service information requires payment'],
 ['NHTSA recalls and manufacturer communications','https://www.nhtsa.gov/recalls','Official vehicle lookup and safety information'],
 ['RepairPal estimates','https://repairpal.com/estimator','Estimate by vehicle and location'],
 ...(!exact.some(([n])=>n.includes('Kelley'))?[['Kelley Blue Book vehicle values','https://www.kbb.com/','Choose the year, make, and model on the valuation site']]:[]),
 ...(!exact.some(([n])=>n.includes('Edmunds'))?[['Edmunds vehicle research','https://www.edmunds.com/car-reviews/','Review and specification directory']]:[]),
 ['EPA fuel economy','https://www.fueleconomy.gov/feg/findacar.shtml','Official EPA vehicle comparison and configuration database']];
 return [...new Map(links.map(x=>[x[1],x])).values()];
}
export const completeVehicle=v=>/^\d{4}$/.test(v.year||'')&&Number(v.year)>=1900&&Number(v.year)<=2100&&!!v.make?.trim()&&!!v.model?.trim();
export function vehicleEndpoints(v){
 if(!completeVehicle(v))return null;
 const p=new URLSearchParams({make:v.make.trim(),model:v.model.trim(),modelYear:v.year}).toString().replace(/\+/g,'%20');
 return {recalls:'https://api.nhtsa.gov/recalls/recallsByVehicle?'+p,complaints:'https://api.nhtsa.gov/complaints/complaintsByVehicle?'+p,epa:'https://www.fueleconomy.gov/ws/rest/vehicle/menu/options?'+new URLSearchParams({year:v.year,make:v.make.trim(),model:v.model.trim()})};
}
export const vinEndpoint=vin=>/^[A-HJ-NPR-Z0-9]{17}$/i.test(vin.trim())?'https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/'+enc(vin.trim().toUpperCase())+'?format=json':null;
export const epaEndpoint=id=>/^\d+$/.test(String(id))?'https://www.fueleconomy.gov/ws/rest/vehicle/'+id:null;
export async function fetchPublic(url,signal){
 if(!url)throw Error('Missing lookup');
 const controller=new AbortController(),abort=()=>controller.abort();
 if(signal?.aborted)abort();else signal?.addEventListener('abort',abort,{once:true});
 const timer=setTimeout(abort,12000);
 try{const r=await fetch(url,{headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});if(!r.ok)throw Error('Source returned '+r.status);return await r.json()}finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
export const asList=x=>Array.isArray(x)?x:x?[x]:[];
export function parseGarage(raw){try{const p=JSON.parse(raw);return {jobs:Array.isArray(p?.jobs)?p.jobs.filter(x=>x&&typeof x.id==='string'):[],wishlist:Array.isArray(p?.wishlist)?p.wishlist.filter(x=>x&&typeof x.id==='string'):[]}}catch{return {jobs:[],wishlist:[]}}}
export const dividerVoltage=(s,a,b)=>s*b/(a+b);
export const money=n=>Number(n||0);
export function totals(jobs){return jobs.reduce((t,j)=>({cost:t.cost+money(j.partsCost)+money(j.otherCost),earned:t.earned+money(j.earned)}),{cost:0,earned:0})}

// Manufacturer-reported NHTSA vPIC catalog. The small starter list keeps the
// input useful before the network responds; it is not a comprehensive database.
const VPIC='https://vpic.nhtsa.dot.gov/api/vehicles/';
export const STARTER_MAKES=[['Tesla',441],['Toyota',448],['Honda',474],['Ford',460],['Chevrolet',467],['BMW',452],['Porsche',584],['Nissan',478],['Subaru',523],['Mazda',473],['Hyundai',498],['Kia',499],['Volkswagen',482],['Audi',582],['Mercedes-Benz',449],['GMC',472],['Dodge',476],['Lexus',515],['Volvo',485],['Acura',475],['Jeep',0],['Ram',0],['Rivian',0]].map(([name,id])=>({name,id}));
export const STARTER_MODELS={tesla:['Model 3','Model Y','Model S','Model X','Cybertruck','Roadster','Semi','Cybercab'],toyota:['4Runner','Camry','Corolla','Highlander','RAV4','Tacoma','Tundra','Prius','Land Cruiser','Sequoia','Sienna','Avalon','Yaris','Supra','86'],porsche:['911','718 Boxster','718 Cayman','Cayenne','Macan','Panamera','Taycan'],honda:['Civic','Accord','CR-V','HR-V','Pilot','Odyssey','Ridgeline'],ford:['F-150','Escape','Explorer','Mustang','Bronco','Ranger','Fusion','Edge'],chevrolet:['Silverado','Tahoe','Suburban','Equinox','Malibu','Corvette','Traverse','Colorado'],subaru:['Outback','Forester','Crosstrek','Impreza','WRX','Legacy','Ascent'],nissan:['Altima','Sentra','Rogue','Pathfinder','Frontier','Titan','Versa','Leaf','Z'],bmw:['3 Series','5 Series','X3','X5','X1','i4','iX']};
export const catalogKey=s=>String(s||'').trim().toLowerCase();
export const yearOptions=()=>Array.from({length:new Date().getFullYear()-1995+1},(_,i)=>String(new Date().getFullYear()-i));
export function suggestionMatches(values,input,limit=8){
 const q=catalogKey(input);const unique=[...new Map(values.filter(Boolean).map(v=>[catalogKey(v),v])).values()];
 return [...unique.filter(v=>catalogKey(v).startsWith(q)),...unique.filter(v=>!catalogKey(v).startsWith(q)&&catalogKey(v).includes(q))].slice(0,limit);
}
export function parseMakeCatalog(data){return asList(data?.Results).filter(r=>typeof r?.MakeName==='string'&&Number.isInteger(Number(r.MakeId))&&Number(r.MakeId)>0).map(r=>({name:r.MakeName,id:Number(r.MakeId)}))}
export function mergeMakeCatalog(...groups){const map=new Map();for(const group of groups)for(const make of group){const k=catalogKey(make.name);if(!map.has(k))map.set(k,make);else if(!map.get(k).id&&make.id)map.set(k,{...map.get(k),id:make.id});}return [...map.values()]}
export function modelCatalogURL(make,year=''){
 if(!make?.name)return null;
 const yr=/^\d{4}$/.test(year)&&Number(year)>=1995&&Number(year)<=new Date().getFullYear()+2;
 const id=Number(make.id);const validId=Number.isInteger(id)&&id>0;
 const path=validId?(yr?'GetModelsForMakeIdYear/makeId/'+id+'/modelyear/'+year:'GetModelsForMakeId/'+id):(yr?'GetModelsForMakeYear/make/'+enc(make.name)+'/modelyear/'+year:'GetModelsForMake/'+enc(make.name));
 return VPIC+path+'?format=json';
}
export function parseModelCatalog(data,make){
 const rows=asList(data?.Results);
 return [...new Set(rows.filter(r=>typeof r?.Model_Name==='string'&&(make.id?Number(r.Make_ID)===Number(make.id):catalogKey(r.Make_Name)===catalogKey(make.name))).map(r=>r.Model_Name))];
}
let makeCache=null;let makesRequest=null;const modelCache=new Map();
export function loadMakeCatalog(){
 if(makeCache)return Promise.resolve(makeCache);
 if(makesRequest)return makesRequest;
 makesRequest=Promise.allSettled(['car','truck','multipurpose passenger vehicle'].map(type=>fetchPublic(VPIC+'GetMakesForVehicleType/'+enc(type)+'?format=json').then(parseMakeCatalog))).then(res=>{
 const groups=res.filter(r=>r.status==='fulfilled').map(r=>r.value);
 if(groups.some(g=>g.length))makeCache=mergeMakeCatalog(STARTER_MAKES,...groups);
 return makeCache||STARTER_MAKES;
 }).finally(()=>{makesRequest=null});
 return makesRequest;
}
export async function loadModelCatalog(make,year){
 const url=modelCatalogURL(make,year);if(!url)return {models:[],yearSpecific:false,source:'unavailable'};
 if(modelCache.has(url))return modelCache.get(url);
 const request=(async()=>{
 const broad=modelCatalogURL(make);
 for(const endpoint of [...new Set([url,broad])]){
 try{const models=parseModelCatalog(await fetchPublic(endpoint),make);if(models.length)return {models,yearSpecific:endpoint!==broad,source:'NHTSA'}}catch{}
 }
 return {models:STARTER_MODELS[catalogKey(make.name)]||[],yearSpecific:false,source:'fallback'};
 })();
 modelCache.set(url,request);
 const result=await request;if(result.source==='fallback')modelCache.delete(url);
 return result;
}

export function epaSpecRows(spec){const electric=String(spec.atvType||spec.atvtype||'').toUpperCase()==='EV'||String(spec.fuelType1||spec.fuelType||'').toLowerCase()==='electricity';const unit=electric?'MPGe':'MPG';return [['City '+unit,spec.city08],['Highway '+unit,spec.highway08],['Combined '+unit,spec.comb08],['Fuel',spec.fuelType],...(electric?[['EPA estimated range (mi)',Number(spec.range)>0?spec.range:null],['Electricity use (kWh/100 mi)',Number(spec.combE)>0?spec.combE:null],['Electric motor',spec.evMotor]]:[['Engine displacement (L)',spec.displ],['Cylinders',spec.cylinders]]),['Drive',spec.drive],['Transmission',spec.trany]].filter(([,x])=>x!==undefined&&x!==null&&x!=='')}

export const GARAGE_VEHICLES_KEY='solafliy:garage-vehicles-v1';
export function parseVehicleList(input){
 try{const a=typeof input==='string'?JSON.parse(input):input;if(!Array.isArray(a))return [];
 return a.filter(x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=100).map(x=>({...Object.fromEntries(['id','title','year','make','model','trim'].map(k=>[k,typeof x[k]==='string'?x[k].slice(0,160):''])),...Object.fromEntries(['owner','relation','notes','color','body','powertrain','transmission','drivetrain'].filter(k=>typeof x[k]==='string').map(k=>[k,x[k].slice(0,k==='notes'?4000:160)]))}));
 }catch{return []}
}
export function mergeVehicles(seeds,saved){const map=new Map();for(const x of [...parseVehicleList(seeds),...parseVehicleList(saved)])map.set(x.id,{...map.get(x.id),...x});return [...map.values()]}

export const BODY_TYPES=['Compact car','Sedan','Hatchback','Coupe / sports car','Wagon','Compact SUV','SUV','Pickup truck','Cybertruck','Van','Other'];
export const POWER_TYPES=['Gasoline','Diesel','Hybrid','Plug-in hybrid','Battery electric','Other'];
export const TRANSMISSIONS=['Automatic','Manual / stick shift','CVT','Single-speed electric','Dual-clutch','Other'];
export const DRIVE_TYPES=['FWD','RWD','AWD','4WD','Other'];
// Only infer known models/configurations; leave unknown specifications unset.
export function vehicleProfile(v){
 const make=catalogKey(v.make),model=catalogKey(v.model),trim=catalogKey(v.trim);
 const tesla=make==='tesla',cyber=tesla&&model==='cybertruck',y=tesla&&model==='model y',four=make==='toyota'&&model==='4runner',rs=make==='porsche'&&model.includes('911');
 const derived={body:cyber?'Cybertruck':y?'Compact SUV':four?'SUV':rs?'Coupe / sports car':'',powertrain:tesla?'Battery electric':four&&Number(v.year)<=2024?'Gasoline':'',transmission:tesla?'Single-speed electric':four&&Number(v.year)>=2003&&Number(v.year)<=2009?'Automatic':'',drivetrain:/4wd/.test(trim)?'4WD':/awd|dual motor/.test(trim)?'AWD':''};
 const profile={...derived,...Object.fromEntries(Object.keys(derived).filter(k=>v[k]!==undefined).map(k=>[k,v[k]]))};
 // Correct legacy generic SUV classifications for Model Y without rewriting saved records.
 if(y&&(!profile.body||profile.body==='SUV'))profile.body='Compact SUV';
 return profile;
}


export const vehicleCacheKey=v=>[v.year,v.make,v.model].map(x=>String(x||'').trim().toLowerCase().replace(/\s+/g,' ')).join('|');
export async function readGarageCache(signal){
 try{const r=await fetchPublic(new URL('data/garage-source-cache.json',document.baseURI).href,signal);return r?.version===1?r:null}catch{return null}
}

export async function readBulkVehicle(v,kind,signal){
 if(!completeVehicle(v)||!['epa','recalls','complaints'].includes(kind))return null;
 try{
  const data=await fetchPublic(new URL('data/garage-bulk/'+kind+'/'+v.year+'.json',document.baseURI).href,signal);
  const key=vehicleCacheKey(v),aliasMap={'ford|mustang mach-e':'ford|mustang mach e','gmc|sierra 2500 hd':'gmc|sierra 2500','gmc|sierra 3500 hd':'gmc|sierra 3500'};
  const epaAliases={'ford|f-150':'ford|f150','chevrolet|silverado 1500':'chevrolet|silverado'};
  const alias=(kind==='epa'?epaAliases:aliasMap)[key.split('|').slice(1).join('|')];
  const exact=data?.[key]||(alias&&data?.[v.year+'|'+alias]);
  if(exact)return exact;
 }catch{}
 if(kind==='recalls'&&!signal?.aborted){try{const snapshot=await fetchPublic(new URL('data/garage-recall-reviewed.json',document.baseURI).href,signal);return snapshot?.[vehicleCacheKey(v)]||null}catch{}}
 if(kind==='epa'&&!signal?.aborted){try{const snapshot=await fetchPublic(new URL('data/garage-epa-snapshot.json',document.baseURI).href,signal);return snapshot?.vehicles?.[vehicleCacheKey(v)]||null}catch{}}
 return null;
}

