import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {TIMMY_ACTIONS,timmyTargets,clampTimmy,timmyTravelDuration,timmyFacing,timmyGait,TIMMY_STRIDE,TIMMY_STANCE,TIMMY_SPEED,timmyReadFocus,timmyReadingSpot,timmyPracticeStep,timmyLook,timmySpeechOffset,TIMMY_GREETING,TIMMY_CELEBRATION} from '../src/timmyCompanion.js';
test('Timmy has walking, reading, soup, trip, sneeze, and celebration routines',()=>{
 const actions=new Set(TIMMY_ACTIONS.map(a=>a.action));
 for(const a of ['walk','read','sip','trip','sneeze','fart','wave'])assert.ok(actions.has(a));
 for(const beat of TIMMY_ACTIONS)assert.ok(beat.rest>=400);
 assert.equal(TIMMY_CELEBRATION.action,'cheer');
 assert.ok(!actions.has('cheer'));
});
test('Timmy explores both edges, crosses the viewport, and stays within the screen',()=>{
 for(const [w,h,s,main] of [[375,812,62,{left:12,right:363}],[1920,900,82,{left:280,right:1640}],[1440,900,82,{left:40,right:1400}]]){
  const targets=timmyTargets(w,h,s,main);
  assert.ok(targets.some(p=>p.x<20));assert.ok(targets.some(p=>p.x>w-s-20));
  assert.ok(targets.some(p=>p.x>w/3&&p.x<w*.66));
  for(const p of targets){assert.ok(p.x>=0&&p.x+s<=w&&p.y>=0&&p.y+s<=h)}
  if(w>=900)assert.ok(targets.some(p=>p.y<h/2));
  if(w===375)assert.ok(targets.some(p=>p.y<targets[0].y)&&targets.every(p=>p.y>h*.6));
 }
 assert.deepEqual(clampTimmy({x:999,y:-40},375,812,62),{x:301,y:8});
 assert.equal(timmyFacing({x:10},{x:100}),1);assert.equal(timmyFacing({x:100},{x:10}),-1);
 assert.ok(timmyTravelDuration({x:0,y:0},{x:400,y:0})>4000);
});
test('Timmy is articulated, scoped to Speedcubing, pausable, and leaves the simulator intact',()=>{
 const main=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.equal((main.match(/<TimmyCompanion\s+celebration={celebration}\s*\/>/g)||[]).length,1);
 const lab=main.slice(main.indexOf('function SpeedcubingLab('),main.indexOf('function PracticeResources('));
 assert.ok(lab.indexOf('<TimmyCompanion ')<lab.indexOf('<CubeSpotlight'));
 const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
 for(const pattern of [/prefers-reduced-motion/,/visibilitychange/,/clearTimeout/,/cancelAnimationFrame/,/createPortal/,/Pause Soup Timmy/,/timmy-foot-left/,/timmy-pupils/,/timmy-bowl/])assert.match(component,pattern);
 const css=readFileSync(new URL('../src/timmyCompanion.css',import.meta.url),'utf8');
 for(const pattern of [/pointer-events:none/,/prefers-reduced-motion:reduce/,/--timmy-left-x/,/timmy-drink/,/timmy-trip/,/timmy-scan/])assert.match(css,pattern);
});

test('Timmy displays two small dark bead eyes without white sclera or shine',()=>{
 const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
 assert.equal((component.match(/className="timmy-bead-eye"/g)||[]).length,2);
 assert.doesNotMatch(component,/timmy-eye-shine/);
 assert.match(component,/className="timmy-pupils" fill="#29231e"/);
});

test('Walking has actual planted-foot stance, independent alternating lift, and tiny body movement',()=>{
 for(const scale of [62/120,82/120]){
  for(const dir of [{x:1,y:0},{x:.6,y:-.8}]){
   const at=distance=>timmyGait(distance,scale,dir);
   const a=at(TIMMY_STRIDE*scale*.1),b=at(TIMMY_STRIDE*scale*.2);
   const dx=TIMMY_STRIDE*scale*.1;
   assert.ok(a.left.planted&&b.left.planted);
   assert.ok(Math.abs(dx*dir.x+(b.left.x-a.left.x)*scale)<.00001);
   assert.ok(Math.abs(dx*dir.y+(b.left.y-a.left.y)*scale)<.00001);
   let leftLift=false,rightLift=false;
   for(let i=0;i<100;i++){
    const g=at(i/100*TIMMY_STRIDE*scale);
    assert.ok(g.left.planted||g.right.planted);
    assert.ok(Math.abs(g.bob)<=.8);
    for(const f of [g.left,g.right]){assert.ok(Math.abs(f.x)<9);assert.ok(f.lift<=6.5)}
    leftLift||=g.left.lift>4;rightLift||=g.right.lift>4;
   }
   assert.ok(leftLift&&rightLift);
  }
 }
 assert.ok(TIMMY_STANCE>.5);
 const css=readFileSync(new URL('../src/timmyCompanion.css',import.meta.url),'utf8');
 assert.doesNotMatch(css,/timmy-step|timmy-flail|timmy-bounce/);
});

test('Reading targets actual visible text, respects sticky navigation, and faces inward',()=>{
 const rect=(left,top,right,bottom)=>({left,top,right,bottom,width:right-left,height:bottom-top});
 const hidden=rect(30,20,200,50),far=rect(100,650,300,675),focus=rect(180,350,520,372);
 assert.equal(timmyReadFocus([hidden,far,focus],1440,900,90),focus);
 assert.equal(timmyReadFocus([hidden],390,844,90),null);
 const left=timmyReadingSpot(focus,1440,900,82,90);
 assert.ok(left.x+82<focus.left&&left.face===1);
 const right=timmyReadingSpot(rect(16,350,110,365),1440,900,82,90);
 assert.ok(right.x>110&&right.face===-1);
 const phone=timmyReadingSpot(rect(20,340,370,360),390,844,62,90);
 assert.ok(phone.y>=370&&phone.x>=0&&phone.x+62<=390&&phone.face===1);
 assert.ok(TIMMY_SPEED>25);
});
test('New algorithm celebration requires every contiguous step and ignores direct completion jumps',()=>{
 const key='Sune|R U R’ U R U2 R’';
 let state=timmyPracticeStep(null,key,0,7);
 state=timmyPracticeStep(state,key,7,7);assert.equal(state.completed,false);
 state=timmyPracticeStep(state,key,0,7);
 for(let i=1;i<=7;i++){state=timmyPracticeStep(state,key,i,7);assert.equal(state.completed,i===7)}
 assert.equal(timmyPracticeStep(state,key,7,7).completed,false);
 assert.equal(timmyPracticeStep(state,'Other',4,4).completed,false);
 const main=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
 assert.match(main,/celebrated.current.has\(practiceKey\)/);
 assert.match(main,/onAlgorithmComplete={setCelebration}/);
 const css=readFileSync(new URL('../src/timmyCompanion.css',import.meta.url),'utf8');
 assert.match(css,/timmy-jump/);assert.match(css,/timmy-toot/);
});

test('Timmy aims his inward-facing eyes at the actual target, including vertical gaze',()=>{
 const size=82,point={x:300,y:300},lookRight=timmyLook(point,{x:500,y:200},size),lookLeft=timmyLook(point,{x:100,y:500},size);
 assert.equal(lookRight.face,1);assert.equal(lookLeft.face,-1);
 // Local X is mirrored inside the forward-facing cube; Y is not.
 assert.ok(lookRight.gazeX<0&&lookLeft.gazeX<0);
 assert.ok(lookRight.gazeY<0&&lookLeft.gazeY>0);
 assert.equal(lookRight.readingX,500);
 for(const width of [320,390,1440]){
  for(const x of [12,width-size-12]){
   const offset=timmySpeechOffset({x},width,size);
   assert.ok(x+offset>=8&&x+offset+152<=width-8);
  }
 }
 assert.equal(TIMMY_GREETING.action,'wave');
 const component=readFileSync(new URL('../src/TimmyCompanion.jsx',import.meta.url),'utf8');
 assert.match(component,/className="timmy-cube-front" transform="translate\(120 0\) scale\(-1 1\)"/);
 assert.match(component,/lab\?\.addEventListener\('click',onClick,true\)/);
 assert.match(component,/watchControl\(button\)/);
 assert.match(component,/timmy-wave-hand/);
});
