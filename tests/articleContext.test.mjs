import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readingContext} from '../src/articleContext.js';
test('DSP source excerpt and independent significance remain distinct',()=>{const r=readingContext({title:'Implementing FM demodulators with DSP',learningBrief:{kind:'article',evidence:'The authors describe a frequency detection algorithm for sampled signals.'}},'Digital Signal Processing');assert.match(r.excerpt,/authors describe/);assert.match(r.context,/frequency variation/);assert.ok(r.question);});
test('unavailable sources are not invented',()=>{const r=readingContext({title:'New filter',summary:'Read the original source for details'},'Digital Signal Processing');assert.equal(r.excerpt,'');assert.match(r.context,/attenuation/);});
