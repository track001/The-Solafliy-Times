// Dominic digit-to-letter mapping, then original Person–Action–Object cues
// placed at twelve distinct stops on an imagined route. Only 01–12 are needed.
export const DOMINIC_LETTERS=Object.freeze(['O','A','B','C','D','E','S','G','H','N']);
export const METHOD_SOURCE='https://unlazyway.com/blog/i-memorized-1000-digits-of-pi-in-1-day-with-zero-practice-heres-how/';

export function dominicCode(number){
 if(!Number.isInteger(number)||number<0||number>99)throw new RangeError('Choose a two-digit number from 00 to 99');
 return String(number).padStart(2,'0').split('').map(digit=>DOMINIC_LETTERS[Number(digit)]).join('');
}

export const MONTHS=Object.freeze([
 {number:1,name:'January',person:'Orion Astronaut',action:'launching',object:'a rocket',locus:'Front porch',scene:'Orion Astronaut launches a rocket from the front porch as the New Year’s countdown reaches zero.'},
 {number:2,name:'February',person:'Ollie Baker',action:'icing',object:'a heart-shaped cake',locus:'Entry table',scene:'Ollie Baker ices a huge heart-shaped cake on the entry table for Valentine’s Day.'},
 {number:3,name:'March',person:'Otto Climber',action:'clipping',object:'a carabiner',locus:'Coat rack',scene:'Otto Climber clips a giant carabiner onto the coat rack and marches past it in a parade.'},
 {number:4,name:'April',person:'Opal Diver',action:'diving with',object:'a snorkel',locus:'Hallway',scene:'April showers flood the hallway, and Opal Diver dives through the water with a bright snorkel.'},
 {number:5,name:'May',person:'Owen Engineer',action:'soldering',object:'a circuit board',locus:'Kitchen counter',scene:'Owen Engineer solders a circuit board on the counter that lights up an entire garden of May flowers.'},
 {number:6,name:'June',person:'Olive Setter',action:'bolting',object:'a climbing hold',locus:'Living-room wall',scene:'Olive Setter bolts a huge climbing hold to the wall, and a June bug lands on it.'},
 {number:7,name:'July',person:'Ozzy Guitarist',action:'strumming',object:'an electric guitar',locus:'Sofa',scene:'Ozzy Guitarist strums an electric guitar on the sofa, setting off Fourth of July fireworks.'},
 {number:8,name:'August',person:'Oak Hiker',action:'trekking with',object:'a hiking pole',locus:'Patio',scene:'Oak Hiker treks across the patio with a hiking pole under the blazing late-summer August sun.'},
 {number:9,name:'September',person:'Orla Navigator',action:'aligning',object:'a compass',locus:'Stair landing',scene:'Orla Navigator aligns a compass on the stair landing to find the path to a new school term in September.'},
 {number:10,name:'October',person:'Ada Origamist',action:'folding',object:'a paper pumpkin',locus:'Study desk',scene:'Ada Origamist folds a giant paper pumpkin on the desk, and its face glows like an October jack-o’-lantern.'},
 {number:11,name:'November',person:'Avery Artist',action:'painting with',object:'a paintbrush',locus:'Dining table',scene:'Avery Artist paints red and gold November leaves across the dining table with an enormous paintbrush.'},
 {number:12,name:'December',person:'Alex Bellringer',action:'ringing',object:'a brass bell',locus:'Back door',scene:'Alex Bellringer rings a brass bell on the back door, where December holiday ornaments sparkle.'}
].map(month=>Object.freeze({...month,code:dominicCode(month.number)})));

export const PRACTICE_MODES=['number','month','code','order'];
export function shuffled(values,random=Math.random){
 const out=[...values];
 for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}
 return out;
}
export function makeRound(mode,random=Math.random){
 if(!PRACTICE_MODES.includes(mode))throw Error('Unknown practice mode');
 return {mode,deck:mode==='order'?[...MONTHS]:shuffled(MONTHS,random),choices:mode==='month'?[...MONTHS]:shuffled(MONTHS,random)};
}
export function answerIsCorrect(target,choice){return Boolean(target&&choice&&target.number===choice.number)}
export const memoryHint=month=>month?month.code+' at the '+month.locus.toLowerCase()+': '+month.person+' '+month.action+' '+month.object+'. '+month.scene.replace(new RegExp(month.name,'gi'),'_____'):'';

// Only the 12 approved month IDs and plain-text, bounded custom scenes are stored.
export const MONTH_CUE_KEY='solafliy:month-mnemonics:v1';
export function parseMonthCues(raw){
 let data;try{data=typeof raw==='string'?JSON.parse(raw):raw}catch{return {}}
 return Object.fromEntries(MONTHS.flatMap(m=>typeof data?.[m.number]==='string'&&data[m.number].trim()?[[String(m.number),data[m.number].trim().slice(0,300)]]:[]));
}
export function serializeMonthCue(raw,number,value){
 if(!MONTHS.some(m=>m.number===number)||typeof value!=='string')throw Error('Invalid month mnemonic');
 const cues=parseMonthCues(raw);
 if(value.trim())cues[number]=value.trim().slice(0,300);else delete cues[number];
 return JSON.stringify(cues);
}
export const monthCue=(month,cues)=>cues?.[month.number]||month.scene;
export const monthPracticeHint=(month,cues)=>!cues?.[month.number]?memoryHint(month):month.code+': '+cues[month.number].replace(new RegExp(month.name,'gi'),'_____');
