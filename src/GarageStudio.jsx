import React,{useId,useState} from 'react'
import './garageStudio.css'
import {vehicleProfile} from './garageLogic.js'

const porsche='https://newsroom.porsche.com/en/2022/products/porsche-911-gt3-rs-world-premiere-29177.html'
const regeneration='https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/GUID-3DFFB071-C0F6-474D-8A45-17BE1A006365.html'
const power='https://www.fluke.com/en-us/learn/blog/automotive/electrical-automotive-troubleshooting'
const sampling='https://www.analog.com/en/resources/glossary/aliasing.html'
const paint={black:'#080a0d',silver:'#ced6db',red:'#cb4745',blue:'#438bce',white:'#f8f3e5',green:'#488674',gray:'#858b94',grey:'#858b94',yellow:'#edbc49',orange:'#cb782f',brown:'#795540',beige:'#d8c7ab',gold:'#bc9757',purple:'#73529c',maroon:'#6b2538',navy:'#172d51',charcoal:'#363f46'}
const dream={id:'dream',make:'Porsche',model:'911 GT3 RS',color:'Black',body:'Coupe / sports car',dream:true}
function Bay({v}){
 const uid=useId().replace(/:/g,''),body=vehicleProfile(v).body,suv=body==='SUV',crossover=body==='Compact SUV',truck=body==='Pickup truck',cyber=body==='Cybertruck',compact=body==='Compact car'||body==='Hatchback',ev=/model y/i.test(v.model),rs=v.dream
 const href=rs?porsche:ev&&Number(v.year)<=2024?'https://www.tesla.com/ownersmanual/2020_2024_modely/en_us/':/4runner/i.test(v.model)&&v.year?'https://www.toyota.com/owners/warranty-owners-manuals/vehicle/4runner/'+encodeURIComponent(v.year):'https://www.nhtsa.gov/vehicle/'+[v.year,v.make,v.model].map(x=>encodeURIComponent(x.toUpperCase())).join('/')
 const shade=paint[v.color?.toLowerCase()]||'#7495a4',title=[v.year,v.make,v.model].filter(Boolean).join(' ')
 return <a className="bay" data-paint={v.color||'Unknown'} data-body={body||'Unknown'} href={href} target="_blank" rel="noopener noreferrer" aria-label={'Explore '+title}>
 <small>{rs?'Dream Car':v.owner||'Saved Vehicle'}</small>
 <svg viewBox="0 0 260 145" aria-hidden="true">
 <defs>
 <linearGradient id={uid+'p'} x2="0" y2="1"><stop stopColor={shade}/><stop offset=".48" stopColor={shade}/><stop offset=".5" stopColor={rs?'#141820':'#ffffff'} stopOpacity={rs?'.12':'.3'}/><stop offset=".56" stopColor={shade}/><stop offset="1" stopColor="#0e1725"/></linearGradient>
 <linearGradient id={uid+'g'} x2=".25" y2="1"><stop stopColor="#97c5ce"/><stop offset=".35" stopColor="#324852"/><stop offset="1" stopColor="#0b1925"/></linearGradient>
 </defs>
 <g stroke="#8199ab" opacity=".17">{[18,31,44,57,70,83,96].map(y=><path key={y} d={'M12 '+y+'h236'}/>)}</g>
 <path d="M14 104V8H246V104M0 104H260M31 104L0 140M229 104L260 140" stroke="#425161" strokeWidth="2" fill="none"/>
 <path className="bay-lamp" d="M81 9H179" stroke="#f4edc8" strokeWidth="3" strokeLinecap="round"/>
 <ellipse cx="129" cy="125" rx="111" ry="9" fill="#080e19"/>
 {rs&&<path d="M204 83L197 53H208L216 83M181 51H232V58H181Z" fill="#151721" stroke="#8995a7"/>}
 {suv&&<path d="M84 41V34H205V42" fill="none" stroke="#a4b5bc" strokeWidth="4"/>}
 <path d={cyber?'M12 108L20 81L112 38L233 70L244 103L225 114H30Z':truck?'M13 108V78L67 75L90 42H153L175 73H239V109L222 114H29Z':crossover?'M17 108Q14 86 36 79L66 70Q97 39 132 40Q169 36 204 62L229 76Q244 84 240 105L223 114H30Z':compact?'M20 108V79Q39 70 63 68L90 43H158L209 73L228 83V109L213 114H35Z':suv?'M18 107V79Q20 70 64 66L89 40Q146 34 210 40L230 67 234 106 221 112H31Z':rs?'M13 112Q14 88 66 84L104 62Q132 49 160 59L213 81Q244 85 239 111L205 117H30Z':'M13 109L17 86Q25 76 62 71Q92 41 136 42Q170 40 214 69L236 73 240 105 223 114H30Z'} fill={'url(#'+uid+'p)'} stroke="#8a9cad" strokeWidth="1.6"/>
 <path d={cyber?'M62 76L113 43L193 65L199 76Z':truck?'M78 72L93 47H150L168 72Z':crossover?'M76 70Q104 43 134 45Q165 42 199 66L206 71Z':compact?'M70 70L94 49H155L193 70Z':suv?'M75 67L93 45H207L221 67Z':rs?'M80 83L108 65Q134 54 157 63L193 81Z':'M73 71Q115 23 205 69Z'} fill={'url(#'+uid+'g)'} stroke="#111c26" strokeWidth="2"/>
 <path d={rs?'M132 60L137 82V110M90 87H165L157 111H91':'M134 44V108M87 73V106H164L179 71M175 50L180 71'} fill="none" stroke="#111e2c" strokeWidth="1.5"/>
 <path d="M114 78H124M156 78H165" stroke="#b9d2d9" strokeWidth="2" strokeLinecap="round"/>
 <path d={rs?'M85 106H169':'M86 106H171'} stroke={rs?'#06080a':'#14212c'} strokeWidth="4"/>
 {rs&&<text x="111" y="102" fontSize="10" fontStyle="italic" fontWeight="900" fill="#aeb4be">GT3 RS</text>}
 <path d={suv?'M19 79H43V88H19Z':rs?'M22 97Q27 86 46 88L36 95Z':'M17 86L44 82 35 89Z'} fill="#fff7cb" className="bay-headlight"/>
 <path d={suv?'M219 70H230V91H221Z':'M212 82H235V87H221Z'} fill="#ee6252"/>
 {[60,198].map(x=><g key={x} transform={'translate('+x+' 106)'}>
 <circle r={suv?24:22} fill="#090f18" stroke="#42505b" strokeWidth="2"/><circle r="15" fill="#263340" stroke="#9daab6" strokeWidth="1.8"/>
 <path d="M7 -9Q15 0 7 8" stroke={rs?'#252a30':'#aeb5b9'} strokeWidth="4" fill="none"/>
 {Array.from({length:rs?12:6},(_,i)=><path key={i} transform={'rotate('+i*(rs?30:60)+')'} d="M0 -3L-3 -14" stroke={suv?'#ccd6d8':'#6f8391'} strokeWidth={suv?4:2}/>)}
 <circle r="4" fill={rs?'#30343a':'#a4bac3'}/></g>)}
 </svg>
 <strong>{title}</strong><span>{rs?'Explore the Engineering':suv||ev?'Open Owner’s Manual':'Explore Vehicle Information'}</span></a>
}
export function VehicleIcon({car}){
 const body=vehicleProfile(car).body,shade=paint[car.color?.toLowerCase()]||'#849aa7';
 const shapes={'SUV':'M5 24V15L13 7H33L44 16V24Z','Compact SUV':'M4 24V18Q5 15 13 14Q20 6 28 7Q34 7 41 15L46 18V24Z','Pickup truck':'M3 24V15L10 8H25L32 16H46V24Z','Cybertruck':'M3 24L5 17L23 6L46 16V24Z','Compact car':'M5 24V16L16 8H30L42 17V24Z','Hatchback':'M5 24V15L15 7H32L42 17V24Z','Coupe / sports car':'M3 24L8 18L22 10L34 13L46 20V24Z','Van':'M4 24V7H32L45 16V24Z'};
 return <svg viewBox="0 0 50 32" className="garage-vehicle-icon" role="img" aria-label={(car.color||'Unspecified paint')+' '+(body||'vehicle')}><path d={shapes[body]||'M3 24V17L12 15L20 8H31L41 16L46 18V24Z'} fill={shade} stroke="#b4c6d4" strokeWidth="1.4"/>{body==='Compact SUV'&&<path d="M15 14Q21 8 28 9Q33 9 38 14Z" fill="#233949" stroke="#a6b8c5" strokeWidth=".6"/>}<circle cx="13" cy="24" r="5" fill="#0b1018" stroke="#b4c6d4"/><circle cx="37" cy="24" r="5" fill="#0b1018" stroke="#b4c6d4"/></svg>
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
const categories=[
 ['all','All labs'],['A1','A1 Engine repair'],['A2','A2 Automatic transmission'],['A3','A3 Manual drivetrain'],['A4','A4 Suspension & steering'],['A5','A5 Brakes'],['A6','A6 Electrical & electronics'],['A7','A7 Heating & A/C'],['A8','A8 Engine performance'],['A9','A9 Diesel engines'],['EV','Hybrid & EV']
];
const ase='https://ase.com/tests/a1-a9/';
const extraLabs=[
 {area:'A1',name:'Compression Ratio',question:'How does chamber size change compression ratio?',controls:[['Swept volume','cc',300,700,50,500],['Clearance volume','cc',40,100,5,50]],calc:(s,c)=>[['Compression ratio',(s+c)/c,20,':1']],tryIt:'Keep the swept volume constant and vary clearance volume.',why:'Compression ratio is total cylinder volume at bottom dead center divided by clearance volume at top dead center. It is geometric, not the same as measured compression pressure.',quiz:['If clearance volume increases, what happens to compression ratio?',['It increases','It decreases','It stays fixed'],1],diagram:['Piston travel','Clearance chamber','Compression ratio']},
 {area:'A2',name:'Automatic Gear Ratios',question:'What does a lower gear do to wheel torque?',controls:[['Input torque','Nm',100,400,25,200],['Gear ratio',':1',1,4,.25,3]],calc:(t,r)=>[['Ideal output torque',t*r,1600,'Nm'],['Output speed at 2400 rpm',2400/r,2400,'rpm']],tryIt:'Compare first gear to direct drive.',why:'A reduction gear trades rotational speed for torque. Ignoring losses, power is conserved. Real transmissions add converter behavior and efficiency losses.',quiz:['Why is launch torque higher in a reduction gear?',['Energy is created','Output speed is traded for torque','The engine doubles its displacement'],1],diagram:['Engine input','Reduction gear','Output shaft']},
 {area:'A3',name:'Final Drive & Wheel Speed',question:'How does differential gearing affect road speed?',controls:[['Driveshaft speed','rpm',500,4000,100,2000],['Final-drive ratio',':1',2.5,5,.1,4]],calc:(n,r)=>[['Wheel speed',n/r,1600,'rpm'],['Ideal torque multiplier',r,5,':1']],tryIt:'Raise the axle ratio at a fixed driveshaft speed.',why:'A larger final-drive ratio reduces wheel speed while multiplying torque. A differential also permits unequal wheel speeds in a turn. This is a straight-line idealization.',quiz:['With the same shaft speed, a larger ratio makes the wheels…',['Spin slower','Spin faster','Remain unchanged'],0],diagram:['Driveshaft','Ring & pinion','Axle shafts']},
 {area:'A4',name:'Camber & Tire Contact',question:'What happens to tire-edge height as camber changes?',controls:[['Camber magnitude','degrees',0,5,.25,2],['Tire tread width','mm',150,300,10,220]],calc:(a,w)=>[['Geometric edge height difference',w*Math.sin(a*Math.PI/180),30,'mm']],tryIt:'Increase camber from zero and compare narrow and wide treads.',why:'Camber is wheel tilt viewed from the front. A rigid tread tilted by angle θ has a height difference of width × sin θ. Actual contact depends on tire deformation, load, and suspension geometry. Toe and caster are separate alignment angles.',quiz:['What does camber describe?',['Wheel tilt viewed from front','Wheel angle viewed from above','Steering axis tilt viewed from side'],0],diagram:['Wheel tilt','Tread width','Road surface']},
 {area:'A5',name:'Hydraulic Brake Force',question:'How does piston area amplify brake force?',controls:[['Master piston force','N',100,600,50,300],['Caliper area ratio',':1',1,6,.5,4]],calc:(f,r)=>[['Ideal caliper piston force',f*r,3600,'N']],tryIt:'Double the area ratio while holding input force fixed.',why:'Pascal’s principle transmits pressure through the fluid. Force equals pressure times piston area. More piston area increases force, but requires more fluid displacement. Actual braking also depends on leverage, friction, and control systems.',quiz:['Why is a larger caliper piston stronger at the same pressure?',['It makes more pressure','It has more area','It creates friction in the fluid'],1],diagram:['Master cylinder','Hydraulic line','Caliper piston']},
 {area:'A7',name:'Cabin A/C Heat Transfer',question:'How much sensible heat can moving air remove?',controls:[['Air mass flow','kg/s',.05,.3,.05,.15],['Temperature drop','°C',2,20,1,10]],calc:(m,t)=>[['Sensible cooling',m*1.005*t,6.1,'kW']],tryIt:'Increase airflow while keeping the temperature drop fixed.',why:'Sensible heat removal equals mass flow × specific heat × temperature difference. Evaporator refrigerant absorbs heat; condenser rejects it outdoors. Humidity removal, compressor work, and refrigerant pressures are not included.',quiz:['Where does refrigerant absorb cabin heat?',['Condenser','Evaporator','Compressor'],1],diagram:['Cabin air','Evaporator','Cooler air']},
 {area:'A8',name:'Fuel Trim',question:'What does positive fuel trim tell you?',controls:[['Base fuel pulse','ms',2,8,.5,4],['Fuel trim','%',-20,25,5,15]],calc:(p,t)=>[['Corrected pulse',p*(1+t/100),10,'ms']],tryIt:'Move fuel trim from negative to positive.',why:'Positive trim means the controller is adding fuel relative to its base calculation. This could reflect unmetered air, fuel delivery, or sensor errors. A trim reading alone is not proof of a failed part.',quiz:['A positive trim means the controller is…',['Removing fuel','Adding fuel','Disabling oxygen sensing'],1],diagram:['Base calculation','Feedback correction','Injector command']},
 {area:'A9',name:'Diesel Compression Heating',question:'Why does compressing air raise its temperature?',controls:[['Inlet temperature','K',280,320,5,300],['Compression ratio',':1',12,22,1,18]],calc:(t,r)=>[['Ideal final air temperature',t*Math.pow(r,.4),1150,'K']],tryIt:'Adjust compression ratio while holding inlet temperature fixed.',why:'In an ideal adiabatic model, T2 = T1 × ratio^(γ−1) with γ≈1.4 for air. Compression raises temperature, enabling compression ignition. Real engines exchange heat and have variable gas properties.',quiz:['What ignites fuel in a conventional diesel engine?',['A spark plug each cycle','Heat from compressed air','A cold intake manifold'],1],diagram:['Intake air','Compression','Hot air']}
].map(x=>({...x,link:x.area==='A9'?'https://afdc.energy.gov/vehicles/how-do-diesel-cars-work':ase}));
experiments[0].area='EV';experiments[0].quiz=['With a cold, full battery, what limits regeneration?',['Charge acceptance','Tire tread depth','Gear selection alone'],0];
experiments[1].area='A4';experiments[1].quiz=['If speed doubles at the same wing setting, ideal aerodynamic force changes by…',['2×','4×','8×'],1];
experiments[2].area='A6';experiments[2].quiz=['Which reduces aliasing for a fixed signal?',['Lower sampling rate','Adequately higher sampling rate','A hotter sensor'],1];
experiments[3].area='A6';experiments[3].quiz=['Doubling current through the same resistance changes heat by…',['2×','4×','No change'],1];
const allLabs=[...experiments,...extraLabs];
function LabQuiz({lab}){const [answer,set]=useState(null);if(!lab.quiz)return null;const [q,opts,correct]=lab.quiz;return <div className="garage-quiz"><h4>{q}</h4><div className="lab-picker">{opts.map((x,i)=><button type="button" key={x} aria-pressed={answer===i} onClick={()=>set(i)}>{x}</button>)}</div>{answer!==null&&<div role="status"><strong>{answer===correct?'Correct':'Best answer'}: {opts[correct]}</strong><p>{lab.why}</p></div>}</div>}
function SystemDiagram({lab,values}){if(!lab.diagram)return null;const result=lab.calc(...values)[0];return <svg className="garage-system-diagram" viewBox="0 0 360 130" role="img" aria-label={lab.diagram.join(', ')+', '+result[0]+': '+result[1].toFixed(2)+' '+result[3]}><path d="M110 52H130M230 52H250" stroke="#91ddd6" strokeWidth="3"/>{lab.diagram.map((part,i)=><g key={part} transform={'translate('+(10+i*120)+' 16)'}><rect width="100" height="72" rx="10" fill="#172a3a" stroke="#8baeb9"/><text x="50" y="30" textAnchor="middle" fill="#f0ddae" fontSize="10">{part}</text>{i===2&&<text x="50" y="50" textAnchor="middle" fill="#b7eadc" fontWeight="bold" fontSize="12">{result[1].toFixed(1)} {result[3]}</text>}</g>)}<rect x="10" y="104" width="340" height="7" rx="3" fill="#233749"/><rect x="10" y="104" width={340*Math.min(1,Math.abs(result[1]/result[2]))} height="7" rx="3" fill="#91ddd6"/></svg>}
export function Experiments(){
 const [n,N]=useState(0),[area,A]=useState('all'),lab=allLabs[n]
 return <section className="garage-card workshop"><h3>Automotive Systems Lab</h3><p>Choose a professional ASE subject area, explore a model, and test your understanding. These are simplified educational simulations, not certified repair procedures.</p><a href={ase} target="_blank" rel="noreferrer">ASE automobile and light truck certification topics</a><div className="lab-picker" aria-label="Automotive lab categories">{categories.map(([id,title])=><button type="button" key={id} aria-pressed={area===id} onClick={()=>{A(id);N(id==='all'?0:allLabs.findIndex(x=>x.area===id))}}>{title}</button>)}</div>
 <div className="lab-picker">{allLabs.map((x,i)=>area==='all'||area===x.area?<button key={x.name} aria-pressed={i===n} onClick={()=>N(i)}>{x.name}</button>:null)}</div>
 <Experiment key={n} lab={lab}/></section>
}
function Experiment({lab}){
 const defaults=lab.controls.map(x=>x[5]),[values,set]=useState(defaults)
 return <><h4>{lab.question}</h4><p>{lab.tryIt}</p><SystemDiagram lab={lab} values={values}/>
 <div className="garage-grid"><div>{lab.controls.map(([label,unit,min,max,step],i)=><label className="tuner" key={label}>{label} <strong>{values[i]} {unit}</strong><input type="range" aria-label={label} min={min} max={max} step={step} value={values[i]} onChange={e=>set(values.map((v,j)=>j===i?+e.target.value:v))}/></label>)}</div>
 <div aria-live="polite">{lab.calc(...values).map(([label,v,max,u])=><div className="gauge" key={label}>{label} <strong>{v.toFixed(2)} {u}</strong><meter aria-label={label} min="0" max={max} value={v}/></div>)}</div></div>
 <details open><summary>Why It Happens</summary><p>{lab.why}</p><a href={lab.link} target="_blank" rel="noreferrer">Read the Technical Reference</a></details><LabQuiz lab={lab}/><button onClick={()=>set(defaults)}>Reset Experiment</button></>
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
