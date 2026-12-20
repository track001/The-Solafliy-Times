import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {BroadcastChannel} from 'node:worker_threads';

const storage=()=>{
 const data=new Map();
 return {get length(){return data.size},key:i=>[...data.keys()][i],getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
};
let assigned='',closed=false,popupOpen=true;
const childStore=storage(),rootStore=storage();
const popup={sessionStorage:childStore,location:{replace:url=>{assigned=url}},close:()=>{closed=true}};
Object.defineProperty(globalThis,'crypto',{value:webcrypto,configurable:true});
Object.assign(globalThis,{BroadcastChannel,sessionStorage:rootStore,localStorage:storage(),
 location:{origin:'https://example.test',pathname:'/The-Solafliy-Times/',search:'',hash:'',assign:url=>{assigned=url}},
 history:{replaceState:()=>{}},document:{addEventListener:()=>{}},
 window:{addEventListener:()=>{},dispatchEvent:()=>{},open:()=>popupOpen?popup:null,close:()=>{closed=true}},
 fetch:async(url,opts)=>{if(url.includes('grant_type=pkce')){assert.match(JSON.parse(opts.body).code_verifier,/^[A-Za-z0-9_-]{43}$/);return new Response(JSON.stringify({access_token:token,refresh_token:'test-refresh'}),{status:200})}return new Response(url.includes('/rpc/newspaper_account_access')?'true':url.endsWith('/user')?JSON.stringify({id:'test-user',email:'reader@example.test'}):url.includes('newspaper_desk')?'[]':'{}',{status:200})},
});
const src=(await readFile(new URL('../src/accountStorage.js',import.meta.url),'utf8')).replaceAll('import.meta.env.BASE_URL',JSON.stringify('/The-Solafliy-Times/'));
const load=tag=>import('data:text/javascript;base64,'+Buffer.from(src+'\n// '+tag).toString('base64'));
const auth=await load('original');
const pending='solafliy-orbit-pending-v2';
rootStore.setItem(pending,JSON.stringify({score:300,apples:30,bossDefeated:false}));
auth.rememberArcadeTab('Human Element');
const promise=auth.signInForArcade();
for(let i=0;i<50&&!assigned;i++)await new Promise(r=>setTimeout(r,5));
const marker=JSON.parse(childStore.getItem('newspaper-session:solafliy:arcade-popup'));
assert(marker.nonce);assert.match(assigned,/\/auth\/v1\/authorize\?/);
assert(!rootStore.getItem('newspaper-session:solafliy:arcade-popup'),'popup marker is isolated');
const channel=new BroadcastChannel('solafliy-arcade-auth:'+marker.nonce);
const token='x.'+Buffer.from(JSON.stringify({exp:Math.floor(Date.now()/1000)+3600})).toString('base64url')+'.x';
channel.postMessage({type:'oauth-result',code:'fixture-popup-code'});
assert.equal(await promise,'signed-in');channel.close();
assert.equal(auth.getAccountSnapshot().state,'signed-in');assert.equal(auth.getAccountSnapshot().user.id,'test-user');
assert(rootStore.getItem(pending),'unsaved run remains in the original tab');
assert(closed,'auth popup closes');
await auth.signOut();
const controller=new AbortController(),cancelled=auth.signInForArcade({signal:controller.signal});controller.abort();
await assert.rejects(cancelled,/cancelled/);assert(rootStore.getItem(pending));
popupOpen=false;assert.equal(await auth.signInForArcade(),'redirect');
const resume=JSON.parse(rootStore.getItem('newspaper-session:solafliy:arcade-resume'));
assert.equal(resume.tab,'Human Element');assert(rootStore.getItem(pending));
location.search='?code=fixture-redirect-code';
const fallback=await load('fallback');assert.equal(fallback.returningFromArcadeOAuth,true);assert.equal(fallback.returningArcadeTab,'Human Element');assert.equal(fallback.arcadePopupReturn,false);
await fallback.initializeAccount();assert.equal(fallback.getAccountSnapshot().state,'signed-in');assert.equal(rootStore.getItem('newspaper-session:solafliy:arcade-resume'),null);
await fallback.signOut();
console.log('PASS: arcade-only popup sign-in, verified account adoption, cancellation, blocked-popup return to original tab and unsaved score preservation.');
