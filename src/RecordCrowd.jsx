import React from 'react';

const rows=[14,13,12,11,10];
function Spirit({index,row,n,count}){
 const jitter=Math.sin(index*13.2+row);
 const tilt=Math.round(Math.cos(index*7.4)*14);
 const width=(10.8+row*2.1)*(1+.09*jitter);
 const left=(n+.45+(row%2)*.21)*100/count-width/2+Math.sin(index*23)*1.5;
 const bottom=[68,51,31,8,-17][row]+jitter*4;
 return <svg viewBox="0 0 96 104" style={{left:left+'%',bottom:bottom+'%',width:width+'%','--hop':(.71+(index*7%11)*.076)+'s','--offset':-(index*17%23)/11+'s','--lean':tilt+'deg'}} fill={['#fffdf1','#f4f7fa','#f9f6ed'][index%3]} stroke="#4a4947" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round">
   <ellipse cx="48" cy="98" rx="26" ry="4" stroke="none" fill="#1d332752"/>
   <g className="orb-cheer">
     <path transform={index%3===2?"translate(0 108) scale(1 -1)":undefined} d="M18 54Q1 39 4 53Q7 68 20 70M76 51Q94 32 92 48Q89 64 76 68"/>
     <path d="M16 52C15 31 27 15 46 15C70 14 81 32 80 56Q80 78 68 86Q70 101 58 94L53 90Q47 92 40 90Q27 102 27 87Q14 78 16 52Z"/>
     <path d="M18 60Q26 91 66 83Q55 90 40 87L32 92L31 85Q18 76 18 60" fill="#c4cfd9" opacity=".5" stroke="none"/>
     <g fill="#383536" stroke="none"><ellipse cx="35" cy="42" rx="2.2" ry="2.8"/><ellipse cx="61" cy="42" rx="2.2" ry="2.8"/></g>
     <g fill="#e19289" stroke="none" opacity=".5"><ellipse cx="27" cy="51" rx="5" ry="2.6"/><ellipse cx="69" cy="51" rx="5" ry="2.6"/></g>
     {index%3===1?<ellipse cx="48" cy="54" rx="5" ry="7" fill="#c97b80"/>:<path d="M36 50Q48 54 60 50C60 67 36 67 36 50Z" fill="#d48284"/>}
   </g>
 </svg>
}

export default function RecordCrowd({record,close,button='See leaderboard'}){
 const title=record.victory?'Flying fortress defeated':'New all-time high score';
 return <section className="orbit-record" style={{backgroundImage:'linear-gradient(#183e5666,transparent 62%,#486a32aa),var(--orbit-title-art)'}} aria-label={title}>
   <div className="record-ticket" role="status">
    <small>{title}</small>
    <h3>Hip hip hooray, {record.alias}!</h3>
    <strong>{record.score.toLocaleString()} points</strong>
   </div>
   <div className="record-cheers"><span>Hip hip!</span><span>What a flight!</span><span>Hooray!</span></div>
   <div className="record-fans" aria-hidden="true">{rows.flatMap((count,row)=>Array.from({length:count},(_,n)=><Spirit key={row*15+n} index={row*15+n} row={row} count={count} n={n}/>))}</div>
   <button autoFocus type="button" className="orbit-primary" onClick={close}>{button}</button>
 </section>;
}
