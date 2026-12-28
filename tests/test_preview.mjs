import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import { testForms } from '../site/assets/test-forms.js';
for(const bad of ['', 'foo', 'https://example.com', 'a'.repeat(64) + '.' + 'b'.repeat(64)]){
  assert.equal(await testForms(bad),null);
}
// A synthetic fixture exercises the allowlisted path without exposing real URLs.
const pair = 'c'.repeat(42) + '.' + 'd'.repeat(42);
const hash = createHash('sha256').update(pair).digest('hex');
const source = readFileSync('site/assets/test-forms.js', 'utf8').replace(/[a-f0-9]{64}/,hash);
const fixture = await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
const result = await fixture.testForms(pair);
for(const [i,key] of ['app','project'].entries()){
  assert.equal(result[key],'https://docs.google.com/forms/d/e/'+pair.split('.')[i]+'/viewform');
}

// Exercise the shared loader without sending traffic to the production site.
const template = readFileSync('templates/page.html', 'utf8');
const loader = template.match(/<script id="competition-analytics">([\s\S]*?)<\/script>/)[1];
function analytics(url) {
  const scripts = [];
  const document = {
    createElement(tag) { return {tag, dataset: {}}; },
    head: {append(script) { scripts.push(script); }},
  };
  runInNewContext(loader, {location: new URL(url), document, URLSearchParams});
  return scripts;
}
const base = 'https://cardputer.cc/dev-com_pi_tition/';
for (const path of ['', '#about', 'submit/#app', 'submit/#project', 'gallery/#apps', 'gallery/projects/demo/']) {
  const scripts = analytics(base + path);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].tag, 'script');
  assert.equal(scripts[0].src, 'https://analytics.m5stack.com/api/script.js');
  assert.equal(scripts[0].dataset.siteId, '12949b7162b4');
}
for (const url of [
  'file:///preview/index.html', 'http://127.0.0.1:8314/', 'http://192.168.1.2:8314/dev-com_pi_tition/',
  'https://preview.cardputer.cc/dev-com_pi_tition/', 'https://cardputer.cc/other/',
  base + 'submit/#app?test=' + pair, base + 'submit/#project?test=' + pair, base + '?test=1',
]) {
  assert.equal(analytics(url).length, 0, url);
}
