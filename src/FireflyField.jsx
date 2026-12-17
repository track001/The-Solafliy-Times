import React,{useEffect,useRef,useState} from 'react';
import SecretArcade from './SecretArcade.jsx';
import {FireflyWorld} from './fireflyPhysics.js';

function hitboxes(width,height){
  const boxes=[];
  for(const el of document.querySelectorAll('[data-firefly-hitbox]')){
    const r=el.getBoundingClientRect();
    if(!r.width||!r.height)continue;
    // Cars and the dash cube are clipped by their race strip. A car waiting
    // offscreen must not kill a firefly in the margin.
    const strip=el.closest('.gt-race-track,.dash-strip');
    const clip=strip?.getBoundingClientRect();
    const inset=el.dataset.fireflyHitbox==='companion'?2:1;
    const box={left:Math.max(0,r.left+inset,clip?.left??0),top:Math.max(0,r.top+inset,clip?.top??0),right:Math.min(width,r.right-inset,clip?.right??width),bottom:Math.min(height,r.bottom-inset,clip?.bottom??height)};
    if(box.right>box.left&&box.bottom>box.top)boxes.push(box);
  }
  return boxes;
}
function draw(ctx,world,width,height){
  ctx.clearRect(0,0,width,height);
  for(const f of world.flies){
    const size=.42+.58*Math.min(1,f.age/24),pulse=.52+.43*(.5+.5*Math.sin(world.time*1.6+f.phase));
    const glow=ctx.createRadialGradient(f.x,f.y,0,f.x,f.y,10*size);
    glow.addColorStop(0,'rgba(255,223,124,'+(pulse*.7)+')');
    glow.addColorStop(.35,'rgba(234,194,98,'+(pulse*.3)+')');
    glow.addColorStop(1,'rgba(234,194,98,0)');
    ctx.fillStyle=glow;ctx.beginPath();ctx.arc(f.x,f.y,10*size,0,Math.PI*2);ctx.fill();
    ctx.save();ctx.translate(f.x,f.y);ctx.rotate(Math.atan2(f.vy,f.vx));ctx.scale(size,size);
    ctx.fillStyle='rgba(146,155,136,.75)';ctx.beginPath();ctx.ellipse(1,0,3.5,1.7,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(205,216,188,.48)';ctx.beginPath();ctx.ellipse(1,-2,3,1.2,-.25,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(1,2,3,1.2,.25,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='rgba(255,232,147,'+pulse+')';ctx.beginPath();ctx.arc(-2,0,2.1,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  for(const p of world.sparks){
    const alpha=p.life/p.maxLife;ctx.fillStyle='rgba(255,205,107,'+alpha+')';ctx.beginPath();ctx.arc(p.x,p.y,p.size*alpha,0,Math.PI*2);ctx.fill();
  }
  for(const ring of world.rings){
    const alpha=ring.life/ring.maxLife;ctx.strokeStyle=ring.birth?'rgba(255,235,165,'+(alpha*.65)+')':'rgba(255,188,71,'+(alpha*.55)+')';ctx.lineWidth=1;ctx.beginPath();ctx.arc(ring.x,ring.y,2+(1-alpha)*12,0,Math.PI*2);ctx.stroke();
  }
}
export default function FireflyField(){
  const ref=useRef(null),singer=useRef(null),hover=useRef(false),[arcade,openArcade]=useState(false);
  const singerPos=useRef(null),arcadeActive=useRef(false);
  useEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext('2d');if(!canvas||!ctx)return;
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    let width=window.innerWidth,height=window.innerHeight,world=new FireflyWorld(width,height),raf=0,last=0;
    const red=singerPos.current||{x:Math.max(22,width*(.15+Math.random()*.7)),y:Math.max(22,height*(.18+Math.random()*.64)),phase:Math.random()*6.28};singerPos.current=red;
    function position(){red.x=Math.max(22,Math.min(width-22,red.x));red.y=Math.max(22,Math.min(height-22,red.y));if(singer.current)singer.current.style.transform='translate3d('+(red.x-17)+'px,'+(red.y-17)+'px,0)';}
    function moveSinger(dt){if(!hover.current){red.phase+=dt*.35;red.x+=Math.cos(red.phase)*15*dt;red.y+=Math.sin(red.phase*1.17)*11*dt;if(red.x<24||red.x>width-24)red.phase=Math.PI-red.phase;if(red.y<24||red.y>height-24)red.phase=-red.phase;}position();}
    function proximity(e){if(!singer.current)return;const near=Math.hypot(e.clientX-red.x,e.clientY-red.y)<52;singer.current.dataset.near=String(near);}
    const resize=()=>{
      width=window.innerWidth;height=window.innerHeight;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);world.resize(width,height);position();
    };
    function frame(now){
      if(motion.matches||document.hidden)return;
      raf=requestAnimationFrame(frame);
      if(arcadeActive.current){last=now;return;}
      if(last&&now-last<30)return;
      const dt=last?Math.min(.065,(now-last)/1000):.033;last=now;
      world.step(dt,hitboxes(width,height));draw(ctx,world,width,height);moveSinger(dt);
    }
    function refresh(){
      cancelAnimationFrame(raf);last=0;ctx.clearRect(0,0,width,height);
      if(!motion.matches&&!document.hidden)raf=requestAnimationFrame(frame);
    }
    resize();refresh();
    window.addEventListener('resize',resize);window.addEventListener('pointermove',proximity,{passive:true});
    document.addEventListener('visibilitychange',refresh);
    motion.addEventListener('change',refresh);
    return()=>{cancelAnimationFrame(raf);window.removeEventListener('resize',resize);window.removeEventListener('pointermove',proximity);document.removeEventListener('visibilitychange',refresh);motion.removeEventListener('change',refresh);};
  },[]);
  return <><canvas ref={ref} className="firefly-field" aria-hidden="true" style={{display:'block',width:'100%',height:'100%',pointerEvents:'none'}}/><button ref={singer} type="button" className="secret-singer" aria-label="Singing firefly" title="A little singer…" onPointerEnter={()=>{hover.current=true}} onPointerLeave={()=>{hover.current=false}} onFocus={()=>{hover.current=true}} onBlur={()=>{hover.current=false}} onClick={()=>{arcadeActive.current=true;openArcade(true)}}><span className="secret-singer-core" aria-hidden="true"/><svg className="secret-singer-mic" viewBox="0 0 16 20" fill="none" aria-hidden="true"><rect x="4.5" y="1" width="7" height="11" rx="3.5" fill="currentColor"/><path d="M2 9v1a6 6 0 0012 0V9M8 16v3M5 19h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button>{arcade&&<SecretArcade onClose={()=>{arcadeActive.current=false;openArcade(false);hover.current=false;requestAnimationFrame(()=>singer.current?.focus({preventScroll:true}))}}/>}</>;
}
