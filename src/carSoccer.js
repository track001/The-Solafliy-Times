// Small, original side-view car-and-ball toy. Coordinates match the miniature pitch.
export const GROUND=53, BALL_R=10, CAR_Y=43, GOAL_X=192, GOAL_TOP=15;
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export function newSoccerRound(goals=0){
 return {carX:39,carY:CAR_Y,carVX:0,carVY:0,ballX:124,ballY:GROUND-BALL_R,ballVX:0,ballVY:0,spin:0,goals,scored:false};
}
export function stepSoccer(s,input={},dt=1/60){
 if(s.scored)return s;
 dt=clamp(dt,0,1/30);
 const n={...s};
 const drive=(input.right?1:0)-(input.left?1:0);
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
 // Only collide when the car and ball are actually touching.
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
 if(n.ballX>=GOAL_X&&n.ballY>=GOAL_TOP+BALL_R){n.ballX=GOAL_X+13;n.goals+=1;n.scored=true;n.ballVX=n.ballVY=n.carVX=n.carVY=0;}
 else if(n.ballX>222-BALL_R){n.ballX=222-BALL_R;n.ballVX=-Math.abs(n.ballVX)*.6;}
 n.spin+=n.ballVX/BALL_R*dt*180/Math.PI;
 if(Math.abs(n.carVX)<.5)n.carVX=0;
 if(Math.abs(n.ballVX)<.5)n.ballVX=0;
 return n;
}
export function soccerMoving(s){
 return !s.scored&&(!!s.carVX||!!s.carVY||!!s.ballVX||!!s.ballVY||s.carY<CAR_Y||s.ballY<GROUND-BALL_R);
}
