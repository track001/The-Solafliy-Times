import React,{useEffect,useRef,useState} from 'react';
import {coachEvent,initialCoachCue,idleCoachCue} from './arcadeCoach.js';
import './arcadeCoach.css';

// The robot occupies its own little rail, never intercepts input or covers the board.
export default function ArcadeCoach({game,playing}){
 const [message,setMessage]=useState(()=>initialCoachCue(game));
 const previous=useRef(game),last=useRef(game.tick),shown=useRef(message);
 useEffect(()=>{
  const prev=previous.current;
  previous.current=game;
  let next=coachEvent(prev,game);
  if(game.status==='ready'){last.current=0;}
  else if(!next&&playing&&game.tick-last.current>=66)next=idleCoachCue(game);
  if(!next)return;
  const reset=game.status==='ready'||game.tick<prev.tick;
  if(!reset&&next.key==='dodge'&&game.tick-last.current<18)return;
  if(!reset&&next.key===shown.current.key&&next.text===shown.current.text){last.current=game.tick;return;}
  shown.current=next;
  last.current=game.tick;
  setMessage(next);
 },[game,playing]);
 return <div className="arcade-coach" data-playing={playing} data-cue={message.key}>
  <div className="arcade-coach-stage" aria-hidden="true">
   <div className="arcade-coach-bot">
    <i className="coach-shadow"/>
    <div className="coach-head"><i className="coach-visor"><b/><b/></i></div>
    <div className="coach-neck"/>
    <div className="coach-torso"><i/></div>
    <div className="coach-arm coach-arm-left"><i/></div><div className="coach-arm coach-arm-right"><i/></div>
    <div className="coach-leg coach-leg-left"><i/></div><div className="coach-leg coach-leg-right"><i/></div>
   </div>
  </div>
  <div className="arcade-coach-copy"><span className="arcade-coach-name">Tesla Bot</span><span className="arcade-coach-message" role="status" aria-live="polite" aria-atomic="true">{message.text}</span></div>
 </div>;
}
