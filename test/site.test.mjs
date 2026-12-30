import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { APPS, SITE, assembleStep, hubFiles, inlineImage, localRefs, moveHead } from '../scripts/site.mjs';
import { changedRepos } from '../scripts/changed.mjs';

const HUB = 'https://quantumq1981.github.io/Setlist-Generator-v3.0.1-bandmgtpro';

test('only the head addresses move; a script that names the old address is left alone', () => {
  const html = `<link rel="canonical" href="${HUB}/" /><script>const OLD = '${HUB}/';</script>`;
  assert.equal(moveHead(html, HUB, `${SITE}/app`), `<link rel="canonical" href="${SITE}/app/" /><script>const OLD = '${HUB}/';</script>`);
  assert.throws(() => moveHead('<title>x</title>', HUB, SITE), /never mentions/);
});

test('the front page: its own address everywhere, a button to the app, and links to the story and the other three apps', () => {
  const html = readFileSync(new URL('../home/index.html', import.meta.url), 'utf8');
  assert.match(html, new RegExp(`canonical" href="${SITE}/"`));
  assert.doesNotMatch(html, /github\.io/);
  const links = localRefs(html);
  for (const to of ['./app/', './app/about.html', './tabs/', './write/', './charts/']) assert.ok(links.includes(to), to);
  assert.match(html, /href="#features"/);
  assert.match(html, /id="features"/);
  // Nothing is for sale and a gig can't have a lineup yet: the page must not say so before it is true.
  assert.doesNotMatch(html, /free trial|assign musicians/i);
});

test('Band Maverick Pro ships what its offline worker keeps, the worker and the preview picture', () => {
  assert.deepEqual(hubFiles("const SHELL_ASSETS = ['./', './index.html', './assets/a.png'];\nself.addEventListener('install', () => {});"),
    ['index.html', 'assets/a.png', 'sw.js', 'assets/og-image.jpg']);
});

test("Tab Translator Pro's own publishing step runs with our folder, paths quoted", () => {
  const yml = `steps:\n      - name: Assemble site\n        run: |\n          mkdir -p _site\n          cp a _site/   # note\n\n          echo my_site _site2\n      # after\n      - uses: x`;
  assert.equal(assembleStep(yml, "/tmp/it's/tabs"), "mkdir -p '/tmp/it'\\''s/tabs'\ncp a '/tmp/it'\\''s/tabs'/   # note\n\necho my_site _site2");
  assert.throws(() => assembleStep('steps:', '/x'), /Assemble site/);
});

test('page references: own files only, not other sites, data, comments or script text', () => {
  const html = `<!-- <img src="old.png"> --><script src="./a.js?v=1"></script><script>const s = '<img src="no.png">';</script>
    <a href="#top">x</a><a href="https://x.y/z">x</a><a href="//x.y">x</a><img src="data:image/png;base64,AA"><a href="mailto:a@b">x</a><link rel="icon" href="i.png"><a href="/app/">x</a>`;
  assert.deepEqual(localRefs(html), ['./a.js', 'i.png', '/app/']);
});

test('the four paths are short and different', () => {
  assert.deepEqual(Object.values(APPS).map((a) => a.path), ['app', 'tabs', 'write', 'charts']);
});

test('the site republishes when an app moved on, and stays quiet when it cannot tell', () => {
  const live = { a: '1', b: '2' };
  assert.deepEqual(changedRepos(live, { a: '1', b: '2' }), []);
  assert.deepEqual(changedRepos(live, { a: '1', b: '3' }), ['b']);
  assert.deepEqual(changedRepos(live, { a: '1', b: '2', c: '9' }), ['c']);
  assert.deepEqual(changedRepos(null, { a: '1' }), []);
  assert.deepEqual(changedRepos(live, { a: '1', b: '' }), []);
});

test('every script parses', () => {
  for (const f of ['site', 'assemble', 'changed']) execFileSync('node', ['--check', new URL(`../scripts/${f}.mjs`, import.meta.url).pathname]);
});

test('the front page: its pictures exist, sized; one name for each app; every icon hidden from screen readers', () => {
  const html = readFileSync(new URL('../home/index.html', import.meta.url), 'utf8');
  const shots = [...html.matchAll(/<img class="shot" src="\.\/(img\/[^"]+-close\.webp)" width="890" height="780"[^>]* alt="[^"]+"/g)];
  const wide = [...html.matchAll(/<source media="\(min-width: 60rem\)" srcset="\.\/(img\/[^"]+)" width="640" height="1280"/g)];
  assert.equal(shots.length, [...html.matchAll(/class="shot"/g)].length);
  assert.equal(wide.length, 2);
  for (const [, file] of [...shots, ...wide]) assert.ok(existsSync(new URL(`../home/${file}`, import.meta.url)), file);
  assert.equal((html.match(/<svg/g) || []).length, (html.match(/<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">/g) || []).length);
  assert.equal((html.match(/<section class="roles"[\s\S]*?<\/section>/)[0].match(/<h3>/g) || []).length, 5);
});

test('the logo is inside the published page, so it paints with the first words, and is small enough to be there', () => {
  const home = new URL('../home/', import.meta.url);
  const page = inlineImage(readFileSync(new URL('index.html', home), 'utf8'), (f) => readFileSync(new URL(f, home)));
  const [, data] = /<h1><img src="data:image\/webp;base64,([^"]+)" width="768" height="389" alt="Band Maverick Pro"/.exec(page);
  assert.deepEqual(Buffer.from(data, 'base64'), readFileSync(new URL('img/logo.webp', home)));
  assert.ok(data.length < 40_000, `${data.length} characters`);
  assert.throws(() => inlineImage('<img src="a.webp">', () => Buffer.alloc(0)), /found 0/);
});
