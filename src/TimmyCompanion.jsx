import React from 'react';
import {createPortal} from 'react-dom';
import {timmyBeat,timmyIdle} from './timmyCompanion.js';
import './timmyCompanion.css';

const imageUrl=import.meta.env.BASE_URL+'soup-timmy.webp';

function TimmyStage({beat,rail=false}){
  return <div aria-hidden="true" className={'timmy-stage'+(rail?' timmy-stage--rail':'')} data-action={beat.action} data-from={beat.from} data-to={beat.to} style={{'--timmy-duration':beat.duration+'ms'}}>
    <div className="timmy-traveler">
      <div className="timmy-shadow"/>
      <div className="timmy-character">
        <img src={imageUrl} alt="" width="320" height="320" draggable="false"/>
        <span className="timmy-steam"><i/><i/><i/></span>
        <span className="timmy-sneeze"><i/><i/><i/></span>
        <span className="timmy-cheer"><i/><i/></span>
      </div>
    </div>
  </div>;
}

export default function TimmyCompanion(){
  const [paused,setPaused]=React.useState(false);
  const [reduced,setReduced]=React.useState(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible,setVisible]=React.useState(()=>!document.hidden);
  const [wide,setWide]=React.useState(false);
  const [bannerVisible,setBannerVisible]=React.useState(true);
  const [beat,setBeat]=React.useState(()=>timmyIdle());
  const anchor=React.useRef(null);
  const step=React.useRef(0);
  const side=React.useRef('left');

  React.useEffect(()=>{
    const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
    const viewport=window.matchMedia('(min-width: 1600px)');
    const onMotion=()=>setReduced(motion.matches);
    const main=anchor.current?.closest('main.edition-app');
    const onWidth=()=>{
      // Measure the actual empty gutter, not merely the viewport breakpoint.
      const right=main?.getBoundingClientRect().right;
      setWide(viewport.matches&&Number.isFinite(right)&&document.documentElement.clientWidth-right>=116);
    };
    const onVisibility=()=>setVisible(!document.hidden);
    motion.addEventListener('change',onMotion);
    viewport.addEventListener('change',onWidth);
    window.addEventListener('resize',onWidth);
    const resizeObserver=typeof ResizeObserver==='function'&&main?new ResizeObserver(onWidth):null;
    if(main)resizeObserver?.observe(main);
    onWidth();
    document.addEventListener('visibilitychange',onVisibility);
    const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(([entry])=>setBannerVisible(entry.isIntersecting),{threshold:0.05}):null;
    if(anchor.current)observer?.observe(anchor.current);
    return ()=>{
      motion.removeEventListener('change',onMotion);
      viewport.removeEventListener('change',onWidth);
      window.removeEventListener('resize',onWidth);
      resizeObserver?.disconnect();
      document.removeEventListener('visibilitychange',onVisibility);
      observer?.disconnect();
    };
  },[]);

  const active=!paused&&!reduced&&visible&&(bannerVisible||wide);
  React.useEffect(()=>{
    if(!active){
      setBeat(timmyIdle(side.current));
      return;
    }
    let timer;
    const schedule=(delay)=>{
      timer=window.setTimeout(()=>{
        const next=timmyBeat(step.current++,side.current);
        setBeat(next);
        // Commit the destination only after the tumble has finished.
        timer=window.setTimeout(()=>{
          side.current=next.to;
          setBeat(timmyIdle(side.current,next.message));
          schedule(next.rest);
        },next.duration);
      },delay);
    };
    schedule(step.current===0?3400:10000);
    return ()=>window.clearTimeout(timer);
  },[active]);

  const rail=wide&&!bannerVisible&&active;
  return <div className="timmy-companion" ref={anchor} data-paused={paused||reduced} aria-label="Soup Timmy, Speedcubing companion">
    <TimmyStage beat={rail?timmyIdle(side.current):beat}/>
    <div className="timmy-caption">
      <div className="timmy-copy"><strong>Soup Timmy</strong><small>{paused?'Resting his little legs.':reduced?'One alg at a time.':beat.message}</small></div>
      {!reduced&&<button type="button" className="timmy-pause" onClick={()=>setPaused(p=>!p)} aria-pressed={paused} aria-label={paused?'Resume Soup Timmy':'Pause Soup Timmy'} title={paused?'Resume Timmy':'Pause Timmy'}>
        <span aria-hidden="true">{paused?'▶':'Ⅱ'}</span>
      </button>}
    </div>
    {rail&&createPortal(<TimmyStage beat={beat} rail/>,document.body)}
  </div>;
}
