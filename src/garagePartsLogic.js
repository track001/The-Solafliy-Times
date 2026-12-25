export const guides={
 'No start / charging':{category:'Electrical',question:'What happens when you try to start?',choices:['No crank','Clicking only','Slow crank','Cranks normally, no start','Starts then stalls'],checks:['Note whether the dash lights dim and whether the engine actually turns.','If safe, have the 12V battery and charging system tested. A weak battery is not proof the alternator failed.','Record any codes and confirm the failed circuit using the factory procedure.'],causes:'12V battery, terminals, starter circuit, charging system, fuel or ignition issues.'},
 'Check engine / rough running':{category:'Engine',question:'When is it most noticeable?',choices:['Cold start','Warm idle','Under acceleration','All the time','Warning light only'],checks:['Record the exact warning and whether it flashes; stop safely if it flashes or the engine runs severely rough.','Read stored codes and freeze-frame data without clearing them.','Compare the symptoms with manufacturer diagnostic steps; a trouble code is not a failed-part verdict.'],causes:'Ignition, air leaks, fuel delivery, sensor circuits, or mechanical faults.'},
 'Door / body / window':{category:'Body & interior',question:'What is not working?',choices:['Physical damage','Window will not move','Lock / latch','Mirror','Noise or water leak','Cosmetic trim'],checks:['Identify driver/passenger side and front/rear position. Note if the problem is physical or electrical.','Confirm exact donor generation, body style, connectors, options and OEM number.','Inspect fit, rust, corrosion and damage; check whether the part is complete. Door intrusion beams and side airbags need professional inspection.'],causes:'Switch, wiring, regulator, motor, latch, hinge, seals, or damaged panel.',parts:['Door (no mirror)','Door hatchback with glass','Door handle outside','Door lock actuator','Window regulator','Window regulator with motor','Side mirror (power)','Side mirror (manual)','Fender (bare)','Hood']},
 'Heat / A/C':{category:'HVAC',question:'What changes when the controls are used?',choices:['No airflow','Airflow but not cold','Airflow but not warm','Only some speeds','Intermittent'],checks:['Record fan speed, temperature, and whether the issue affects every vent.','Look up the factory HVAC diagnostic procedure and relevant fuses.','Have refrigerant and pressure work done by a qualified technician.'],causes:'Blower circuit, cabin filter, blend door actuator, refrigerant leak, or compressor control.'},
 'Overheating / leak':{category:'Engine',question:'What do you see?',choices:['Temperature warning','Coolant smell','Visible leak','Overheats at idle','Overheats while driving'],checks:['Stop safely and switch off if overheating; do not open a hot cooling system.','When safe, record the warning, location of any puddle, and when it started.','Use factory cooling-system diagnosis or arrange a qualified inspection.'],causes:'Coolant leak, fan circuit, thermostat, radiator or pump.'},
 'Brakes / steering / suspension':{category:'Brakes',question:'What is the symptom?',choices:['Weak braking','Pulling','Grinding','Vibration','Loose steering','Clunking'],checks:['Do not drive with compromised braking or steering; arrange professional inspection or towing.','Record warning lights and noises without deliberately reproducing unsafe symptoms.','Use manufacturer specifications and qualified inspection before choosing replacement parts.'],causes:'Wear, wheel/tire faults, hydraulic faults, alignment, suspension or steering faults.',critical:true},
 'Electrical / hybrid / EV':{category:'Electrical',question:'Which system is affected?',choices:['12V accessories','Lighting','Warning message','EV charging','High-voltage warning'],checks:['Record the warning and affected accessories.','Consult the exact manufacturer procedure for the system.','Do not touch orange cables or high-voltage components; refer high-voltage faults to a qualified technician.'],causes:'12V supply, fuse or circuit faults, module communication, charging or high-voltage faults.',critical:true},
 'Maintenance / other':{category:'Maintenance',question:'What are you planning?',choices:['Scheduled service','Fluid or filter','Noise','Inspection','Known part replacement','Other'],checks:['Find the manual and schedule for the exact vehicle and mileage.','Identify the specification or evidence before ordering.','Confirm quantity, fit, warranty and the proper service procedure.'],causes:'Normal wear, overdue maintenance, or a symptom requiring additional diagnosis.'}
};
export const yardPrices={
 'Door (no mirror)':[69.99,10], 'Door hatchback with glass':[89.99,10], 'Door handle outside':[14.99,0], 'Door lock actuator':[17.99,0],
 'Window regulator':[21.99,3], 'Window regulator with motor':[34.99,5], 'Side mirror (power)':[27.99,2], 'Side mirror (manual)':[19.99,2],
 'Fender (bare)':[44.99,5], 'Hood':[59.99,7], 'Grille (large)':[29.99,0], 'Grille (small)':[21.99,0]
};
export const providers=[
 {id:'autozone',name:'AutoZone',area:'New / remanufactured',url:'https://www.autozone.com/',detail:'Preferred starting point. Add your exact vehicle, check stock at your store and compare warranty.',extra:'https://www.autozone.com/lp/fix-finder',extraLabel:'Free Fix Finder'},
 {id:'rockauto',name:'RockAuto',area:'New / remanufactured',url:'https://www.rockauto.com/en/catalog/',detail:'Compare exact vehicle and part number, shipping, core charges and warranty. Prices are verified on the retailer site, not estimated here.'},
 {id:'springs',name:'U-Pull-&-Pay',area:'Colorado Springs',region:'springs',url:'https://www.upullandpay.com/locations/colorado/colorado-springs/',price:'https://www.upullandpay.com/used-auto-parts/parts-pricing/',detail:'Search donor cars, row locations and interchangeable parts. Select Colorado Springs on price list. 3745 S US Highway 85-87.',phone:'7193925900'},
 {id:'littleton',name:'Littleton U-Pull-It',area:'Littleton',region:'denver',url:'https://littletonupullit.com/vehicle-inventory',price:'https://littletonupullit.com/auto-part-prices',detail:'Search by year, make and model or use the yard’s VIN search. 8571 US-85.',phone:'3037911380'},
 {id:'pyp',name:'Pick Your Part',area:'Denver',region:'denver',url:'https://www.pyp.com/locations/co/denver/1355-w-52nd-ave',detail:'Check current vehicles and local price list at the Denver yard.'},
 {id:'carpart',name:'Car-Part.com',area:'Recycler network',url:'https://www.car-part.com/mobile/',detail:'Find actual recycler listings by vehicle, part and ZIP; compare distance, price and condition.'}
];
export const moneyFormat=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n);
const amount=x=>x!==''&&x!=null&&Number.isFinite(Number(x))&&Number(x)>=0?Math.round(Number(x)*100):null;
export function compareQuotes(newPrice,usedPrice,usedCore,extras){
 const a=amount(newPrice),b=amount(usedPrice),c=amount(usedCore||'0'),d=amount(extras||'0');
 if([a,b,c,d].some(x=>x===null))return null;
 const total=b+c+d,diff=a-total;
 return {newTotal:a/100,usedTotal:total/100,savings:diff/100,percent:a?Math.round(diff/a*100):null};
}
export const searchPhrase=(v,p,side,number)=>[v.year,v.make,v.model,v.trim,p,side,number].map(x=>String(x||'').trim()).filter(Boolean).join(' ');
export const safetyCritical=(guide,part)=>!!guides[guide]?.critical||/\b(brake|steering|airbag|seat\s*belt|high.voltage|traction battery|fuel pump|tire|tyre|ball joint|tie rod)\b/i.test(part||'');
export const quoteNote=(draft)=>[
 draft.guide&&'Diagnosis: '+draft.guide,draft.observation&&'Observed: '+draft.observation,draft.evidence&&'Evidence: '+draft.evidence,
 draft.side&&'Position: '+draft.side,draft.partNumber&&'OEM / part number: '+draft.partNumber,
 draft.quoteNew!==''&&draft.quoteNew!=null&&'AutoZone / retail total: $'+draft.quoteNew,
 draft.quoteUsed!==''&&draft.quoteUsed!=null&&'Recycler quote: $'+draft.quoteUsed+'; core $'+(draft.core||0)+'; extra costs $'+(draft.extras||0),
 draft.donor&&'Donor / yard / row / stock reference: '+draft.donor,
 draft.quoteSource&&'Price source: '+draft.quoteSource
].filter(Boolean).join('\n');
