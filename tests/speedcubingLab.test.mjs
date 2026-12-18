import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {speedcubingUpdates} from '../src/speedcubingNews.js';

const source=readFileSync(new URL('../src/main.jsx',import.meta.url),'utf8');
test('Speedcubing navigation mounts the practice lab rather than the generic article view',()=>{
  assert.match(source, /tab==='Speedcubing'\?<SpeedcubingLab articles=\{items\('Speedcubing'\)\}/);
  assert.equal((source.match(/<SpeedcubingLab\b/g)||[]).length,1);
  const lab=source.slice(source.indexOf('function SpeedcubingLab('),source.indexOf('function LearningHub('));
  const trainer=lab.indexOf('<CubeSpotlight'), notation=lab.indexOf('<CubeNotation'), news=lab.indexOf('className="speedcubing-news"');
  assert.ok(trainer>=0 && notation>trainer && news>notation);
  assert.doesNotMatch(lab,/Filter and sort articles|Filter stories/);
  assert.doesNotMatch(source,/tab==='Speedcubing'&&<h3>Top speedcubing stories/);
});
test('news is deduplicated, dated, HTTPS, newest first, and capped at 3',()=>{
  const row=(n,date,url='https://example.com/'+n)=>({title:'Story '+n,date,url});
  const rows=[row(1,'2026-12-10'),row(2,'2026-12-11'),row(3,'2026-12-12'),row(4,'2026-12-13'),row(3,'2026-12-12'),row(5,'invalid'),row(6,'2026-12-14','http://example.com/6')];
  assert.deepEqual(speedcubingUpdates(rows).map(a=>a.title),['Story 4','Story 3','Story 2']);
  assert.deepEqual(speedcubingUpdates([]),[]);
});
