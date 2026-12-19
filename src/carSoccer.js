// Original, turn-based car-soccer training course. All artwork, level geometry,
// physics, and progression are independent of the commercial game.
export const W=440, H=236, R=7, TOTAL_LEVELS=20;
export const TECHNIQUES={
 drive:{name:'Strike',range:[76,155,236],cost:0,apex:0,description:'Ground shot. Aim and choose strength.'},
 dribble:{name:'Dribble',range:[42,75,108],cost:0,apex:0,description:'A controlled touch for positioning and collecting pads.'},
 dodge:{name:'Dodge hit',range:[116,205,314],cost:0,apex:0,description:'A forward flip transfers extra power without spending boost.'},
 chip:{name:'Jump chip',range:[91,164,248],cost:0,apex:35,description:'Lift the ball over low defenders and let it descend.'},
 boost:{name:'Boost hit',range:[144,255,380],cost:25,apex:0,description:'Fast, long ground strike. Costs 25 boost.'},
 aerial:{name:'Aerial',range:[133,226,330],cost:35,apex:68,description:'High flight over tall defenders. Costs 35 boost; land before the goal.'}
};
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const d=(x,y,r=20,height=18,patrol=0)=>({x,y,r,height,patrol});
const p=(x,y)=>({x,y});
const levels=[
 {name:'First touch',start:[285,118],goal:118,gap:100,turns:5,boost:0,tools:['drive'],hint:'Aim inside the open net. Pick enough power to reach it.'},
 {name:'Find the corner',start:[210,174],goal:75,gap:76,turns:4,boost:0,tools:['drive'],hint:'The goal is offset. Aim diagonally, not straight ahead.'},
 {name:'Soft touch',start:[94,170],goal:75,gap:62,turns:5,boost:0,tools:['drive','dribble'],need:['dribble'],hint:'Control the ball with a dribble, then line up the finish.'},
 {name:'Power shot',start:[149,118],goal:118,gap:74,turns:4,boost:0,tools:['drive','dribble','dodge'],finish:'dodge',hint:'A full dodge hit reaches farther than a normal strike. Finish with a dodge.'},
 {name:'Go around',start:[164,119],goal:118,gap:66,turns:4,boost:0,tools:['drive','dribble','dodge'],def:[d(302,118,36)],hint:'Move the ball off center, then shoot around the defender.'},
 {name:'Read the wall',start:[217,55],goal:153,gap:76,turns:4,boost:0,tools:['drive','dribble','dodge'],need:['bank'],hint:'Aim at a side wall. Its rebound can redirect the ball toward the goal.'},
 {name:'Under pressure',start:[111,168],goal:100,gap:58,turns:5,boost:0,tools:['drive','dribble','dodge'],def:[d(249,119,31),d(371,152,23)],need:['dribble'],hint:'Use a soft touch to find a shooting lane between two defenders.'},
 {name:'Chip over',start:[237,118],goal:118,gap:70,turns:4,boost:0,tools:['drive','dribble','dodge','chip'],def:[d(323,118,34,17)],need:['clearLow'],hint:'Jump chip over the low defender. Pick a power that lands near the net.'},
 {name:'Boost economy',start:[67,73],goal:106,gap:60,turns:5,boost:0,tools:['drive','dribble','dodge','chip','boost'],pads:[p(165,72)],need:['pad'],finish:'boost',hint:'Dribble through the gold pad, then spend boost on the finish.'},
 {name:'Wall and recovery',start:[62,183],goal:113,gap:56,turns:5,boost:25,tools:['drive','dribble','dodge','chip','boost'],def:[d(290,125,38)],need:['bank','dribble'],hint:'Use a wall rebound to change the angle, then settle the ball with a dribble.'},
 {name:'First aerial',start:[184,117],goal:118,gap:66,turns:5,boost:35,tools:Object.keys(TECHNIQUES),def:[d(310,118,35,46)],need:['clearHigh'],hint:'Use an aerial to clear the tall defender. Save boost and let the ball come down.'},
 {name:'Shadow defender',start:[99,60],goal:175,gap:52,turns:5,boost:25,tools:Object.keys(TECHNIQUES),def:[d(253,104,32,18,35),d(365,169,23,18,26)],need:['dribble'],hint:'Defenders shift after each action. Dashed rings show their next positions.'},
 {name:'Fuel stop',start:[56,184],goal:62,gap:54,turns:6,boost:0,tools:Object.keys(TECHNIQUES),pads:[p(145,186),p(270,54)],def:[d(226,131,39,46)],need:['pad','2pads'],finish:'boost',hint:'Dribble through both boost pads. Use the open edges and finish with a boost hit.'},
 {name:'Backboard read',start:[109,61],goal:178,gap:48,turns:6,boost:35,tools:Object.keys(TECHNIQUES),def:[d(250,117,35,46),d(369,160,25,18,24)],need:['bank','dribble','chipClear'],hint:'Bank off the wall, control the rebound, then chip over the moving low defender.'},
 {name:'Lift and finish',start:[68,119],goal:118,gap:50,turns:6,boost:35,tools:Object.keys(TECHNIQUES),def:[d(255,118,36,46),d(382,64,22,18,25)],need:['clearHigh','dribble'],finish:'dodge',hint:'Position for an aerial clearance, regain control with a soft touch, and finish with a dodge.'},
 {name:'Two-stage attack',start:[55,55],goal:178,gap:46,turns:7,boost:0,tools:Object.keys(TECHNIQUES),pads:[p(147,49),p(262,186)],def:[d(222,113,38,46),d(367,159,28,18,24)],need:['2pads','bank'],finish:'boost',hint:'Dribble through both pads and use a wall touch. Watch where the goalkeeper moves before committing.'},
 {name:'Air traffic',start:[58,177],goal:70,gap:46,turns:6,boost:35,tools:Object.keys(TECHNIQUES),pads:[p(148,177)],def:[d(248,117,33,46),d(360,73,28,18,23)],need:['clearHigh','chipClear','pad'],hint:'Dribble through the pad, fly over the tall blocker, then chip over the low defender.'},
 {name:'Double bank',start:[78,117],goal:118,gap:42,turns:7,boost:25,tools:Object.keys(TECHNIQUES),def:[d(229,120,42,46),d(375,118,26,18,32)],need:['2banks','dribble','clearLow'],finish:'dodge',hint:'Bank on two separate touches, control the ball, clear the low goalie, then finish with a dodge.'},
 {name:'Championship setup',start:[52,49],goal:177,gap:40,turns:8,boost:0,tools:Object.keys(TECHNIQUES),pads:[p(136,49),p(270,179)],def:[d(223,118,38,46),d(356,146,28,18,30)],need:['2pads','bank','clearHigh'],finish:'boost',hint:'Collect both pads, bank, clear the tall defender, and save 25 boost for the finish.'},
 {name:'The final',start:[45,180],goal:65,gap:36,turns:7,boost:0,tools:Object.keys(TECHNIQUES),pads:[p(145,184),p(290,54)],def:[d(235,120,40,46),d(365,79,28,18,27)],need:['2pads','2banks','clearHigh','chipClear','dribble'],finish:'dodge',hint:'Combine resource management, two separate wall reads, a high clearance, a jump chip, and a soft touch. Finish with a dodge into the narrow net.'}
];
export const REQUIREMENTS={dribble:'Controlled dribble',bank:'Wall rebound','2banks':'Bank on 2 separate touches',pad:'Boost pad','2pads':'2 boost pads',clearLow:'Clear a low defender',chipClear:'Chip over a low defender',clearHigh:'Clear a tall defender'};
export function levelConfig(level){
 const l=clamp(Math.trunc(level)||1,1,TOTAL_LEVELS);
 return {...levels[l-1],level:l,finishLine:l>=17?W-80:l>=13?W-42:W,def:levels[l-1].def||[],pads:levels[l-1].pads||[],need:levels[l-1].need||[]};
}
export function newSoccerRound(goals=0){
 goals=clamp(Math.trunc(goals)||0,0,TOTAL_LEVELS);
 const c=levelConfig(goals+1);
 return {level:c.level,goals,scored:goals===TOTAL_LEVELS,failed:false,turn:0,x:c.start[0],y:c.start[1],boost:c.boost,pads:[],banks:0,bankShots:0,dribbles:0,clearLow:0,chipClear:0,clearHigh:0,trace:[],message:''};
}
export function defenderPosition(def,turn){
 return {...def,y:clamp(def.y+def.patrol*Math.sin(turn*1.7),def.r+R,H-def.r-R)};
}
export function requirementMet(s,key){
 return ({dribble:s.dribbles>0,bank:s.banks>0,'2banks':s.bankShots>=2,pad:s.pads.length>0,'2pads':s.pads.length>=2,clearLow:s.clearLow>0,chipClear:s.chipClear>0,clearHigh:s.clearHigh>0})[key]||false;
}
export function readyToScore(s,c,tech){
 return c.need.every(k=>requirementMet(s,k))&&(!c.finish||c.finish===tech);
}
export function shotAngle(s,x,y){return Math.atan2(y-s.y,x-s.x)}
// Simulate a single aimed action. Defenders hold position during the shot and
// move after the turn; preview and actual execution use exactly the same model.
export function takeShot(s,tech,power,angle){
 const c=levelConfig(s.level),t=TECHNIQUES[tech];
 if(s.scored||s.failed||!t||!c.tools.includes(tech)||s.boost<t.cost||!Number.isFinite(angle)||![0,1,2].includes(power))return s;
 const n={...s,boost:s.boost-t.cost,turn:s.turn+1,pads:[...s.pads],trace:[{x:s.x,y:s.y,z:0}],message:''};
 let banked=false;
 let vx=Math.cos(angle),vy=Math.sin(angle),distance=t.range[power],travel=0,x=s.x,y=s.y,z=0,hit=false;
 const defenders=c.def.map(v=>defenderPosition(v,s.turn)),cleared=new Set();
 const initialOverlap=new Set(defenders.map((g,i)=>Math.hypot(x-g.x,y-g.y)<g.r+R?i:-1).filter(i=>i>=0));
 let safeX=x,safeY=y;
 if(tech==='dribble')n.dribbles++;
 while(distance>.01){
  const step=Math.min(3,distance);distance-=step;travel+=step;
  let nx=x+vx*step,ny=y+vy*step;
  z=t.apex*Math.sin(Math.PI*Math.min(1,travel/t.range[power]));
  if(ny<R||ny>H-R){ny=clamp(ny,R,H-R);vy=-vy;distance*=.88;n.banks++;if(!banked){banked=true;n.bankShots++;}}
  if(nx<R){nx=R;vx=Math.abs(vx);distance*=.88;}
  for(let i=0;i<c.pads.length;i++){
   const pad=c.pads[i];
   if(tech==='dribble'&&!n.pads.includes(i)&&Math.hypot(nx-pad.x,ny-pad.y)<20){n.pads.push(i);n.boost=Math.min(100,n.boost+45);}
  }
  for(let i=0;i<defenders.length;i++){
   const g=defenders[i];
   const overlap=Math.hypot(nx-g.x,ny-g.y)<g.r+R;
   if(!overlap)initialOverlap.delete(i);
   if(overlap&&!initialOverlap.has(i)){
    if(z>g.height+R){
     if(!cleared.has(i)){cleared.add(i);if(g.height>=40)n.clearHigh++;else {n.clearLow++;if(tech==='chip')n.chipClear++;}}
    }else {hit=true;n.message='Blocked! Reposition and find another lane.';break;}
   }
  }
  if(hit){for(const i of cleared){const g=defenders[i];if(Math.hypot(nx-g.x,ny-g.y)<g.r+R){if(g.height>=40)n.clearHigh--;else {n.clearLow--;if(tech==='chip')n.chipClear--;}}}x=safeX;y=safeY;n.trace.push({x,y,z:0});break;}
  if(nx>=W-R){
   if(Math.abs(ny-c.goal)<=c.gap/2-R&&z<=25){
    if(readyToScore(n,c,tech)&&(s.x<c.finishLine)){nx=W+5;n.scored=true;n.goals=s.goals+1;n.message='Goal!';x=nx;y=ny;n.trace.push({x,y,z});break;}
    const missing=c.need.filter(k=>!requirementMet(n,k)).map(k=>REQUIREMENTS[k]);
    if(c.finish&&c.finish!==tech)missing.push(TECHNIQUES[c.finish].name+' finish');
    if(c.level>=13&&s.x>=c.finishLine)missing.push('set up from farther out');
    n.message='Finish not valid yet: '+missing.join(', ')+'.';
   }else n.message=z>25?'Too high at the net. Let the ball descend.':'Wide of the goal. Read the angle.';
   nx=W-R;vx=-Math.abs(vx);distance*=.70;
  }
  x=nx;y=ny;if(defenders.every(g=>Math.hypot(x-g.x,y-g.y)>=g.r+R)){safeX=x;safeY=y;}n.trace.push({x,y,z});
 }
 n.x=clamp(x,R,W+5);n.y=clamp(y,R,H-R);
 n.failed=!n.scored&&n.turn>=c.turns;
 if(n.failed)n.message='Out of touches. Retry with a different route.';
 else if(!n.message){
  if(n.pads.length>s.pads.length)n.message='Boost collected!';
  else if(n.clearHigh>s.clearHigh||n.clearLow>s.clearLow)n.message='Defender cleared!';
  else if(n.banks>s.banks)n.message='Wall rebound!';
  else n.message='Set up the next touch.';
 }
 return n;
}
