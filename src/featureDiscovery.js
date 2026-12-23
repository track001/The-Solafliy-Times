// Stable routes only. Do not list hidden personal invitations or secrets.
import {TOPICS} from './compactNavigationLogic.js';
export const FEATURES=[
 ['The Garage','Research cars, repair manuals, recalls, specifications, and automotive engineering labs.','vehicle mechanic Tesla Toyota brakes alignment HVAC'],
 ['Quantitative Finance','Open the Jane Street puzzle desk, past puzzles, practice labs, and quantitative research.','puzzle archive monthly logic probability finance'],
 ['Learning','Practice engineering concepts, memory techniques, months and train routes.','study courses interactive feedback memory'],
 ['Toolbelt','Edit PDFs, Word files, photos, Markdown, and JSON; convert files, make QR codes, or find research.','OCR LaTeX comparison password generator Job Watch','toolbelt'],
 ['Chess','Review games, import PGN, practice endgames, and explore tournaments.','chess.com backup position engine'],
 ['Speedcubing','Practice algorithms and cube notation in an interactive simulator; read competition updates.','Rubik WCA'],
 ['Competition Climbing','Find competitions, registration, climbing news, and shared watch alerts.','bouldering schedule waiver streams'],
 ['Career Opportunities','Find direct employer postings, tailor career preferences, and track applications.','resume jobs internships FPGA DSP'],
 ['ENGR 3040','Follow course assignments, study resources, and your completion progress.','engineering ethics syllabus drive PDF','member'],
 ['Whiteboard','Sketch ideas, export drawings, and sign in to save privately or intentionally post to the gallery.','canvas drawing art notes'],
 ['Restaurants of the Week','Browse restaurant picks, recipes, ingredients, and partner meal planning.','Cooking Dining groceries Michelin calendar'],
 ['The Human Element','Explore the meadow and world clocks; sign in for readings and reflections.','puppies relationships psychology'],
 ['Flight Tracker','Explore flight tools, airport information, and signed-in itinerary organization.','travel aircraft globe'],
 ['Weather','Compare forecasts, weather terms, and world clocks.','temperature location'],
 ['Streaming','Open streaming services or public live TV.','YouTube television'],
 ['Gaming','Read game news and find interactive entertainment.','arcade games high score'],
 ['Piano','Play the keyboard, practice chords, and save songs.','music keyboard notes lesson'],
 ['Pets','Search Howie’s record and check emergency contacts.','dog vaccines grooming vet','pet'],
 ['Daily Games','Open daily puzzles and practice challenges.','word puzzles'],
 ['Current Events','Read sourced regional news and compare perspectives.','world reports'],
 ['Digital Signal Processing','Explore signal processing research and worked explanations.','DSP sampling filters'],
 ['Electrical Engineering','Read electronics research and hardware learning material.','EE circuits FPGA'],
 ['AI & Emerging Technology','Explore research, releases, benchmarks, and risks.','artificial intelligence'],
 ['Saved','Find saved articles, jobs, notes, connected calendar and tasks, and personal tools.','My Desk bookmarks password bank','member'],
 ['Technical Overview','See how the newspaper collects, publishes, and protects information.','architecture privacy security documentation'],
];
export function findFeatures(query='',{member=false,toolbelt=false,petAccess=false}={}){
 const words=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 return FEATURES.filter(([route,desc,keywords,access])=>access==='pet'?petAccess:access==='member'?member:access==='toolbelt'?toolbelt:true)
  .map(([route,description,keywords])=>({route,label:route==='Saved'?'My Desk':TOPICS[route].label,color:TOPICS[route]?.color||'#e8bc69',description,keywords}))
  .filter(x=>words.every(word=>[x.label,x.description,x.keywords].join(' ').toLowerCase().includes(word)));
}
