import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { APPS, SITE, assembleStep, homePage, hubFiles, localRefs, moveHead } from '../scripts/site.mjs';
import { changedRepos } from '../scripts/changed.mjs';

const HUB = 'https://quantumq1981.github.io/Setlist-Generator-v3.0.1-bandmgtpro';
const about = `<html><head><link rel="canonical" href="${HUB}/about.html" /><meta property="og:url" content="${HUB}/about.html" />
<meta property="og:image" content="${HUB}/assets/og-image.jpg" /></head><body><img src="./assets/logo.webp"><a href="./">Open</a><main><p>Words</p></main></body></html>`;

test('only the head addresses move; a script that names the old address is left alone', () => {
  const html = `<link rel="canonical" href="${HUB}/" /><script>const OLD = '${HUB}/';</script>`;
  assert.equal(moveHead(html, HUB, `${SITE}/app`), `<link rel="canonical" href="${SITE}/app/" /><script>const OLD = '${HUB}/';</script>`);
  assert.throws(() => moveHead('<title>x</title>', HUB, SITE), /never mentions/);
});

test('the home page is the introduction one level up, with the companion apps inside <main>', () => {
  const html = homePage(about, '<section id="others"></section>');
  assert.match(html, new RegExp(`canonical" href="${SITE}/"`));
  assert.match(html, new RegExp(`og:image" content="${SITE}/app/assets/og-image.jpg"`));
  assert.match(html, /<img src="\.\/app\/assets\/logo\.webp"><a href="\.\/app\/">/);
  assert.match(html, /<section id="others"><\/section>\n {2}<\/main>/);
  assert.throws(() => homePage(about.replace('href="./"', 'href="./x"'), ''), /introduction changed/);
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

test('the four paths are short and different, and the companions list links to the three others', () => {
  const paths = Object.values(APPS).map((a) => a.path);
  assert.deepEqual(paths, ['app', 'tabs', 'write', 'charts']);
  const links = localRefs(readFileSync(new URL('../home/companions.html', import.meta.url), 'utf8'));
  assert.deepEqual(links.sort(), ['./charts/', './tabs/', './write/']);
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
