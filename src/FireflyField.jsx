import React,{useLayoutEffect,useRef} from 'react';
import {createPortal} from 'react-dom';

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
export default function FireflyField({ambient=true}){
  // Mount the entire effect (including the red arcade entrance) only when enabled.
  // Remounting resets pointer/focus state and restores a visible starting position.
  return ambient?<ActiveFireflyField/>:null;
}
function ActiveFireflyField(){
  const ref=useRef(null),singer=useRef(null),hover=useRef(false);
  const singerPos=useRef(null);
  useLayoutEffect(()=>{
    const canvas=ref.current,ctx=canvas?.getContext('2d');
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport=window.visualViewport;
    let width=viewport?.width||window.innerWidth,height=viewport?.height||window.innerHeight,world=new FireflyWorld(width,height),raf=0,last=0,scrollingUntil=0,scrollTimeout=0;
    const offset=()=>({x:viewport?.offsetLeft||0,y:viewport?.offsetTop||0});
    const red=singerPos.current||{x:width*.82,y:height*.37,phase:Math.random()*6.28};singerPos.current=red;
    let obstacles=[], measuredAt=0;
    const interactive='button,a[href],input,textarea,select,summary,label,iframe,video[controls],[role=button],[role=link],[contenteditable=true]';
    const clamp=(v,max)=>Math.max(30,Math.min(max-30,v));
    function measure(force=false){
      const now=performance.now();if(!force&&now-measuredAt<220)return;measuredAt=now;
      const o=offset();
      obstacles=Array.from(document.querySelectorAll(interactive)).filter(el=>el!==singer.current&&!singer.current?.contains(el)).map(el=>{const r=el.getBoundingClientRect();return {left:r.left-o.x,right:r.right-o.x,top:r.top-o.y,bottom:r.bottom-o.y,width:r.width,height:r.height}}).filter(r=>r.width&&r.height&&r.right>0&&r.left<width&&r.bottom>0&&r.top<height);
    }
    const blocked=(x,y,pad=25)=>performance.now()>=scrollingUntil&&obstacles.some(r=>x+pad>r.left&&x-pad<r.right&&y+pad>r.top&&y-pad<r.bottom);
    function safeTarget(){
      for(let radius=30;radius<=Math.max(width,height);radius+=30){for(let step=0;step<12;step++){
        const a=step*Math.PI/6,x=clamp(red.x+radius*Math.cos(a),width),y=clamp(red.y+radius*Math.sin(a),height);
        if(!blocked(x,y))return {x,y};
      }}
      // Dense screens can leave a narrow gap between controls.
      for(const pad of [25,12])for(let y=30;y<=height-30;y+=12)for(let x=30;x<=width-30;x+=12){
        if(!blocked(x,y,pad))return {x,y};
      }
      return null;
    }
    function position(force=false){
      const el=singer.current;
      if(!el||el.matches(':active')||document.body.classList.contains('arcade-open'))return;
      if(performance.now()>=scrollingUntil)measure(force);red.x=clamp(red.x,width);red.y=clamp(red.y,height);
      // Never leave a visible, unclickable singer over another control.
      const target=blocked(red.x,red.y)?safeTarget():red;
      el.hidden=!target;
      el.style.display=target?'grid':'none';
      if(!target)return;
      red.x=target.x;red.y=target.y;
      const o=offset();el.style.transform='translate3d('+(red.x+o.x-24).toFixed(2)+'px,'+(red.y+o.y-24).toFixed(2)+'px,0)';
    }
    function moveSinger(dt){
      if(!hover.current){
        red.phase+=dt*.35;
        const x=red.x+(Math.cos(red.phase)*15+(width-28-red.x)*.13)*dt;
        const y=red.y+Math.sin(red.phase*1.17)*11*dt;
        if(x<30||x>width-30||blocked(x,red.y))red.phase=Math.PI-red.phase;
        else red.x=x;
        if(y<30||y>height-30||blocked(red.x,y))red.phase=-red.phase;
        else red.y=y;
      }
      position();
    }
    function proximity(e){if(!singer.current)return;const o=offset();const near=Math.hypot(e.clientX-red.x-o.x,e.clientY-red.y-o.y)<52;singer.current.dataset.near=String(near);}
    const resize=()=>{
      width=viewport?.width||window.innerWidth;height=viewport?.height||window.innerHeight;
      const dpr=Math.min(window.devicePixelRatio||1,1.5);
      if(canvas&&ctx){const o=offset();canvas.style.width=width+'px';canvas.style.height=height+'px';canvas.style.transform='translate3d('+o.x+'px,'+o.y+'px,0)';canvas.width=Math.ceil(width*dpr);canvas.height=Math.ceil(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);world.resize(width,height);}
      position(true);
    };
    function frame(now){
      if(motion.matches||document.hidden)return;
      raf=requestAnimationFrame(frame);
      if(document.body.classList.contains('arcade-open')){last=now;return;}
      if(last&&now-last<30)return;
      const dt=last?Math.min(.065,(now-last)/1000):.033;last=now;
      if(ctx){world.step(dt,hitboxes(width,height));draw(ctx,world,width,height);}
      moveSinger(dt);
    }
    function refresh(){
      cancelAnimationFrame(raf);last=0;ctx?.clearRect(0,0,width,height);
      if(!motion.matches&&!document.hidden)raf=requestAnimationFrame(frame);
    }
    let relocation=0;const observer=new MutationObserver(()=>{if(!relocation)relocation=requestAnimationFrame(()=>{relocation=0;position(true);});});
    observer.observe(document.body,{childList:true,subtree:true});
    function onScroll(){scrollingUntil=performance.now()+180;clearTimeout(scrollTimeout);position();scrollTimeout=setTimeout(()=>position(true),200)}
    resize();refresh();
    window.addEventListener('resize',resize);viewport?.addEventListener('resize',resize);viewport?.addEventListener('scroll',onScroll);window.addEventListener('scroll',onScroll,{passive:true,capture:true});window.addEventListener('pointermove',proximity,{passive:true});
    document.addEventListener('visibilitychange',refresh);
    motion.addEventListener('change',refresh);
    return()=>{observer.disconnect();cancelAnimationFrame(relocation);clearTimeout(scrollTimeout);cancelAnimationFrame(raf);window.removeEventListener('resize',resize);viewport?.removeEventListener('resize',resize);viewport?.removeEventListener('scroll',onScroll);window.removeEventListener('scroll',onScroll,true);window.removeEventListener('pointermove',proximity);document.removeEventListener('visibilitychange',refresh);motion.removeEventListener('change',refresh);};
  },[]);
  return <>{createPortal(<><canvas ref={ref} className="firefly-field" aria-hidden="true" style={{display:'block',width:'100%',height:'100%',pointerEvents:'none'}}/><button ref={singer} type="button" className="secret-singer" aria-label="Singing firefly" title="A little singer…" onPointerDown={e=>{if(e.pointerType==='mouse'&&e.isPrimary&&e.button===0)e.currentTarget.setPointerCapture(e.pointerId)}} onPointerEnter={()=>{hover.current=true}} onPointerLeave={()=>{hover.current=false}} onFocus={()=>{hover.current=true}} onBlur={()=>{hover.current=false}} onClick={()=>window.dispatchEvent(new CustomEvent('solafliy-open-arcade'))}><span className="secret-singer-core" aria-hidden="true"/><svg className="secret-singer-mic" viewBox="0 0 16 20" fill="none" aria-hidden="true"><rect x="4.5" y="1" width="7" height="11" rx="3.5" fill="currentColor"/><path d="M2 9v1a6 6 0 0012 0V9M8 16v3M5 19h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg></button></>,document.body)}</>;
}

