import test from 'node:test';
import assert from 'node:assert/strict';
import {uniqueCoverage} from '../src/coverageIdentity.js';
test('coverage preserves independent publishers and excludes the primary article and duplicate reporting',()=>{
 const primary={source:'Publisher A',title:'One story',url:'https://example.com/one'};
 const secondary={source:'Publisher B',title:'One story',url:'https://example.org/one'};
 const rows=[{...primary,url:primary.url+'?utm_source=feed'},secondary,{...secondary,url:secondary.url+'?fbclid=123'}, {...secondary,url:'https://example.org/mirror'}, {source:'Publisher C',title:'One story',url:'https://example.net/one'}];
 assert.deepEqual(uniqueCoverage(rows,[primary]).map(x=>x.source),['Publisher B','Publisher C']);
});
