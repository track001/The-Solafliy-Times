import test from 'node:test';
import assert from 'node:assert/strict';
import {MICHELIN_PICKS,monthlyMichelinPick} from '../src/michelinSpotlight.js';
test('December remains Kizaki; picks change at Denver-local month boundaries',()=>{
 assert.equal(monthlyMichelinPick(new Date('2026-12-23T03:00:00Z')).name,'Kizaki');
 assert.equal(monthlyMichelinPick(new Date('2027-01-01T06:59:00Z')).name,'Kizaki');
 assert.equal(monthlyMichelinPick(new Date('2027-01-01T07:00:00Z')).name,'Beckon');
 assert.equal(monthlyMichelinPick(new Date('2027-02-15T15:00:00Z')).name,'The Wolf’s Tailor');
 assert.equal(monthlyMichelinPick(new Date('2027-03-15T15:00:00Z')).name,'Frasca Food and Wine');
 assert.equal(monthlyMichelinPick(new Date('2027-04-15T15:00:00Z')).name,'Kizaki');
 for(const p of MICHELIN_PICKS){assert.equal(p.highlights.length,3);assert.ok(p.guide.startsWith('https://guide.michelin.com/'));assert.ok([1,2].includes(p.stars))}
});
test('public dining spotlight never includes the private surprise booking',()=>{
 assert.ok(MICHELIN_PICKS.every(p=>!JSON.stringify(p).match(/December 23|Tiana Schwarz|Reservation confirmed/i)));
});
