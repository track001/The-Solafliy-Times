// A little walk, pause, and play cycle. Movement uses viewport coordinates,
// while each pose animates independently from the travel.
export const TIMMY_ACTIONS=Object.freeze([
 {action:'walk',rest:1200,message:'Off on a little stroll.'},
 {action:'read',duration:4200,rest:2200,message:'Hmm… that looks like a good alg.'},
 {action:'walk',rest:650,message:'One step at a time.'},
 {action:'trip',duration:3400,rest:2400,message:'Oof! Back on your feet.'},
 {action:'sip',duration:4400,rest:3500,message:'A well-earned soup break.'},
 {action:'walk',rest:850,message:'Let’s try another algorithm.'},
 {action:'sneeze',duration:2900,rest:1800,message:'Achoo!'},
 {action:'cheer',duration:2400,rest:3500,message:'Every solve counts.'},
 {action:'walk',rest:1100,message:'Another little adventure.'},
 {action:'read',duration:3700,rest:2300,message:'Slow is smooth.'},
 {action:'sip',duration:4300,rest:4000,message:'Mmm. Soup.'}
].map(Object.freeze));

export function timmyBounds(width,height,size){
 const edge=8;
 return {left:edge,right:Math.max(edge,width-size-edge),top:Math.min(100,Math.max(edge,height-size-edge)),bottom:Math.max(edge,height-size-14)};
}
export function clampTimmy(point,width,height,size){
 const b=timmyBounds(width,height,size);
 return {x:Math.max(b.left,Math.min(b.right,point.x)),y:Math.max(8,Math.min(b.bottom,point.y))};
}
export function timmyTargets(width,height,size,main){
 const b=timmyBounds(width,height,size),mid=Math.max(b.top,Math.min(b.bottom,Math.round(height*.48)));
 const left=width>=900||(main&&main.left>=size+16),right=width>=900||(main&&width-main.right>=size+16);
 // Cross the foot of the screen, then explore the screen perimeter. At ordinary desktop widths
 // the small, click-through companion may briefly cross the outer edge
 // of a card; narrow mobile widths keep the route at the foot.
 return [
  {x:b.left,y:b.bottom},
  ...(left?[{x:b.left,y:mid},{x:b.left,y:b.top},{x:b.left,y:b.bottom}]:[]),
  {x:Math.round((b.right+b.left)*.5),y:b.bottom},{x:b.right,y:b.bottom},
  ...(right?[{x:b.right,y:mid},{x:b.right,y:b.top},{x:b.right,y:b.bottom}]:[]),
  {x:Math.round((b.right+b.left)*.5),y:b.bottom}
 ].map(p=>clampTimmy(p,width,height,size));
}
export function timmyTravelDuration(from,to){
 return Math.round(Math.max(1400,Math.min(18000,Math.hypot(to.x-from.x,to.y-from.y)/75*1000)));
}
export function timmyFacing(from,to,previous=1){
 return Math.abs(to.x-from.x)>5?(to.x>from.x?1:-1):previous;
}
