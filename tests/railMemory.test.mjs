import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTES,displayStop,makeRailRound,matchesStop,parseRailRecord,serializeRailRecord,railCue} from '../src/railMemory.js';
const route=ROUTES[0];
test('CTA Blue Line order has all 33 individually identified stops',()=>{
 assert.equal(route.stops.length,33);
 assert.equal(new Set(route.stops.map(s=>s.id)).size,33);
 assert.equal(route.stops.map(s=>s.id).join(' '),'ohare rosemont cumberland harlem-north jefferson-park montrose irving-park addison belmont logan-square california western-north damen division chicago grand clark-lake washington monroe jackson lasalle clinton uic-halsted racine illinois-medical western-west kedzie-homan pulaski cicero austin oak-park harlem-west forest-park');
 assert.match(displayStop(route.stops[3]),/O’Hare branch/);
 assert.match(displayStop(route.stops[31]),/Forest Park branch/);
 assert.notEqual(route.stops[11].hint,route.stops[25].hint);
 for(const s of route.stops) assert.ok(s.hint.length>10);
});
test('direction, section, and starred rounds preserve actual travel order',()=>{
 const forward=makeRailRound(route),back=makeRailRound(route,{direction:'reverse'});
 assert.deepEqual(back.map(x=>x.stop.id),forward.map(x=>x.stop.id).reverse());
 assert.equal(back[1].previous.id,'forest-park');
 assert.equal(forward[0].previous,null);
 assert.deepEqual(makeRailRound(route,{scope:'downtown'}).map(x=>x.stop.id),['clark-lake','washington','monroe','jackson','lasalle','clinton']);
 assert.deepEqual(makeRailRound(route,{direction:'reverse',scope:'starred',stars:['ohare','forest-park']}).map(x=>x.stop.id),['forest-park','ohare']);
});
test('typed names accept case, punctuation, and known aliases, not incorrect branches',()=>{
 assert.ok(matchesStop(route.stops[0],"o'hare")); assert.ok(matchesStop(route.stops[16],'Clark and Lake'));
 assert.ok(matchesStop(route.stops[3],'Harlem'));assert.ok(!matchesStop(route.stops[3],'Harlem (Forest Park Branch)'));
 assert.ok(!matchesStop(route.stops[5],'Rosemont'));assert.ok(!matchesStop(route.stops[5],''));
});
test('private payload validates station IDs and preserves both note types and stars',()=>{
 const raw=JSON.stringify({'chicago-blue':{stars:['rosemont','rosemont','fake'],note:'next practice',stationNotes:{rosemont:'my note',fake:'hidden'}}});
 assert.deepEqual(parseRailRecord(raw,route),{stars:['rosemont'],note:'next practice',stationNotes:{rosemont:'my note'},mnemonics:{}});
 const next=serializeRailRecord(raw,route,{note:'revised'});
 assert.deepEqual(parseRailRecord(next,route),{stars:['rosemont'],note:'revised',stationNotes:{rosemont:'my note'},mnemonics:{}});
 assert.deepEqual(parseRailRecord('invalid',route),{stars:[],note:'',stationNotes:{},mnemonics:{}});
});

test('airport routes are ordered, sectional, and reversible including Denver and transfers',()=>{
 const [chicago,singapore,seattle,...denver]=ROUTES;
 assert.deepEqual(ROUTES.slice(0,3).map(r=>r.stops.length),[33,32,27]);assert.equal(denver.length,9);assert.deepEqual(denver.map(r=>r.id),['denver-a','denver-b','denver-c','denver-e','denver-g','denver-n','denver-r','denver-t','denver-w']);assert.equal(denver[0].stops.at(-1).name,'Denver Airport');assert.ok(!ROUTES.some(r=>r.id==='catania-airport'));
 assert.deepEqual(singapore.stops.slice(0,3).map(s=>s.id),['changi','expo','tanah-merah']);
 assert.equal(singapore.stops.at(-1).name,'Tuas Link');
 assert.match(singapore.note,/Change trains at Tanah Merah/);
 assert.equal(seattle.stops[22].id,'seatac');
 assert.equal(seattle.stops[4].name,'Pinehurst');
 for(const r of ROUTES){
  assert.equal(new Set(r.stops.map(s=>s.id)).size,r.stops.length);
  assert.deepEqual(r.sections.flatMap(s=>r.stops.slice(s.start,s.end).map(stop=>stop.id)),r.stops.map(s=>s.id));
  assert.deepEqual(makeRailRound(r,{direction:'reverse'}).map(q=>q.stop.id),r.stops.map(s=>s.id).reverse());
  assert.deepEqual(makeRailRound(r,{scope:'starred',stars:[r.stops[0].id]}).map(q=>q.stop.id),[r.stops[0].id]);
 }
});
test('editable mnemonics are bounded, isolated by route, and resettable without losing prior notes',()=>{
 const chicago=ROUTES[0],singapore=ROUTES[1];
 let raw=serializeRailRecord(null,chicago,{stars:['ohare'],note:'keep',stationNotes:{ohare:'note'},mnemonics:{ohare:' My rabbit flies ',fake:'ignored'}});
 assert.equal(railCue(chicago.stops[0],parseRailRecord(raw,chicago)),'My rabbit flies');
 raw=serializeRailRecord(raw,singapore,{mnemonics:{changi:'Z'.repeat(400)}});
 assert.equal(parseRailRecord(raw,singapore).mnemonics.changi.length,300);
 assert.equal(parseRailRecord(raw,chicago).note,'keep');
 assert.equal(parseRailRecord(raw,chicago).stationNotes.ohare,'note');
 raw=serializeRailRecord(raw,chicago,{mnemonics:{}});
 assert.equal(railCue(chicago.stops[0],parseRailRecord(raw,chicago)),chicago.stops[0].hint);
 assert.deepEqual(parseRailRecord(raw,chicago).stars,['ohare']);
 assert.ok(parseRailRecord(raw,singapore).mnemonics.changi);
});