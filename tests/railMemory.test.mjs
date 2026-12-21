import test from 'node:test';
import assert from 'node:assert/strict';
import {ROUTES,displayStop,makeRailRound,matchesStop,parseRailRecord,serializeRailRecord} from '../src/railMemory.js';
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
 assert.deepEqual(parseRailRecord(raw,route),{stars:['rosemont'],note:'next practice',stationNotes:{rosemont:'my note'}});
 const next=serializeRailRecord(raw,route,{note:'revised'});
 assert.deepEqual(parseRailRecord(next,route),{stars:['rosemont'],note:'revised',stationNotes:{rosemont:'my note'}});
 assert.deepEqual(parseRailRecord('invalid',route),{stars:[],note:'',stationNotes:{}});
});
