// Small, bounded routines for the Speedcubing lab companion.
// Idle time is intentionally much longer than any motion.
export const TIMMY_ACTIONS = Object.freeze([
  {action:'tumble',duration:2900,rest:16000,message:'One alg at a time.'},
  {action:'sip',duration:3200,rest:21000,message:'Soup break. Then PLL?'},
  {action:'sneeze',duration:2800,rest:18000,message:'Achoo! Back on your feet.'},
  {action:'cheer',duration:2000,rest:24000,message:'Look at you learning!'},
  {action:'sip',duration:3200,rest:19000,message:'Slow is smooth.'},
  {action:'tumble',duration:2900,rest:23000,message:'New alg unlocked?'},
  {action:'cheer',duration:2000,rest:17000,message:'Every solve counts.'}
].map(Object.freeze));

export function timmyIdle(side='left',message='One alg at a time.'){
  const position=side==='right'?'right':'left';
  return {action:'idle',from:position,to:position,duration:0,message};
}

export function timmyBeat(step,side='left'){
  const index=Number.isFinite(step)?Math.max(0,Math.floor(step))%TIMMY_ACTIONS.length:0;
  const routine=TIMMY_ACTIONS[index];
  const from=side==='right'?'right':'left';
  return {...routine,from,to:routine.action==='tumble'?(from==='left'?'right':'left'):from};
}
