// All newspaper sections have stable route IDs, independent of their short labels.
export const TOPICS={Piano:{label:'Piano',color:'#87cafa',icon:'wave'},Pets:{label:'Pets',color:'#e5b99e',icon:'heart'},'ENGR 3040':{label:'ENGR 3040',color:'#96dbbd',icon:'book'},Toolbelt:{label:'Toolbelt',color:'#e0b693',icon:'briefcase'},
 Overview:{label:'Feed',color:'#a9c9ee',icon:'feed'},
 'Current Events':{label:'Current Events',short:'News',color:'#d8b78c',icon:'globe'},
 'Digital Signal Processing':{label:'Digital Signal Processing',short:'DSP',color:'#87adce',icon:'wave'},
 'Electrical Engineering':{label:'Electrical Engineering',short:'EE',color:'#83b58b',icon:'chip'},
 'Quantitative Finance':{label:'Quantitative Finance',short:'Quant Finance',color:'#e8bc69',icon:'chart'},
 'AI & Emerging Technology':{label:'AI & Emerging Technology',short:'AI & Tech',color:'#b8a8d8',icon:'chip'},
 Chess:{label:'Chess',color:'#e3ce80',icon:'chess'},
 Speedcubing:{label:'Speedcubing',color:'#ffb27b',icon:'cube'},
 'Daily Games':{label:'Daily Games',short:'Daily Games',color:'#72ddc9',icon:'game'},
 Whiteboard:{label:'Whiteboard',color:'#a1df94',icon:'pencil'},
 'Competition Climbing':{label:'Climbing & Culture',color:'#a2c8a7',icon:'mountain'},
 Gaming:{label:'Gaming',color:'#9dc2ff',icon:'game'},
 Streaming:{label:'Streaming',color:'#ae9aee',icon:'tv'},
 Learning:{label:'Learning',color:'#83b58b',icon:'book'},
 'The Garage':{label:'The Garage',color:'#e9cb92',icon:'car'},
 'Career Opportunities':{label:'Career',color:'#d59a72',icon:'briefcase'},
 'The Human Element':{label:'The Human Element',short:'Human Element',color:'#cf9290',icon:'heart'},
 'Restaurants of the Week':{label:'Cooking & Dining',short:'Dining',color:'#ed937d',icon:'restaurant'},
 Weather:{label:'Weather',color:'#88d8f9',icon:'weather'},
 'Flight Tracker':{label:'Flight Tracker',color:'#afb7ff',icon:'plane'},
 'Technical Overview':{label:'Technical Overview',short:'Tech Overview',color:'#9ed0b2',icon:'chip'}
};
export const TOPIC_GROUPS=[
 ['News & research',['Current Events','Digital Signal Processing','Electrical Engineering','Quantitative Finance','AI & Emerging Technology']],
 ['Games & sport',['Chess','Speedcubing','Daily Games','Gaming','Competition Climbing']],
 ['Learning & work',['Learning','Career Opportunities','ENGR 3040','Whiteboard','Piano','Toolbelt','Technical Overview']],
 ['Life & planning',['The Garage','The Human Element','Restaurants of the Week','Streaming','Weather','Flight Tracker','Pets']]
];
export function primaryTopics(width){
 return width>=1600?['Overview','Speedcubing','Quantitative Finance','Career Opportunities','Learning','Chess','The Human Element','Flight Tracker']:
 width>=1200?['Overview','Speedcubing','Career Opportunities','Learning','Chess','The Human Element','Flight Tracker']:
 width>=880?['Overview','Career Opportunities','Learning','Chess','The Human Element','Flight Tracker']:
 width>=600?['Overview','Career Opportunities','Learning','The Human Element']:
 ['Overview','Career Opportunities','Learning'];
}
export function groupedRemaining(primary){return TOPIC_GROUPS.map(([label,routes])=>[label,routes.filter(route=>!primary.includes(route))]).filter(([,routes])=>routes.length)}
