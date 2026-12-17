// Geometry for the small, decorative dash strip (CSS pixels).
export function planDashJumps(obstacles,cubeSize=15){
  const pad=4,lead=23,trail=22;
  const plans=obstacles.filter(o=>o.width>0&&o.height>0).map(o=>({
    clearStart:o.x-cubeSize-pad,clearEnd:o.x+o.width+pad,
    height:o.height+8
  })).sort((a,b)=>a.clearStart-b.clearStart);
  const groups=[];
  for(const p of plans){
    const previous=groups.at(-1);
    // On a narrow screen, nearby hurdles form one longer jump instead of
    // conflicting animation windows which used to skip the next obstacle.
    if(previous&&p.clearStart-lead<=previous.clearEnd+trail){
      previous.clearEnd=Math.max(previous.clearEnd,p.clearEnd);
      previous.height=Math.max(previous.height,p.height);
    }else groups.push({...p});
  }
  return groups.map(g=>({...g,start:g.clearStart-lead,end:g.clearEnd+trail}));
}
const ease=t=>t*t*(3-2*t);
export function dashPose(x,jumps){
  let lift=0,rotation=0;
  for(const jump of jumps){
    if(x>=jump.end){rotation+=360;continue;}
    if(x<=jump.start)break;
    const {start,end,clearStart,clearEnd,height}=jump;
    if(x<clearStart)lift=height*ease((x-start)/(clearStart-start));
    else if(x>clearEnd)lift=height*ease((end-x)/(end-clearEnd));
    else lift=height+Math.sin(Math.PI*(x-clearStart)/Math.max(1,clearEnd-clearStart))*2;
    rotation+=360*(x-start)/(end-start);
    break;
  }
  return {lift,rotation};
}
