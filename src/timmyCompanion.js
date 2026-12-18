// A small character's route and gait, independent of rendering.
export const TIMMY_ACTIONS=Object.freeze([
 {action:'walk',rest:400,message:'Taking a little stroll.'},
 {action:'read',duration:4300,rest:1800,message:'Hmm… that looks like a good alg.'},
 {action:'walk',rest:650,message:'One step at a time.'},
 {action:'sip',duration:5700,rest:2200,message:'A well-earned soup break.'},
 {action:'walk',rest:450,message:'Let’s try another algorithm.'},
 {action:'trip',duration:3400,rest:1600,message:'Oof! Back on your feet.'},
 {action:'walk',rest:950,message:'Another little adventure.'},
 {action:'read',duration:3900,rest:1500,message:'Slow is smooth.'},
 {action:'sneeze',duration:2600,rest:1600,message:'Achoo!'},
 {action:'sip',duration:5100,rest:2200,message:'Mmm. Soup.'},
 {action:'cheer',duration:2100,rest:2600,message:'Every solve counts.'}
].map(Object.freeze));

export function timmyBounds(width,height,size){
 const edge=12;
 return {left:edge,right:Math.max(edge,width-size-edge),top:Math.min(112,Math.max(edge,height-size-edge)),bottom:Math.max(edge,height-size-16)};
}
export function clampTimmy(point,width,height,size){
 const b=timmyBounds(width,height,size);
 return {x:Math.max(b.left,Math.min(b.right,point.x)),y:Math.max(8,Math.min(b.bottom,point.y))};
}
export function timmyTargets(width,height,size,main){
 const b=timmyBounds(width,height,size);
 const wide=width>=900;
 const ledge=Math.max(b.top,Math.min(b.bottom,Math.round(height*.62)));
 const inset=Math.min(55,Math.round(width*.045));
 const stroll=(from,to,y)=>{
  const count=Math.max(1,Math.ceil(Math.abs(to-from)/150));
  return Array.from({length:count},(_,i)=>({x:Math.round(from+(to-from)*(i+1)/count),y}));
 };
 const phoneLedge=Math.max(b.top,b.bottom-Math.min(130,Math.round(height*.17)));
 // Short walks between resting places create more moments of character.
 // On a phone a modest lower-screen loop avoids the sticky navigation.
 return [
  {x:b.left,y:b.bottom},...stroll(b.left,b.right,b.bottom),
  ...(wide?[{x:b.right-inset,y:ledge},{x:b.right,y:Math.max(b.top,ledge-110)},{x:b.right-inset,y:ledge},{x:b.right,y:b.bottom},...stroll(b.right,b.left,b.bottom),{x:b.left+inset,y:ledge},{x:b.left,y:Math.max(b.top,ledge-110)},{x:b.left+inset,y:ledge}]
  :[{x:b.right-20,y:phoneLedge},...stroll(b.right-20,b.left+20,phoneLedge),{x:b.left,y:b.bottom}])
 ].map(p=>clampTimmy(p,width,height,size));
}
export const TIMMY_STRIDE=27; // SVG units of body travel per complete two-step gait
export const TIMMY_STANCE=.62;
export const TIMMY_SPEED=25; // CSS px/s, not a slide across the page
export function timmyTravelDuration(from,to){
 return Math.round(Math.hypot(to.x-from.x,to.y-from.y)/TIMMY_SPEED*1000);
}
export function timmyFacing(from,to,previous=1){
 return Math.abs(to.x-from.x)>5?(to.x>from.x?1:-1):previous;
}
// In the stance portion the foot cancels the body motion exactly, staying
// planted in world space. During swing it lifts and advances to its next contact.
// Feet alternate by a half cycle, with a short double-support phase.
export function timmyGait(distance,scale=1,direction={x:1,y:0}){
 const phase=((distance/(TIMMY_STRIDE*scale))%1+1)%1;
 const foot=p=>{
  p=(p+1)%1;
  let offset,lift;
  if(p<TIMMY_STANCE){offset=TIMMY_STRIDE*(TIMMY_STANCE/2-p);lift=0;}
  else{
   const t=(p-TIMMY_STANCE)/(1-TIMMY_STANCE),ease=t*t*(3-2*t);
   offset=TIMMY_STRIDE*TIMMY_STANCE*(ease-.5);
   lift=6.5*Math.sin(Math.PI*t);
  }
  return {x:offset*direction.x,y:offset*direction.y-lift,lift,planted:p<TIMMY_STANCE};
 };
 return {left:foot(phase),right:foot(phase+.5),bob:-.8*(1-Math.cos(phase*4*Math.PI))/2};
}
