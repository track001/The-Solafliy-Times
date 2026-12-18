// Original side-view car-and-ball toy, with a twenty-shot arcade ladder.
export const GROUND=53, BALL_R=10, CAR_Y=43, GOAL_X=192, GOAL_TOP=15, TOTAL_LEVELS=20;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function levelConfig(level){
 level=clamp(Math.trunc(level),1,TOTAL_LEVELS);
 // Short warm-up shots, then longer drives, a cycling goal gate, and mirrored pitches.
 const guarded=level>=6;
 return {
  level,reverse:level>=11&&level%2===0,
  carX:Math.max(27,96-(level-1)*13),
  ballX:Math.max(86,150-(level-1)*4),
  period:guarded?2.6:0,
  openFor:guarded?Math.max(.85,1.8-(level-6)*.068):0,
  startPhase:guarded?((level-6)*.41)%2.6:0
 };
}
export function gateOpen(s){
 const c=levelConfig(s.level);
 return !c.period||((s.elapsed+c.startPhase)%c.period)<c.openFor;
}
export function newSoccerRound(goals=0){
 goals=clamp(Math.trunc(goals)||0,0,TOTAL_LEVELS);
 const c=levelConfig(Math.min(goals+1,TOTAL_LEVELS));
 return {level:c.level,reverse:c.reverse,elapsed:0,carX:c.carX,carY:CAR_Y,carVX:0,carVY:0,ballX:c.ballX,ballY:GROUND-BALL_R,ballVX:0,ballVY:0,spin:0,goals,scored:goals===TOTAL_LEVELS};
}
export function stepSoccer(s,input={},dt=1/60){
 if(s.scored)return s;
 dt=clamp(dt,0,1/30);
 const n={...s,elapsed:s.elapsed+dt};
 const drive=((input.right?1:0)-(input.left?1:0))*(s.reverse?-1:1);
 n.carVX=drive?clamp(n.carVX+drive*260*dt,-105,105):n.carVX*Math.exp(-9*dt);
 if(input.jump&&n.carY>=CAR_Y-.01)n.carVY=-125;
 n.carVY+=410*dt;
 n.carX=clamp(n.carX+n.carVX*dt,20,GOAL_X-17);
 n.carY=Math.min(CAR_Y,n.carY+n.carVY*dt);
 if(n.carY===CAR_Y)n.carVY=0;
 n.ballVX*=Math.exp(-.65*dt);
 n.ballVY+=410*dt;
 n.ballX+=n.ballVX*dt;
 n.ballY+=n.ballVY*dt;
 const dx=n.ballX-n.carX,dy=n.ballY-n.carY;
 const distance=Math.hypot(dx,dy),contact=BALL_R+17;
 if(distance<contact){
  const ux=distance>.001?dx/distance:1,uy=distance>.001?dy/distance:0;
  const approach=(n.carVX-n.ballVX)*ux+(n.carVY-n.ballVY)*uy;
  if(approach>0){n.ballVX+=approach*1.42*ux;n.ballVY+=approach*1.42*uy;}
  n.ballX=n.carX+ux*contact;n.ballY=n.carY+uy*contact;
 }
 if(n.ballY>=GROUND-BALL_R){n.ballY=GROUND-BALL_R;n.ballVY=n.ballVY>25?-n.ballVY*.35:0;}
 if(n.ballY<BALL_R){n.ballY=BALL_R;n.ballVY=Math.abs(n.ballVY)*.5;}
 if(n.ballX<BALL_R){n.ballX=BALL_R;n.ballVX=Math.abs(n.ballVX)*.55;}
 if(n.ballX>=GOAL_X){
  if(gateOpen(n)&&n.ballY>=GOAL_TOP+BALL_R){
   n.ballX=GOAL_X+13;n.goals+=1;n.scored=true;n.ballVX=n.ballVY=n.carVX=n.carVY=0;
  }else{
   // A closed gate or high shot rebounds; the player can retry without losing a level.
   n.ballX=GOAL_X-.5;n.ballVX=-Math.max(17,Math.abs(n.ballVX)*.62);
  }
 }
 n.spin+=n.ballVX/BALL_R*dt*180/Math.PI;
 if(Math.abs(n.carVX)<.5)n.carVX=0;
 if(Math.abs(n.ballVX)<.5)n.ballVX=0;
 return n;
}
export function soccerMoving(s){
 return !s.scored&&(!!s.carVX||!!s.carVY||!!s.ballVX||!!s.ballVY||s.carY<CAR_Y||s.ballY<GROUND-BALL_R);
}
