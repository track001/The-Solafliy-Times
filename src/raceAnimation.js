// Positions are left-edge pixels in a shared timeline, so overtakes and flag
// cues are derived from the actual planned crossing rather than an assumed winner.
export const RACE_CAR_WIDTH=55;
export const RACE_CAR_START=-60;
const NOSE=RACE_CAR_WIDTH*.97;

export function planRace(width,startPole,finishPole,random=Math.random){
  const earlyLeader=random()<.5?0:1;
  const winner=random()<.5?0:1;
  const duration=8500+random()*3000;
  const gap=Math.min(80,Math.max(55,width*.1));
  const opposing=earlyLeader!==winner;
  const cars=[0,1].map(i=>{
    const early=i===earlyLeader?1:-1,late=i===winner?1:-1;
    return [
      {offset:0,x:RACE_CAR_START-(early===1?0:gap)},
      {offset:.28,x:width*.28-RACE_CAR_WIDTH/2+early*gap/2},
      {offset:.55,x:width*.55-RACE_CAR_WIDTH/2+(opposing?0:late*gap/2)},
      {offset:.80,x:width*.80-RACE_CAR_WIDTH/2+late*gap/2},
      {offset:1,x:width+20+(late===1?gap:0)},
    ];
  });

  // Invert the same piecewise-linear motion used by the browser's keyframes.
  const crossing=(path,target)=>{
    if(target<=path[0].x)return 0;
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i];
      if(target<=b.x)return duration*(a.offset+(b.offset-a.offset)*(target-a.x)/(b.x-a.x));
    }
    return duration;
  };
  const startWave={start:0,end:Math.max(...cars.map(path=>crossing(path,startPole)))};
  const finishWave={
    start:Math.max(0,Math.min(...cars.map(path=>crossing(path,finishPole-NOSE)))-120),
    end:Math.max(...cars.map(path=>crossing(path,width))),
  };
  return {cars,duration,earlyLeader,winner,startWave,finishWave};
}
