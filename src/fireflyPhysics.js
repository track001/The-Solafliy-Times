// Small, deterministic-friendly particle simulation. All geometry is in CSS viewport pixels.
export const BASE_POPULATION=6;
export const MAX_POPULATION=12;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function segmentHitsBox(ax,ay,bx,by,box,r=3){
  let lo=0,hi=1;
  for(const [p,d,min,max] of [[ax,bx-ax,box.left-r,box.right+r],[ay,by-ay,box.top-r,box.bottom+r]]){
    if(Math.abs(d)<1e-9){if(p<min||p>max)return false;continue;}
    let t0=(min-p)/d,t1=(max-p)/d;
    if(t0>t1)[t0,t1]=[t1,t0];
    lo=Math.max(lo,t0);hi=Math.min(hi,t1);
    if(lo>hi)return false;
  }
  return true;
}
export class FireflyWorld{
  constructor(width,height,random=Math.random){
    this.random=random;this.width=width;this.height=height;this.time=0;this.nextId=0;
    this.flies=[];this.sparks=[];this.rings=[];this.pair=null;this.nextPair=6;this.nextReplenish=10;
    const initial=width<640?4:BASE_POPULATION;
    for(let i=0;i<initial;i++)this.spawn();
    // Two adults begin near one another; they still have to physically meet.
    if(this.flies.length>1){
      const a=this.flies[0],b=this.flies[1];
      b.x=clamp(a.x+42,12,width-12);b.y=clamp(a.y+18,12,height-12);
      this.pair=[a.id,b.id];this.nextPair=12;
    }
  }
  get max(){return this.width<640?8:MAX_POPULATION;}
  rand(min,max){return min+(max-min)*this.random();}
  spawn(x=this.rand(12,Math.max(13,this.width-12)),y=this.rand(12,Math.max(13,this.height-12)),baby=false){
    if(this.flies.length>=this.max)return null;
    const theta=this.rand(0,Math.PI*2),speed=this.rand(16,35);
    const f={id:this.nextId++,x:clamp(x,0,this.width),y:clamp(y,0,this.height),vx:Math.cos(theta)*speed,vy:Math.sin(theta)*speed,theta,speed,phase:this.rand(0,6.28),age:baby?0:30,cooldown:baby?30:0};
    this.flies.push(f);return f;
  }
  resize(width,height){
    const sx=width/Math.max(1,this.width),sy=height/Math.max(1,this.height);
    for(const f of this.flies){f.x*=sx;f.y*=sy;}
    this.width=width;this.height=height;if(this.flies.length>this.max)this.flies.length=this.max;
  }
  burst(f){
    for(let i=0;i<9;i++){
      const theta=this.rand(0,6.28),speed=this.rand(16,58),life=this.rand(.35,.8);
      this.sparks.push({x:f.x,y:f.y,vx:Math.cos(theta)*speed,vy:Math.sin(theta)*speed,life,maxLife:life,size:this.rand(.7,1.9)});
    }
    this.rings.push({x:f.x,y:f.y,life:.32,maxLife:.32,birth:false});
  }
  choosePair(){
    let best=Infinity,pair=null;
    const eligible=this.flies.filter(f=>f.age>=18&&f.cooldown<=0);
    for(let i=0;i<eligible.length;i++)for(let j=i+1;j<eligible.length;j++){
      const d=distance(eligible[i],eligible[j]);if(d<best){best=d;pair=[eligible[i].id,eligible[j].id];}
    }
    this.pair=pair;this.nextPair=this.time+this.rand(10,19);
  }
  step(dt,boxes=[]){
    dt=clamp(dt,0,.08);this.time+=dt;
    const width=this.width,height=this.height;
    // Slow, organically curved flight. Occasional pair attraction gives
    // real encounters a chance even on large displays.
    if(this.pair&&!this.pair.every(id=>this.flies.some(f=>f.id===id&&f.cooldown<=0)))this.pair=null;
    if(this.time>=this.nextPair&&this.flies.length<this.max)this.choosePair();
    const targetPair=this.pair?.map(id=>this.flies.find(f=>f.id===id));
    const dead=new Set();
    for(const f of this.flies){
      const ox=f.x,oy=f.y;
      f.age+=dt;f.cooldown=Math.max(0,f.cooldown-dt);
      f.theta+=Math.sin(this.time*.47+f.phase)*.36*dt;
      let tx=Math.cos(f.theta)*f.speed,ty=Math.sin(f.theta)*f.speed;
      if(targetPair?.includes(f)){
        const other=targetPair.find(x=>x!==f);
        if(other){const dx=other.x-f.x,dy=other.y-f.y,n=Math.hypot(dx,dy)||1;tx=dx/n*35;ty=dy/n*35;}
      }
      const margin=Math.min(25,width/4,height/4);
      if(f.x<margin)tx=Math.abs(tx)+8;if(f.x>width-margin)tx=-Math.abs(tx)-8;
      if(f.y<margin)ty=Math.abs(ty)+8;if(f.y>height-margin)ty=-Math.abs(ty)-8;
      const blend=1-Math.exp(-2.4*dt);
      f.vx+=(tx-f.vx)*blend;f.vy+=(ty-f.vy)*blend;
      f.x=clamp(f.x+f.vx*dt,0,width);f.y=clamp(f.y+f.vy*dt,0,height);
      if(boxes.some(box=>segmentHitsBox(ox,oy,f.x,f.y,box,f.age<18?2:3))){
        dead.add(f.id);this.burst(f);
      }
    }
    if(dead.size){this.flies=this.flies.filter(f=>!dead.has(f.id));if(this.pair?.some(id=>dead.has(id)))this.pair=null;}
    const existing=this.flies.length;
    for(let i=0;i<existing;i++)for(let j=i+1;j<existing;j++){
      const a=this.flies[i],b=this.flies[j];
      if(this.flies.length>=this.max||a.age<18||b.age<18||a.cooldown>0||b.cooldown>0||distance(a,b)>9)continue;
      const angle=Math.atan2(a.vy,a.vx);
      const baby=this.spawn(a.x-Math.cos(angle)*7,a.y-Math.sin(angle)*7,true);
      if(!baby)continue;
      a.cooldown=b.cooldown=18;this.pair=null;this.nextPair=this.time+this.rand(9,15);
      a.theta=angle+Math.PI*.75;b.theta=angle-Math.PI*.75;
      this.rings.push({x:a.x,y:a.y,life:.55,maxLife:.55,birth:true});
    }
    if(this.time>=this.nextReplenish){
      this.nextReplenish=this.time+10;
      if(this.flies.length<(width<640?2:3)){
        // Replenishment occurs away from current hitboxes.
        for(let i=0;i<8;i++){const x=this.rand(15,width-15),y=this.rand(15,height-15);if(!boxes.some(b=>segmentHitsBox(x,y,x,y,b,20))){this.spawn(x,y);break;}}
      }
    }
    for(const p of this.sparks){p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=12*dt;}
    this.sparks=this.sparks.filter(p=>p.life>0);
    for(const ring of this.rings)ring.life-=dt;
    this.rings=this.rings.filter(r=>r.life>0);
  }
}
