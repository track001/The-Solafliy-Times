// Public station order: CTA Blue Line route diagram, checked 2026-12-21.
// The memory pictures are original study cues, not descriptions of stations.
const blueLineStops=[
 ['ohare',"O’Hare",'A giant rabbit pilots an airplane.','airport',["ohare","ord","o hare"]],
 ['rosemont','Rosemont','A mountain covered with enormous roses.'],
 ['cumberland','Cumberland','Cucumbers wearing a sash of land like a belt.'],
 ['harlem-north','Harlem','A jazz trumpet plays beneath a model airplane.','O’Hare branch'],
 ['jefferson-park','Jefferson Park','A president sits on a park bench writing a declaration.'],
 ['montrose','Montrose','A mountaineer named Monty paints his snowy tent rose-pink.'],
 ['irving-park','Irving Park','A wizard named Irving reads on a park bench.'],
 ['addison','Addison','A calculator adds a glowing sun to a number.'],
 ['belmont','Belmont','A bell rings on a mountain summit.'],
 ['logan-square','Logan Square','A lumberjack balances a log inside a perfect square.'],
 ['california','California','A surfboard rides a wave of oranges under the sun.'],
 ['western-north','Western','A cowboy lassos an airplane.','O’Hare branch'],
 ['damen','Damen','A knight greets a grand lady in shining armor.'],
 ['division','Division','A giant division sign slices a pizza into equal pieces.'],
 ['chicago','Chicago','A miniature Chicago skyline stands on a deep-dish pizza.'],
 ['grand','Grand','A grand piano rolls onto an enormous stage.'],
 ['clark-lake','Clark/Lake','A caped reporter dives into a lake.','',["clark lake","clark and lake"]],
 ['washington','Washington','A president washes a giant ton of laundry.'],
 ['monroe','Monroe','A movie star rows a little boat across the screen.'],
 ['jackson','Jackson','A performer moonwalks across a huge jack.'],
 ['lasalle','LaSalle','A French explorer sails through a grand hall.','',["la salle"]],
 ['clinton','Clinton','A tiny clinking bell rings inside a tin can.'],
 ['uic-halsted','UIC-Halsted','University students carry a halved loaf across campus.','',["uic","halsted","uic halsted"]],
 ['racine','Racine','Race cars speed around a neon sign.'],
 ['illinois-medical','Illinois Medical District','A doctor checks the heartbeat of a giant Illinois-shaped map.','',["imd","illinois medical","medical district"]],
 ['western-west','Western','A cowboy lassos an oak tree.','Forest Park branch'],
 ['kedzie-homan','Kedzie-Homan','A kid in pajamas waves from a little home.','',["kedzie homan"]],
 ['pulaski','Pulaski','A skier pulls an impossibly long rope uphill.'],
 ['cicero','Cicero','An ancient Roman orator gives a speech to a crowd of cyclists.'],
 ['austin','Austin','A musician in cowboy boots strums a giant guitar.'],
 ['oak-park','Oak Park','A giant oak tree grows right through a park bench.'],
 ['harlem-west','Harlem','A jazz trumpet plays beneath a huge oak tree.','Forest Park branch'],
 ['forest-park','Forest Park','A whole forest sprouts around a park bench.'],
];
const singaporeStops=[
 ['changi','Changi Airport','A golden airport waterfall splashes onto a suitcase.','CG2',['changi','sin','cg2']],
 ['expo','Expo','A giant exhibition tent unfolds from a train.','CG1',['cg1']],
 ['tanah-merah','Tanah Merah','A red clay mountain wears a conductor hat.','EW4 · Transfer',['ew4']],
 ['bedok','Bedok','A bed rides a skateboard off a dock.','EW5',['ew5']],
 ['kembangan','Kembangan','A kettle blooms into a huge flower.','EW6',['ew6']],
 ['eunos','Eunos','A unicorn balances a glowing number one.','EW7',['ew7']],
 ['paya-lebar','Paya Lebar','A papaya lifts an enormous barbell.','EW8',['ew8']],
 ['aljunied','Aljunied','A giant jar of jelly marches past a lion.','EW9',['ew9']],
 ['kallang','Kallang','A cow rings a colossal bell.','EW10',['ew10']],
 ['lavender','Lavender','A train erupts in purple lavender flowers.','EW11',['ew11']],
 ['bugis','Bugis','A beetle juggles shopping bags.','EW12',['ew12']],
 ['city-hall','City Hall','A miniature city rests inside a grand hall.','EW13',['ew13']],
 ['raffles-place','Raffles Place','A raffle ticket grows into a skyscraper.','EW14',['ew14']],
 ['tanjong-pagar','Tanjong Pagar','A tangy orange paints a garden fence.','EW15',['ew15']],
 ['outram-park','Outram Park','A ram wearing an outdoor jacket leaps over a park bench.','EW16',['ew16']],
 ['tiong-bahru','Tiong Bahru','A singing tiger balances a fresh bun.','EW17',['ew17']],
 ['redhill','Redhill','A bright red hill rolls like a ball.','EW18',['ew18']],
 ['queenstown','Queenstown','A queen builds a tiny town from crowns.','EW19',['ew19']],
 ['commonwealth','Commonwealth','A crowd shares one giant treasure chest.','EW20',['ew20']],
 ['buona-vista','Buona Vista','An enormous telescope reveals a beautiful vista.','EW21',['ew21']],
 ['dover','Dover','A dove sails over a waterfall.','EW22',['ew22']],
 ['clementi','Clementi','A clementine orange wears a tiny crown.','EW23',['ew23']],
 ['jurong-east','Jurong East','A jumping dragon points east with a compass.','EW24',['ew24']],
 ['chinese-garden','Chinese Garden','Paper lanterns bloom like flowers in a garden.','EW25',['ew25']],
 ['lakeside','Lakeside','A giant teacup floats beside a lake.','EW26',['ew26']],
 ['boon-lay','Boon Lay','A balloon lays a giant golden egg.','EW27',['ew27']],
 ['pioneer','Pioneer','A pioneer plants a flag on a mountain of books.','EW28',['ew28']],
 ['joo-koon','Joo Koon','A juice carton wears a raccoon mask.','EW29',['ew29']],
 ['gul-circle','Gul Circle','A gull flies in a perfect glowing circle.','EW30',['ew30']],
 ['tuas-crescent','Tuas Crescent','Two giant hands hold a crescent moon.','EW31',['ew31']],
 ['tuas-west-road','Tuas West Road','Twin towers roll west along a road.','EW32',['ew32']],
 ['tuas-link','Tuas Link','Two enormous chain links snap together.','EW33',['ew33']],
];
const seattleStops=[
 ['lynnwood','Lynnwood City Center','A lynx builds a wooden city.','',['lynnwood']],
 ['mountlake-terrace','Mountlake Terrace','A mountain floats on a lake beside a terrace.'],
 ['shoreline-north','Shoreline North/185th','A north-pointing compass lands on the shore beside 185 flags.','',['shoreline north','185th']],
 ['shoreline-south','Shoreline South/148th','A south-pointing compass lands on the shore beside 148 shells.','',['shoreline south','148th']],
 ['pinehurst','Pinehurst','A pine tree bursts through a little house.'],
 ['northgate','Northgate','A massive gate opens toward the North Star.'],
 ['roosevelt','Roosevelt','A teddy bear carries a rose-covered velvet cape.'],
 ['u-district','U District','A giant letter U sits in a college lecture hall.','',['university district']],
 ['uw','University of Washington','A husky reads a giant university textbook.','',['uw','univ of washington','university washington']],
 ['capitol-hill','Capitol Hill','A capitol dome rolls up a steep hill.'],
 ['westlake','Westlake','A sunset sinks into a western lake.'],
 ['symphony','Symphony','A conductor conducts a train orchestra.'],
 ['pioneer-square','Pioneer Square','A pioneer stands inside a glowing square.'],
 ['international-district','International District/Chinatown','A globe wears a red lantern necklace.','',['international district','chinatown','int l dist chinatown','intl district chinatown']],
 ['stadium','Stadium','A football stadium rolls on train wheels.'],
 ['sodo','SODO','A giant soda can dances with a train.','',['so do']],
 ['beacon-hill','Beacon Hill','A lighthouse shines from the top of a hill.'],
 ['mount-baker','Mount Baker','A baker frosts a mountain like a cake.'],
 ['columbia-city','Columbia City','A space shuttle lands in a miniature city.'],
 ['othello','Othello','A chess-like disc board flips into a stage play.'],
 ['rainier-beach','Rainier Beach','Snowy Mount Rainier rests on a sunny beach.'],
 ['tukwila','Tukwila International Boulevard','A toucan drives down a boulevard lined with flags.','',['tukwila','tukwila intl blvd','tukwila int l blvd']],
 ['seatac','SeaTac/Airport','An enormous sea otter taxis a plane across the runway.','airport',['seatac','sea tac','airport','sea']],
 ['angle-lake','Angle Lake','A protractor draws an angle on a lake.'],
 ['kent-des-moines','Kent Des Moines','A kentish knight rings a bell beside a river.','',['kent','des moines']],
 ['star-lake','Star Lake','A fallen star lights up an entire lake.'],
 ['federal-way','Federal Way Downtown','A giant federal stamp paves a downtown road.','',['federal way']],
];
const cataniaStops=[
 ['terminal','Catania Airport Terminal','A cat in pilot goggles drives a miniature shuttle bus.','Airport terminal · shuttle',['terminal','catania aeroporto terminal','cta']],
 ['fontanarossa','Catania Aeroporto Fontanarossa','A cat leaps over a red fountain onto a train.','Rail station · transfer',['fontanarossa','catania airport railway station']],
 ['centrale','Catania Centrale','A cat conducts an orchestra in a grand central station.','City rail station',['centrale','catania central']],
];
const makeStops=rows=>rows.map(([id,name,hint,branch='',aliases=[]],i)=>({id,name,hint,branch,aliases,number:i+1}));
const denverLines=[["A","#64b8e3",["Union Station","38th & Blake","40th & Colorado","Central Park","Peoria","40th Ave & Airport Blvd Gateway Park","61st & Peña","Denver Airport"]],["B","#78a974",["Union Station","41st & Fox","Pecos Junction","Westminster"]],["C","#e49755",["Union Station","Ball Arena–Elitch Gardens","Empower Field at Mile High","Auraria West","10th & Osage","Alameda","I-25 & Broadway","Evans","Englewood","Oxford–City of Sheridan","Littleton–Downtown","Littleton–Mineral"]],["E","#c19be2",["Union Station","Ball Arena–Elitch Gardens","Empower Field at Mile High","Auraria West","10th & Osage","Alameda","I-25 & Broadway","Louisiana-Pearl","University of Denver","Colorado","Yale","Southmoor","Belleview","Orchard","Arapahoe at Village Center","Dry Creek","County Line","Lincoln","Sky Ridge","Lone Tree City Center","RidgeGate Parkway"]],["G","#d8b854",["Union Station","41st & Fox","Pecos Junction","Clear Creek–Federal","60th & Sheridan–Arvada Gold Strike","Olde Town Arvada","Arvada Ridge","Wheat Ridge–Ward Road"]],["N","#a68ace",["Union Station","48th & Brighton–National Western Center","Commerce City–72nd","Original Thornton–88th","Thornton Crossroads–104th","Northglenn–112th","Eastlake–124th"]],["R","#a6cc64",["Peoria","Fitzsimons","Colfax","13th Avenue","2nd & Abilene","Aurora Metro Center","Florida","Iliff","Nine Mile","Dayton","Belleview","Orchard","Arapahoe at Village Center","Dry Creek","County Line","Lincoln","Sky Ridge","Lone Tree City Center","RidgeGate Parkway"]],["T","#dc786e",["Alameda","I-25 & Broadway","Louisiana-Pearl","University of Denver","Colorado","Yale","Southmoor","Belleview","Orchard","Arapahoe at Village Center","Dry Creek","County Line","Lincoln"]],["W","#50b5b1",["Union Station","Ball Arena–Elitch Gardens","Empower Field at Mile High","Auraria West","Decatur–Federal","Knox","Perry","Sheridan","Lamar","Lakewood–Wadsworth","Garrison","Oak","Federal Center","Red Rocks College","Jeffco Government Center–Golden"]]];
const denverCues=['A tiny conductor greets you at','A yellow duck carries a sign for','Imagine a lantern glowing at','A toy train stops beside','A giant postcard of','Picture a little café named','A glowing station clock at','A suitcase spins at'];
const denverRoutes=denverLines.map(([line,color,names])=>({id:'denver-'+line.toLowerCase(),name:'Denver RTD · '+line+' Line',city:'Denver',airport:line==='A'?'Denver International (DEN)':'Denver metro',color,source:'https://www.rtd-denver.com/routes-services/rail',sourceLabel:'Official RTD schedules and service alerts',forward:names.at(-1),reverse:names[0],description:names[0]+' to '+names.at(-1),note:'Study schematic of current RTD rail routes, checked December 21, 2026. The reconstruction service pattern is temporary; D, H, and L are suspended. Check official schedules for current stops and changes.',sections:names.length>10?[{id:'first',label:'First half',start:0,end:Math.ceil(names.length/2)},{id:'last',label:'Second half',start:Math.ceil(names.length/2),end:names.length}]:[{id:'whole',label:'Entire route',start:0,end:names.length}],stops:makeStops(names.map((name,i)=>['denver-'+line.toLowerCase()+'-'+i,name,denverCues[i%denverCues.length]+' '+name+'.','',name==='Denver Airport'?['DEN','DIA','Denver International Airport']:[]]))}));
export const ROUTES=[
 {id:'chicago-blue',name:'Chicago Blue Line',city:'Chicago',airport:'O’Hare (ORD)',color:'#4f9fe4',
 source:'https://www.transitchicago.com/blueline/',sourceLabel:'Official CTA route',forward:'Forest Park',reverse:'O’Hare',
 description:'O’Hare (ORD) to Forest Park',note:'Schematic station order, not to scale. Both Harlem and both Western stops are labeled by branch. Check the official CTA route for alerts and transfers.',
 sections:[{id:'northwest',label:'Airport and Northwest Side',start:0,end:16},{id:'downtown',label:'Downtown',start:16,end:22},{id:'west',label:'West Side to Forest Park',start:22,end:33}],stops:makeStops(blueLineStops)},
 {id:'singapore-changi',name:'Singapore · Changi MRT to Tuas Link',city:'Singapore',airport:'Changi (SIN)',color:'#34b885',
 source:'https://www.lta.gov.sg/map/mrt/EWL/station_list.html',sourceLabel:'Official LTA stations',
 transferSource:'https://www.changiairport.com/en/at-changi/transport-and-directions/leaving-the-airport.html',transferLabel:'Official airport transfer guide',
 forward:'Tuas Link',reverse:'Changi Airport',description:'Changi (SIN) to Tuas Link, via Tanah Merah',
 note:'Study the airport-to-westbound journey, not the entire branched East-West Line. Change trains at Tanah Merah (EW4) for Tuas Link. Expo is also a transfer to the Downtown Line. Reverse the transfer to reach the airport. Check the official journey planner before traveling.',
 sections:[{id:'airport',label:'Airport branch and eastern Singapore',start:0,end:10},{id:'city',label:'City center to Commonwealth',start:10,end:19},{id:'west',label:'Western Singapore to Tuas Link',start:19,end:32}],stops:makeStops(singaporeStops)},
 {id:'seattle-link1',name:'Seattle · Link 1 Line',city:'Seattle',airport:'SeaTac (SEA)',color:'#52ba77',
 source:'https://www.soundtransit.org/ride-with-us/routes-schedules/1-line',sourceLabel:'Official Sound Transit 1 Line',forward:'Federal Way Downtown',reverse:'Lynnwood City Center',
 description:'Lynnwood City Center to Federal Way Downtown, via SeaTac/Airport',
 note:'The full 1 Line includes SeaTac/Airport and downtown Seattle. The schematic shows station order, not live service; check Sound Transit for alerts and direction before travel.',
 sections:[{id:'north',label:'North Seattle and Lynnwood',start:0,end:10},{id:'city',label:'Downtown and south Seattle',start:10,end:19},{id:'airport',label:'Rainier Beach, airport, and Federal Way',start:19,end:27}],stops:makeStops(seattleStops)},
 ...denverRoutes
];
export const displayStop=stop=>stop.branch&&/branch$/.test(stop.branch)?stop.name+' ('+stop.branch+')':stop.name;
export const normalizeGuess=value=>String(value??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
export function matchesStop(stop,guess){
 if(!stop||!normalizeGuess(guess))return false;
 return [stop.name,displayStop(stop),...stop.aliases].some(n=>normalizeGuess(n)===normalizeGuess(guess));
}
export function makeRailRound(route,{direction='forward',scope='all',stars=[]}={}){
 const full=direction==='reverse'?[...route.stops].reverse():[...route.stops];
 const section=route.sections.find(s=>s.id===scope);
 const selected=scope==='starred'?full.filter(s=>stars.includes(s.id)):section?full.filter(s=>s.number>section.start&&s.number<=section.end):full;
 return selected.map(stop=>({stop,previous:full[full.indexOf(stop)-1]||null}));
}
export const RAIL_STORAGE_KEY='solafliy:rail-memory:v1';
const validTextMap=(map,valid,max,trim=false)=>Object.fromEntries(Object.entries(map&&typeof map==='object'&&!Array.isArray(map)?map:{}).filter(([k,v])=>valid.has(k)&&typeof v==='string'&&(!trim||v.trim())).map(([k,v])=>[k,(trim?v.trim():v).slice(0,max)]));
export const railCue=(stop,record)=>record?.mnemonics?.[stop.id]||stop.hint;
export function parseRailRecord(value,route){
 let raw;try{raw=typeof value==='string'?JSON.parse(value):value}catch{return {stars:[],note:'',stationNotes:{},mnemonics:{}}}
 const data=raw?.[route.id];
 const valid=new Set(route.stops.map(s=>s.id));
 return {stars:Array.isArray(data?.stars)?[...new Set(data.stars.filter(x=>valid.has(x)))]:[],note:typeof data?.note==='string'?data.note.slice(0,2000):'',stationNotes:validTextMap(data?.stationNotes,valid,1000),mnemonics:validTextMap(data?.mnemonics,valid,300,true)};
}
export function serializeRailRecord(value,route,patch){
 const known=Object.fromEntries(ROUTES.map(r=>[r.id,parseRailRecord(value,r)]));
 known[route.id]={...known[route.id],...patch};
 known[route.id]=parseRailRecord(known,route);
 return JSON.stringify(known);
}