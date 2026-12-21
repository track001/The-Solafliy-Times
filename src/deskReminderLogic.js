const DAY=86400000;
const formatter=new Intl.DateTimeFormat('en-US',{timeZone:'America/Denver',year:'numeric',month:'2-digit',day:'2-digit'});
function dateNumber(value){
 if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return NaN;
 const n=Date.parse(value+'T00:00:00Z');return Number.isFinite(n)&&new Date(n).toISOString().slice(0,10)===value?n:NaN;
}
export function coloradoDate(now=Date.now()){
 const p=Object.fromEntries(formatter.formatToParts(now).map(x=>[x.type,x.value]));
 return p.year+'-'+p.month+'-'+p.day;
}
export function calendarDays(date,now=Date.now()){
 const n=dateNumber(date);return Number.isFinite(n)?Math.round((n-dateNumber(coloradoDate(now)))/DAY):null;
}
export function reminderDate(date){return new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'short',month:'short',day:'numeric',year:'numeric'}).format(dateNumber(date))}
export function validateReminder(r){
 if(!r||!['title','subtitle','definition','importance','note'].every(k=>typeof r[k]==='string'&&r[k].length>0&&r[k].length<=1500))return null;
 const [start,end,semester]=['startDate','endDate','semesterDate'].map(k=>dateNumber(r[k]));
 return [start,end,semester].every(Number.isFinite)&&start<=end&&end<=semester?r:null;
}
export function safeRegistrarLink(s){try{const u=new URL(s);return u.protocol==='https:'&&u.hostname==='registrar.uccs.edu'&&!u.username&&!u.password?s:null}catch{return null}}
