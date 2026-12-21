// Public station order: CTA Blue Line route diagram, checked 2026-12-21.
// The memory pictures are original study cues, not descriptions of stations.
const blueLineStops=[
 ['ohare',"O’Hare",'A giant rabbit pilots an airplane.','airport',["ohare","ord","o hare"]],
 ['rosemont','Rosemont','A mountain covered with enormous roses.'],
 ['cumberland','Cumberland','Cucumbers wearing a sash of land like a belt.'],
 ['harlem-north','Harlem','A jazz trumpet plays beneath a model airplane.','O’Hare branch'],
 ['jefferson-park','Jefferson Park','A president sits on a park bench writing a declaration.'],
 ['montrose','Montrose','A mountaineer named Monty paints his snowy tent rose-pink.'],
 ['irving-park','Irving Park','A wizard named Irving reads on a park bench.'],
 ['addison','Addison','A calculator adds a glowing sun to a number.'],
 ['belmont','Belmont','A bell rings on a mountain summit.'],
 ['logan-square','Logan Square','A lumberjack balances a log inside a perfect square.'],
 ['california','California','A surfboard rides a wave of oranges under the sun.'],
 ['western-north','Western','A cowboy lassos an airplane.','O’Hare branch'],
 ['damen','Damen','A knight greets a grand lady in shining armor.'],
 ['division','Division','A giant division sign slices a pizza into equal pieces.'],
 ['chicago','Chicago','A miniature Chicago skyline stands on a deep-dish pizza.'],
 ['grand','Grand','A grand piano rolls onto an enormous stage.'],
 ['clark-lake','Clark/Lake','A caped reporter dives into a lake.','',["clark lake","clark and lake"]],
 ['washington','Washington','A president washes a giant ton of laundry.'],
 ['monroe','Monroe','A movie star rows a little boat across the screen.'],
 ['jackson','Jackson','A performer moonwalks across a huge jack.'],
 ['lasalle','LaSalle','A French explorer sails through a grand hall.','',["la salle"]],
 ['clinton','Clinton','A tiny clinking bell rings inside a tin can.'],
 ['uic-halsted','UIC-Halsted','University students carry a halved loaf across campus.','',["uic","halsted","uic halsted"]],
 ['racine','Racine','Race cars speed around a neon sign.'],
 ['illinois-medical','Illinois Medical District','A doctor checks the heartbeat of a giant Illinois-shaped map.','',["imd","illinois medical","medical district"]],
 ['western-west','Western','A cowboy lassos an oak tree.','Forest Park branch'],
 ['kedzie-homan','Kedzie-Homan','A kid in pajamas waves from a little home.','',["kedzie homan"]],
 ['pulaski','Pulaski','A skier pulls an impossibly long rope uphill.'],
 ['cicero','Cicero','An ancient Roman orator gives a speech to a crowd of cyclists.'],
 ['austin','Austin','A musician in cowboy boots strums a giant guitar.'],
 ['oak-park','Oak Park','A giant oak tree grows right through a park bench.'],
 ['harlem-west','Harlem','A jazz trumpet plays beneath a huge oak tree.','Forest Park branch'],
 ['forest-park','Forest Park','A whole forest sprouts around a park bench.'],
];
export const ROUTES=[{
 id:'chicago-blue',name:'Chicago Blue Line',city:'Chicago',airport:'O’Hare (ORD)',color:'#4f9fe4',
 source:'https://www.transitchicago.com/blueline/',
 sections:[{id:'northwest',label:'Airport and Northwest Side',start:0,end:16},{id:'downtown',label:'Downtown',start:16,end:22},{id:'west',label:'West Side to Forest Park',start:22,end:33}],
 stops:blueLineStops.map(([id,name,hint,branch='',aliases=[]],i)=>({id,name,hint,branch,aliases,number:i+1}))
}];
export const displayStop=stop=>stop.branch&&stop.branch!=='airport'?stop.name+' ('+stop.branch+')':stop.name;
export const normalizeGuess=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
export function matchesStop(stop,guess){
 if(!stop||!normalizeGuess(guess))return false;
 return [stop.name,displayStop(stop),...stop.aliases].some(n=>normalizeGuess(n)===normalizeGuess(guess));
}
export function makeRailRound(route,{direction='forward',scope='all',stars=[]}={}){
 const full=direction==='reverse'?[...route.stops].reverse():[...route.stops];
 const section=route.sections.find(s=>s.id===scope);
 const selected=scope==='starred'?full.filter(s=>stars.includes(s.id)):section?full.filter(s=>s.number>section.start&&s.number<=section.end):full;
 return selected.map(stop=>({stop,previous:full[full.indexOf(stop)-1]||null}));
}
export const RAIL_STORAGE_KEY='solafliy:rail-memory:v1';
export function parseRailRecord(value,route){
 let raw;try{raw=typeof value==='string'?JSON.parse(value):value}catch{return {stars:[],note:'',stationNotes:{}}}
 const data=raw?.[route.id];
 const valid=new Set(route.stops.map(s=>s.id));
 return {stars:Array.isArray(data?.stars)?[...new Set(data.stars.filter(x=>valid.has(x)))]:[],note:typeof data?.note==='string'?data.note.slice(0,2000):'',stationNotes:Object.fromEntries(Object.entries(data?.stationNotes&&typeof data.stationNotes==='object'?data.stationNotes:{}).filter(([k,v])=>valid.has(k)&&typeof v==='string').map(([k,v])=>[k,v.slice(0,1000)]))};
}
export function serializeRailRecord(value,route,patch){
 const known=Object.fromEntries(ROUTES.map(r=>[r.id,parseRailRecord(value,r)]));
 known[route.id]={...known[route.id],...patch};
 return JSON.stringify(known);
}
