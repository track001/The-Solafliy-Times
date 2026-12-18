import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const source = readFileSync(new URL('../src/main.jsx', import.meta.url), 'utf8');

test('article controls and reading views are scoped to the active topic', () => {
  const start = source.indexOf('<section key={tab} className="edition-content">');
  assert.ok(start >= 0, 'changing topics must remount the article region');
  const end = source.indexOf('</section>:null}', start);
  assert.ok(end > start);
  const region = source.slice(start, end);
  assert.equal((region.match(/aria-label="Article filters"/g) || []).length, 1);
  assert.equal((region.match(/aria-label="Filter articles"/g) || []).length, 1);
  assert.match(region, /<LearningDigest topic=\{tab\}/);
  assert.match(region, /<div className="edition-news compact-news">/);
  // Duplicate direct sibling keys caused React to retain stale filter DOM
  // on transitions between digest-backed topics and ordinary article lists.
  assert.doesNotMatch(region, /(?:<details|<LearningDigest|<div)[^>]*key=\{tab\}/);
});
