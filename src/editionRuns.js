// Collection schedules are fixed at 01:00 and 13:00 UTC in both repositories.
export function nextEditionRun(now=Date.now()){
 const current=new Date(now); const floor=Date.UTC(current.getUTCFullYear(),current.getUTCMonth(),current.getUTCDate());
 return [floor+3600000,floor+13*3600000,floor+25*3600000].find(at=>at>now);
}
export function editionRunTime(value){
 if(value===null||value===undefined||value==='')return 'Not available';
 const at=typeof value==='number'?value:Date.parse(value);
 if(!Number.isFinite(at))return 'Not available';
 return new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',month:'short',day:'numeric',hour:'numeric',hour12:true,minute:'2-digit',timeZoneName:'short'}).format(at);
}
