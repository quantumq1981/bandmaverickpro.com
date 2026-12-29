/**
 * Builds the whole site: node scripts/assemble.mjs <folder with the four repos> <outDir>
 * Each app is built by its own scripts, from its own repo, unchanged. Dependencies must be installed first
 * (the workflow does it). Anything missing or out of step stops the build, so a broken site is never published.
 */
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { spawn } from 'node:child_process';
import vm from 'node:vm';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { APPS, SITE, assembleStep, githubAddress, homePage, hubFiles, localRefs, moveHead } from './site.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const [srcArg, outArg] = process.argv.slice(2);
if (!srcArg || !outArg) { console.error('usage: node scripts/assemble.mjs <folder with the four repos> <outDir>'); process.exit(2); }
const out = resolve(outArg), src = (id) => join(resolve(srcArg), APPS[id].repo), dest = (id) => join(out, APPS[id].path);
if (existsSync(out) && readdirSync(out).length && !existsSync(join(out, 'versions.json')))
  throw new Error(`${out} is not empty and is not an earlier build of this site`);
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const run = (cmd, args, cwd, env = {}) => new Promise((ok, fail) => {
  let log = '';
  const p = spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  p.stdout.on('data', (d) => (log += d)); p.stderr.on('data', (d) => (log += d));
  p.on('error', fail);
  p.on('close', (code) => (code ? fail(new Error(`${cmd} ${args[0]} failed in ${cwd}\n${log.slice(-3000)}`)) : ok(log)));
});
const text = (...p) => readFileSync(join(...p), 'utf8');

// Every app must know the paths this site uses, or its "Open in …" buttons would lead nowhere.
for (const id of Object.keys(APPS)) {
  const file = id === 'chord-sheet-maker' ? 'src/family/vendor/family-contract.js' : 'vendor/family-contract.js';
  const { SITE_PATHS } = loadContract(join(src(id), file));
  for (const [app, { path }] of Object.entries(APPS))
    if (SITE_PATHS?.[app] !== `/${path}/`) throw new Error(`${APPS[id].repo} doesn't know ${SITE}/${path}/ yet (its family contract is older than 1.2.0)`);
}
function loadContract(file) {
  // The repos are "type": "module", where require() would read this plain script as ESM.
  const module = { exports: {} };
  new vm.Script(`(function(module, exports){${readFileSync(file, 'utf8')}\n})`, { filename: file })
    .runInThisContext()(module, module.exports);
  return module.exports;
}

const versions = {};
for (const id of Object.keys(APPS)) versions[APPS[id].repo] = (await run('git', ['rev-parse', 'HEAD'], src(id))).trim();

await Promise.all([
  // Band Maverick Pro ships as committed.
  (async () => {
    const id = 'bandleaderhq';
    for (const f of hubFiles(text(src(id), 'sw.js'))) {
      mkdirSync(dirname(join(dest(id), f)), { recursive: true });
      cpSync(join(src(id), f), join(dest(id), f));
    }
    const move = (f, to) => writeFileSync(join(dest(id), f), to(text(dest(id), f)));
    move('index.html', (h) => moveHead(h, githubAddress(APPS[id].repo), `${SITE}/app`));
    writeFileSync(join(out, 'index.html'), homePage(text(src(id), 'about.html'), text(here, 'home/companions.html')));
    // The same words live on the home page, so that is the address to list.
    move('about.html', (h) => moveHead(moveHead(h, `${githubAddress(APPS[id].repo)}/about.html`, `${SITE}/`), githubAddress(APPS[id].repo), `${SITE}/app`));
  })(),
  run('bash', ['-euo', 'pipefail', '-c', assembleStep(text(src('tab-translator-pro'), '.github/workflows/pages.yml'), dest('tab-translator-pro'))],
    src('tab-translator-pro'), { GITHUB_SHA: versions['Tab-Translator-Pro'] }),
  (async () => {
    await run('npx', ['tsc', '-b'], src('chord-sheet-maker'));
    await run('npx', ['vite', 'build', '--outDir', dest('chord-sheet-maker'), '--emptyOutDir'], src('chord-sheet-maker'));
  })(),
  (async () => {
    // Its builder only writes inside its own folder.
    await run('node', ['scripts/assemble.mjs', 'dist'], src('chord-sheet-maker-pro'));
    cpSync(join(src('chord-sheet-maker-pro'), 'dist'), dest('chord-sheet-maker-pro'), { recursive: true });
  })(),
]);

cpSync(join(here, 'home/404.html'), join(out, '404.html'));
writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
  ['', ...Object.values(APPS).map((a) => `${a.path}/`)].map((p) => `  <url><loc>${SITE}/${p}</loc></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(out, 'versions.json'), `${JSON.stringify(versions, null, 2)}\n`);

// Nothing a page asks for may be missing.
const missing = [];
for (const page of ['index.html', '404.html', 'app/about.html', ...Object.values(APPS).map((a) => `${a.path}/index.html`)]) {
  for (const ref of localRefs(text(out, page))) {
    const file = ref.startsWith('/') ? join(out, ref) : join(out, dirname(page), ref);
    if (!existsSync(file) || (statSync(file).isDirectory() && !existsSync(join(file, 'index.html')))) missing.push(`${page} → ${ref}`);
  }
}
if (missing.length) throw new Error(`Missing files:\n  ${missing.join('\n  ')}`);

const size = (dir) => readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(join(dir, e.name)) : statSync(join(dir, e.name)).size), 0);
const mb = size(out) / 1e6;
if (mb > 900) throw new Error(`The site is ${mb.toFixed(0)} MB; GitHub Pages allows 1 GB`);
console.log(`site ready in ${out}: ${mb.toFixed(0)} MB (${Object.values(APPS).map((a) => `${a.path} ${(size(join(out, a.path)) / 1e6).toFixed(1)}`).join(', ')})`);
