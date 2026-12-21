import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('article pairs stretch while disclosure controls sit at the bottom and mobile remains one column',()=>{
 const css=read('src/learningDigest.css'),general=read('src/style.css');
 assert.match(css,/\.reading-digest-grid\{[^}]*align-items:stretch/);
 assert.match(css,/\.reading-brief\{[^}]*display:flex;flex-direction:column/);
 assert.match(css,/\.reading-details\{[^}]*margin:auto 0 0/);
 assert.match(css,/@media\(max-width:720px\)\{\.reading-digest-grid\{grid-template-columns:1fr/);
 assert.match(general,/\.edition-news\.compact-news\{align-items:stretch/);
 assert.match(general,/\.edition-story>\.compact-disclosure\{margin-top:auto/);
});
test('Chess has one canonical calendar and reading route, not a second Learning digest',()=>{
 const s=read('src/main.jsx'),hub=s.slice(s.indexOf('function LearningHub('),s.indexOf('const ghibliGallery='));
 assert.equal((s.match(/<ChessEvents\b/g)||[]).length,1);
 assert.match(s,/tab==='Chess'&&<>.*?<ChessLab\b.*?<ChessEvents calendar=/s);
 assert.doesNotMatch(hub,/<LearningDigest|<ChessEvents|topics\.map\(/);
 assert.equal((s.match(/<LearningDigest\b/g)||[]).length,1);
});
