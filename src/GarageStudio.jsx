import React,{useId,useState} from 'react'
import './garageStudio.css'

const porsche='https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-world-premiere-29177.html'
const regeneration='https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/GUID-3DFFB071-C0F6-474D-8A45-17BE1A006365.html'
const power='https://www.fluke.com/en-us/learn/blog/automotive/electrical-automotive-troubleshooting'
const sampling='https://www.analog.com/en/resources/glossary/aliasing.html'
const paint={black:'#303947',silver:'#ced6db',red:'#cb4745',blue:'#438bce',white:'#f8f3e5',green:'#488674',gray:'#858b94',grey:'#858b94',yellow:'#edbc49'}
const dream={id:'dream',make:'Porsche',model:'911 GT3 RS',color:'White',dream:true}
function Bay({v}){
 const uid=useId().replace(/:/g,''),suv=/4runner/i.test(v.model),ev=/model y/i.test(v.model),rs=v.dream
 const href=rs?porsche:ev&&Number(v.year)<=2024?'https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/':suv&&v.year?'https://www.toyota.com/owners/warranty-owners-manuals/vehicle/4runner/'+encodeURIComponent(v.year):'https://www.nhtsa.gov/vehicle/'+[v.year,v.make,v.model].map(x=>encodeURIComponent(x.toUpperCase())).join('/')
 const shade=paint[v.color?.toLowerCase()]||'#7495a4',title=[v.year,v.make,v.model].filter(Boolean).join(' ')
 return <a className="bay" href={href} target="_blank" rel="noopener noreferrer" aria-label={'Explore '+title}>
 <small>{rs?'Dream Car':v.owner||'Saved Vehicle'}</small>
 <svg viewBox="0 0 260 145" aria-hidden="true">
 <defs>
 <linearGradient id={uid+'p'} x2="0" y2="1"><stop stopColor={shade}/><stop offset=".48" stopColor={shade}/><stop offset=".5" stopColor="#ffffff" stopOpacity=".3"/><stop offset=".56" stopColor={shade}/><stop offset="1" stopColor="#0e1725"/></linearGradient>
 <linearGradient id={uid+'g'} x2=".25" y2="1"><stop stopColor="#97c5ce"/><stop offset=".35" stopColor="#324852"/><stop offset="1" stopColor="#0b1925"/></linearGradient>
 </defs>
 <g stroke="#8199ab" opacity=".17">{[18,31,44,57,70,83,96].map(y=><path key={y} d={'M12 '+y+'h236'}/>)}</g>
 <path d="M14 104V8H246V104M0 104H260M31 104L0 140M229 104L260 140" stroke="#425161" strokeWidth="2" fill="none"/>
 <path className="bay-lamp" d="M81 9H179" stroke="#f4edc8" strokeWidth="3" strokeLinecap="round"/>
 <ellipse cx="129" cy="125" rx="111" ry="9" fill="#080e19"/>
 {rs&&<path d="M204 83L197 53H208L216 83M181 51H232V58H181Z" fill="#151721" stroke="#8995a7"/>}
 {suv&&<path d="M84 41V34H205V42" fill="none" stroke="#a4b5bc" strokeWidth="4"/>}
 <path d={suv?'M18 107V79Q20 70 64 66L89 40Q146 34 210 40L230 67 234 106 221 112H31Z':rs?'M13 112Q14 88 66 84L104 62Q132 49 160 59L213 81Q244 85 239 111L205 117H30Z':'M13 109L17 86Q25 76 62 71Q92 41 136 42Q170 40 214 69L236 73 240 105 223 114H30Z'} fill={'url(#'+uid+'p)'} stroke="#8a9cad" strokeWidth="1.6"/>
 <path d={suv?'M75 67L93 45H207L221 67Z':rs?'M80 83L108 65Q134 54 157 63L193 81Z':'M73 71Q115 23 205 69Z'} fill={'url(#'+uid+'g)'} stroke="#111c26" strokeWidth="2"/>
 <path d={rs?'M132 60L137 82V110M90 87H165L157 111H91':'M134 44V108M87 73V106H164L179 71M175 50L180 71'} fill="none" stroke="#111e2c" strokeWidth="1.5"/>
 <path d="M114 78H124M156 78H165" stroke="#b9d2d9" strokeWidth="2" strokeLinecap="round"/>
 <path d={rs?'M85 106H169':'M86 106H171'} stroke={rs?'#d65242':'#14212c'} strokeWidth="4"/>
 {rs&&<text x="111" y="102" fontSize="10" fontStyle="italic" fontWeight="900" fill="#d64839">GT3 RS</text>}
 <path d={suv?'M19 79H43V88H19Z':rs?'M22 97Q27 86 46 88L36 95Z':'M17 86L44 82 35 89Z'} fill="#fff7cb" className="bay-headlight"/>
 <path d={suv?'M219 70H230V91H221Z':'M212 82H235V87H221Z'} fill="#ee6252"/>
 {[60,198].map(x=><g key={x} transform={'translate('+x+' 106)'}>
 <circle r={suv?24:22} fill="#090f18" stroke="#42505b" strokeWidth="2"/><circle r="15" fill="#263340" stroke="#9daab6" strokeWidth="1.8"/>
 <path d="M7 -9Q15 0 7 8" stroke={rs?'#eb443a':'#aeb5b9'} strokeWidth="4" fill="none"/>
 {Array.from({length:rs?12:6},(_,i)=><path key={i} transform={'rotate('+i*(rs?30:60)+')'} d="M0 -3L-3 -14" stroke={suv?'#ccd6d8':'#6f8391'} strokeWidth={suv?4:2}/>)}
 <circle r="4" fill={rs?'#dfb560':'#a4bac3'}/></g>)}
 </svg>
 <strong>{title}</strong><span>{rs?'Explore the Engineering':suv||ev?'Open Owner’s Manual':'Explore Vehicle Information'}</span></a>
}
export function VisualGarage({vehicles}){
 const [open,toggle]=useState(false)
 return <><button type="button" className="garage-primary" aria-expanded={open} onClick={()=>toggle(!open)}>{open?'Close Garage View':'Visualize Garage'}</button>
 {open&&<div className="garage-bays">{[...vehicles,dream].map(car=><Bay key={car.id} v={car}/>)}</div>}</>
}

const experiments=[
 {name:'Regenerative Braking',question:'How much of a stop can you put back in the battery?',controls:[['Speed','mph',10,75,5,50],['Battery acceptance limit','kW',0,150,5,45]],calc:(v,p)=>{
 const kinetic=1000*(v*.44704)**2/3600,possible=kinetic*.8,recovered=Math.min(possible,p*1000*5/3600)
 return [['Returned to pack',recovered,kinetic,'Wh'],['Heat and other losses',kinetic-recovered,kinetic,'Wh']]
 },tryIt:'Set the limit to 15 kW, then double the speed from 30 to 60 mph. Why does the recovered energy stop growing?',why:'Doubling speed quadruples kinetic energy. A cold or nearly full battery can limit charging power. Over five seconds, 15 kW can return at most 20.8 Wh. This simplified upper bound assumes a 2,000 kg EV, 80% efficiency, and a fixed five-second stop.',link:regeneration},
 {name:'Wing & Drag',question:'What does a bigger rear wing cost on a straight?',controls:[['Speed','mph',30,150,5,70],['Wing setting','%',0,100,5,50]],calc:(s,a)=>{
 const v=s*.44704,q=.5*1.2*v*v
 return [['Downforce',q*(.3+a*.011),3900,'N'],['Power to overcome drag',q*(.6+a*.003)*v/1000,170,'kW']]
 },tryIt:'Compare 60 and 120 mph without changing the wing. Then flatten it and watch both readings.',why:'Air loads scale with speed squared. Power is force times speed, so drag power rises eightfold when speed doubles. Active aero lets a car trade cornering grip for lower drag. The example uses illustrative lift and drag areas, not Porsche telemetry.',link:porsche},
 {name:'Wheel Speed & Aliasing',question:'Can a faster wheel look slower to a computer?',controls:[['Wheel speed','rpm',60,1200,60,720],['Sampling rate','Hz',100,2400,100,800]],calc:(rpm,fs)=>{
 const hz=rpm*48/60
 return [['Sensor frequency',hz,1200,'Hz'],['Recorded frequency',Math.abs(hz-Math.round(hz/fs)*fs),1200,'Hz']]
 },tryIt:'At 720 rpm, compare 800 Hz sampling with 1,600 Hz. Watch the measured frequency jump while the wheel stays at the same speed.',why:'A 48-tooth ring generates 576 cycles per second at 720 rpm. Sample a sinusoidal signal at 800 Hz and it looks like 224 Hz. Sampling above twice the signal frequency avoids this ambiguity. This models a sampled waveform. Real controllers can also time individual edges.',link:sampling},
 {name:'Bad Ground',question:'Why can a connection pass a continuity check and still fail?',controls:[['Current','A',0,30,1,12],['Ground resistance','mΩ',0,250,5,100]],calc:(i,r)=>[['Voltage lost',i*r/1000,7.5,'V'],['Heat at connection',i*i*r/1000,225,'W']],tryIt:'Double the load from 12 to 24 A. Compare the voltage loss with the heat at the same connector.',why:'The drop is I × R, but the heating is I² × R. A meter drawing very little current may miss a fault that becomes obvious when a blower starts. This model holds current fixed for each reading.',link:power}
]
export function Experiments(){
 const [n,N]=useState(0),lab=experiments[n]
 return <section className="garage-card workshop"><h3>Two-Minute Experiments</h3>
 <div className="lab-picker">{experiments.map((x,i)=><button key={x.name} aria-pressed={i===n} onClick={()=>N(i)}>{x.name}</button>)}</div>
 <Experiment key={n} lab={lab}/></section>
}
function Experiment({lab}){
 const defaults=lab.controls.map(x=>x[5]),[values,set]=useState(defaults)
 return <><h4>{lab.question}</h4><p>{lab.tryIt}</p>
 <div className="garage-grid"><div>{lab.controls.map(([label,unit,min,max,step],i)=><label className="tuner" key={label}>{label} <strong>{values[i]} {unit}</strong><input type="range" aria-label={label} min={min} max={max} step={step} value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?+e.target.value:v))}/></label>)}</div>
 <div aria-live="polite">{lab.calc(...values).map(([label,v,max,u])=><div className="gauge" key={label}>{label} <strong>{v.toFixed(2)} {u}</strong><meter aria-label={label} min="0" max={max} value={v}/></div>)}</div></div>
 <details><summary>Why It Happens</summary><p>{lab.why}</p><a href={lab.link} target="_blank" rel="noreferrer">Read the Technical Reference</a></details><button onClick={()=>set(defaults)}>Reset Experiment</button></>
}
const cases=[
 ['A Quiet Descent','An EV slows less than usual when the driver lifts off.','The battery is at 99% after a freezing night.','The display shows reduced regeneration. Normal lift-off behavior returns as the pack warms and discharges.',['A failed wheel sensor','Limited battery charge acceptance','A loose drive belt'],1,'Regeneration needs somewhere to send energy. A cold, full pack has little headroom. Check the vehicle’s regen indicator and manual. A change in service braking is a separate safety concern.'],
 ['The Fading Fan','A blower runs slowly on high.','The supply side stays at 12.4 V under load.','The blower ground pin measures 2.1 V above battery negative with the fan running.',['High resistance in the ground path','An open fuse','A discharged battery'],0,'Only 10.3 V reaches the motor. The return path is using the missing 2.1 V. The loaded measurement isolates the path, but it cannot identify the exact connector.'],
 ['The Phantom Slowdown','A lab trace says a wheel slowed while a reference tachometer stayed steady.','The 48-tooth wheel is turning at 720 rpm.','A logger sampling at 800 Hz shows 224 Hz. At 1,600 Hz it shows 576 Hz.',['A slipping tire','A cracked sensor ring','Aliasing in the logger'],2,'The expected tone is 720 ÷ 60 × 48 = 576 Hz. At the lower sampling rate it folds to 800 − 576 = 224 Hz. Changing only the logger rate exposes the artifact.'],
 ['One Odd Wheel','One wheel-speed reading drops briefly once per revolution.','The other three readings agree. The gap repeats at the same wheel angle.','A recorded scope trace has one abnormally long interval between pulses at that angle.',['A local encoder or tone-ring defect','A weak 12 V supply','A different tire diameter'],0,'A different tire diameter creates a steady ratio error. A repeatable gap points to a local encoder or sensor-clearance problem. A technician should inspect the ring and signal before replacing a sensor.'],
 ['The Overnight Drain','A parked vehicle repeatedly needs a jump after two days.','The battery passes a capacity test, and charging voltage is normal.','A technician logs 0.45 A after the modules should be asleep. It falls to 0.025 A when an accessory is isolated.',['A slipping alternator belt','An accessory staying awake','An open starter circuit'],1,'The accessory branch accounts for 425 mA. Over 48 hours that consumes 20.4 Ah. The next question is why that branch stays awake after shutdown.'],
 ['Two Unrelated Codes','A pressure sensor and a position sensor both report low readings.','They share a 5 V reference, which measures 1.2 V on both branches.','In a simulated isolation test, removing one branch restores 5 V and the other sensor reads normally.',['Both sensors failed independently','A worn tire','One branch is pulling down the reference'],2,'One electrical fault can produce several codes. The result narrows the search to that branch and its wiring. It does not prove the sensor itself failed.']
]
export function Diagnosis(){
 const [n,N]=useState(0),[clues,C]=useState(1),[guess,G]=useState(null)
 const [title,a,b,c,opts,answer,why]=cases[n]
 const start=i=>{N(i);C(1);G(null)}
 return <section className="garage-card workshop"><small>CASE {n+1} OF {cases.length} · SIMULATION</small><h3>{title}</h3>
 <ol>{[a,b,c].slice(0,guess===null?clues:3).map(x=><li key={x}>{x}</li>)}</ol>
 {clues<3&&guess===null&&<button onClick={()=>C(clues+1)}>Reveal Next Clue</button>}
 <h4>Which explanation fits best?</h4>
 <div className="lab-picker">{opts.map((x,i)=><button key={x} disabled={guess!==null} aria-pressed={guess===i} onClick={()=>G(i)}>{x}</button>)}</div>
 {guess!==null&&<div role="status"><h4>{guess===answer?'You Got It':'Best Fit'} · {opts[answer]}</h4><p>{why}</p></div>}
 <button onClick={()=>start((n+1)%cases.length)}>Next Case</button>
 <p><small>Practice with fictional observations. For a real braking, steering, or high-voltage concern, stop safely and get qualified help.</small></p></section>
}
