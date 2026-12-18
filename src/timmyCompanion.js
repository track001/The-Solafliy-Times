// A small character's route and gait, independent of rendering.
export const TIMMY_ACTIONS=Object.freeze([
 {action:'walk',rest:400,message:'Taking a little stroll.'},
 {action:'read',duration:4300,rest:1800,message:'I love learning with you!'},
 {action:'walk',rest:650,message:'One step at a time.'},
 {action:'sip',duration:4700,rest:1100,message:'A well-earned soup break.'},
 {action:'fart',duration:1900,rest:2000,message:'Oops… excuse me!'},
 {action:'walk',rest:450,message:'You’ve got this, Cameron.'},
 {action:'trip',duration:3400,rest:1600,message:'Oof! Back on your feet.'},
 {action:'walk',rest:950,message:'Another little adventure.'},
 {action:'read',duration:3900,rest:1500,message:'Look at us learning!'},
 {action:'wave',duration:2800,rest:1200,message:'Hi Cameron!'},
 {action:'sneeze',duration:2600,rest:1600,message:'Achoo!'},
 {action:'sip',duration:5100,rest:2200,message:'Mmm. Soup.'}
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
export const TIMMY_SPEED=37; // CSS px/s, not a slide across the page
export function timmyTravelDuration(from,to,speed=TIMMY_SPEED){
 return Math.round(Math.hypot(to.x-from.x,to.y-from.y)/speed*1000);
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

// Choose a visible text line near the reader's viewport center, rather than
// guessing which words a person is looking at. Never record scroll or text.
export function timmyReadFocus(rects,width,height,navBottom=90){
 const focus=height*.43,top=Math.max(0,navBottom+8),bottom=height-22;
 const visible=rects.filter(r=>r.width>8&&r.height>3&&r.right>0&&r.left<width&&r.bottom>top&&r.top<bottom);
 if(!visible.length)return null;
 return visible.reduce((best,r)=>{
  const score=Math.abs(Math.max(top,Math.min(bottom,(r.top+r.bottom)/2))-focus);
  return !best||score<best.score?{rect:r,score}:best;
 },null).rect;
}
export function timmyReadingSpot(rect,width,height,size,navBottom=90){
 const pad=12,center=Math.max(pad,Math.min(width-pad,(rect.left+rect.right)/2));
 const besideLeft=rect.left-size-pad,besideRight=rect.right+pad;
 // Prefer a margin beside the line. On a narrow phone, settle below the
 // line and look inward, not on top of the words.
 const x=besideLeft>=pad?besideLeft:besideRight+size<=width-pad?besideRight:center>=width/2?pad:width-size-pad;
 const side=besideLeft>=pad||besideRight+size<=width-pad;
 let y=side?(rect.top+rect.bottom)/2-size*.65:rect.bottom+10;
 if(!side&&y+size>height-pad)y=rect.top-size-10;
 const point=clampTimmy({x,y:Math.max(navBottom+8,y)},width,height,size);
 const face=center>=point.x+size/2?1:-1;
 return {...point,face,readingX:center,readingY:(rect.top+rect.bottom)/2};
}
// Advance only through the contiguous sequence. Clicking directly on the
// final move is not a new completed practice session.
export function timmyPracticeStep(state,key,step,total){
 const frontier=state?.key===key&&step!==0?state.frontier:0;
 const next=step===frontier+1?step:frontier;
 return {key,frontier:next,completed:total>0&&step===total&&next===total&&frontier<total};
}
export const TIMMY_CELEBRATION=Object.freeze({action:'cheer',duration:3800,rest:1800,message:'You did it, Cameron!'});

// Logical direction is right = +1. The front face is drawn facing right
// by mirroring its original three-quarter artwork; the feet stay forward.
// Eye translations are in that mirrored face's local coordinate system.
export function timmyLook(point,target,size,previous=1){
 const dx=target.x-(point.x+size/2),dy=target.y-(point.y+size*.46);
 const face=Math.abs(dx)>3?(dx>=0?1:-1):previous;
 const hypot=Math.max(1,Math.hypot(dx,dy));
 return {face,gazeX:-Math.min(3.6,Math.abs(dx)/hypot*3.6),gazeY:Math.max(-2.8,Math.min(2.8,dy/hypot*2.8)),readingX:target.x,readingY:target.y};
}
export function timmySpeechOffset(point,width,size){
 return Math.max(8-point.x,Math.min(size/2-76,width-point.x-168));
}
export const TIMMY_GREETING=Object.freeze({action:'wave',duration:3000,rest:450,message:'Hi Cameron!'});
