// Number-rhyme pegs for 1–10, then number-shape and quantity anchors for 11 and 12.
// Months use memorable US seasonal or name associations, not rules about the seasons.
export const MONTHS=Object.freeze([
 {number:1,name:'January',peg:'Bun',scene:'A New Year’s party begins with one giant bun that has “JAN” iced across the top.'},
 {number:2,name:'February',peg:'Shoe',scene:'The bun rolls into a shoe filled with February Valentine hearts.'},
 {number:3,name:'March',peg:'Tree',scene:'The shoe sprouts a tree that marches away like a parade leader.'},
 {number:4,name:'April',peg:'Door',scene:'The marching tree knocks on a door, and April showers pour through it.'},
 {number:5,name:'May',peg:'Hive',scene:'The rain grows May flowers around a buzzing hive.'},
 {number:6,name:'June',peg:'Sticks',scene:'A June bug crawls out of the hive and builds a bridge from six sticks.'},
 {number:7,name:'July',peg:'Heaven',scene:'The bridge reaches the heavens, where July fireworks light up the sky.'},
 {number:8,name:'August',peg:'Gate',scene:'The fireworks open a gate into the hot August sun.'},
 {number:9,name:'September',peg:'Vine',scene:'Behind the gate, a September grapevine grows nine grapes.'},
 {number:10,name:'October',peg:'Hen',scene:'A hen snatches the grapes and wears an October pumpkin as a helmet.'},
 {number:11,name:'November',peg:'Two posts',scene:'The hen runs between two tall posts shaped like the digits 11, decorated with November autumn leaves.'},
 {number:12,name:'December',peg:'Dozen',scene:'The posts lead to a dozen eggs painted like December holiday ornaments, ready for the next New Year.'}
].map(Object.freeze));
export const PRACTICE_MODES=['number','month','order'];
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
export const memoryHint=month=>month?'Picture '+month.peg.toLowerCase()+'. '+month.scene.replace(new RegExp(month.name,'gi'),'_____'):'';
