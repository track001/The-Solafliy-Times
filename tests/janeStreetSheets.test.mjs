import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeMaterial,safePdf,defaultLayer,boundedLayer,scaledImage,materialMode} from '../src/janeStreetSheets.js';
const puzzle={month:'2026-12',title:'Shadowboxing'};
const sheet={id:'page-1',path:'jane-street-sheets/page-1.png'};
test('only verified issue and allowed local asset paths',()=>{
  assert.equal(normalizeMaterial({schema:1,...puzzle,sheets:[sheet,{id:'page-2',path:'https://example.com/a.png'}]},puzzle).sheets.length,1);
  assert.equal(normalizeMaterial({schema:1,...puzzle,sheets:[sheet]},{month:'2027-01',title:'New Puzzle'}),null);
  assert.equal(safePdf('https://www.janestreet.com/static/pdfs/puzzles/dec-2026.pdf'),'https://www.janestreet.com/static/pdfs/puzzles/dec-2026.pdf');
  assert.equal(safePdf('https://www.janestreet.com/static/pdfs/puzzles/dec-2026-solution.pdf'),null);
});
test('workspace adapts to number of materials',()=>{
  assert.equal(materialMode([]),'source');assert.equal(materialMode([sheet]),'single');assert.equal(materialMode([sheet,sheet]),'multiple');
});
test('manual adjustments clamp to range and ignore invalid values',()=>{
  const result=boundedLayer(defaultLayer(),{x:200,y:-200,scale:'150',rotation:999,opacity:'no'});
  assert.deepEqual(result,{x:100,y:-100,scale:150,rotation:180,opacity:75});
});
test('layer transforms maintain image aspect ratio',()=>{
  const dim=scaledImage(600,900,1000,1500,1800,150);
  assert.ok(Math.abs(dim.width/dim.height-2/3)<1e-10);
  assert.ok(dim.height<=1800);
});
