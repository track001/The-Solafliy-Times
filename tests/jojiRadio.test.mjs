import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JOJI_ALBUMS,JOJI_TRACKS,shuffleJojiTracks,shuffledJojiURL} from '../src/jojiRadio.js';

test('radio includes all 42 standard tracks without duplicate videos',()=>{
 assert.deepEqual(Object.entries(JOJI_ALBUMS).map(([name,ids])=>[name,ids.length]),[['Piss In The Wind',21],['BALLADS 1',12],['SMITHEREENS',9]]);
 assert.equal(new Set(JOJI_TRACKS).size,42);
 assert.ok(JOJI_TRACKS.every(id=>/^[\w-]{11}$/.test(id)));
});
test('shuffle changes first song and queue while preserving every track exactly once',()=>{
 const a=shuffleJojiTracks(()=>0),b=shuffleJojiTracks(()=>.9999);
 assert.notEqual(a[0],b[0]);
 assert.notDeepEqual(a,b);
 assert.deepEqual([...a].sort(),[...JOJI_TRACKS].sort());
 assert.deepEqual([...b].sort(),[...JOJI_TRACKS].sort());
 assert.ok(Object.isFrozen(JOJI_TRACKS));
});
test('embed uses only the privacy-enhanced YouTube host and includes the full shuffled queue',()=>{
 const a=new URL(shuffledJojiURL(()=>0)),b=new URL(shuffledJojiURL(()=>.9999));
 assert.equal(a.origin,'https://www.youtube-nocookie.com');
 assert.equal(a.searchParams.get('autoplay'),'0');
 assert.equal(a.searchParams.get('playsinline'),'1');
 assert.equal(a.searchParams.get('mute'),'1');
 assert.equal(a.searchParams.get('controls'),'1');
 assert.notEqual(a.pathname,b.pathname);
 for(const url of [a,b]){
  const ids=[url.pathname.split('/').at(-1),...url.searchParams.get('playlist').split(',')];
  assert.equal(ids.length,42);
  assert.deepEqual(ids.sort(),[...JOJI_TRACKS].sort());
 }
});
test('arcade only generates the queue on music opt-in, not game restarts or render',()=>{
 const source=readFileSync(new URL('../src/SecretArcade.jsx',import.meta.url),'utf8');
 assert.match(source,/\[musicURL,U\]=useState\(null\)/);
 assert.match(source,/U\(withMusic\?shuffledJojiURL\(\):null\)/);
 assert.match(source,/if\(!music\)U\(shuffledJojiURL\(\)\)/);
 assert.match(source,/function audioSettings\(\)\{queuedFire.current=false;if\(gameRef.current.status==='running'\)P\(true\)/);
 assert.match(source,/onClick=\{\(\)=>U\(null\)\} disabled=\{!music\}>Music off/);
 assert.doesNotMatch(source,/allow="autoplay/);
 assert.match(source,/src=\{musicURL\}/);
 assert.doesNotMatch(source.match(/function restart\(\)\{[^\n]+/)[0],/shuffledJojiURL|U\(/);
});

test('opening three tracks always represent three different albums',()=>{
 const albumOf=id=>Object.keys(JOJI_ALBUMS).find(album=>JOJI_ALBUMS[album].includes(id));
 for(const random of [()=>0,()=>.9999,()=>.5,Math.random]){
  for(let i=0;i<25;i++){
   const queue=shuffleJojiTracks(random);
   assert.equal(new Set(queue.slice(0,3).map(albumOf)).size,3);
   assert.equal(new Set(queue).size,42);
  }
 }
});
