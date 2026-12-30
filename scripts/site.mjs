/**
 * How bandmaverickpro.com is put together. Pure functions: text in, text out (tested in test/site.test.mjs).
 * assemble.mjs does the file work.
 */
import vm from 'node:vm';

export const SITE = 'https://bandmaverickpro.com';
const GITHUB = 'https://quantumq1981.github.io';

/** The four apps. `path` must match SITE_PATHS in the family contract (assemble.mjs checks it). */
export const APPS = Object.freeze({
  bandleaderhq: { path: 'app', repo: 'Setlist-Generator-v3.0.1-bandmgtpro' },
  'tab-translator-pro': { path: 'tabs', repo: 'Tab-Translator-Pro' },
  'chord-sheet-maker': { path: 'write', repo: 'chord-sheet-maker' },
  'chord-sheet-maker-pro': { path: 'charts', repo: 'chord-sheet-maker-pro' },
});

/** The addresses a page gives search engines and link previews. Links and scripts are never touched. */
const HEAD_TAG = /<(?:link rel="canonical"|meta (?:property="og:|name="twitter:))[^>]*>/g;

export function moveHead(html, from, to) {
  let moved = 0;
  const out = html.replace(HEAD_TAG, (tag) => tag.replaceAll(from, () => { moved++; return to; }));
  if (!moved) throw new Error(`No address to move: the page's <head> never mentions ${from}`);
  return out;
}

export const githubAddress = (repo) => `${GITHUB}/${repo}`;

/** Everything Band Maverick Pro serves: the files its offline worker keeps, the worker, and the link-preview picture. */
export function hubFiles(sw) {
  const ctx = vm.createContext({ self: { addEventListener() {}, location: { origin: '' } }, URL });
  const list = Array.from(vm.runInContext(`${sw}\n;SHELL_ASSETS;`, ctx), (u) => u.replace(/^\.\//, '')).filter(Boolean);
  return [...new Set([...list, 'sw.js', 'assets/og-image.jpg'])];
}

/** Tab Translator Pro's own "Assemble site" step, so both addresses publish exactly the same files. */
export function assembleStep(yml, out) {
  const step = yml.indexOf('- name: Assemble site'), run = yml.indexOf('run: |', step);
  if (step < 0 || run < 0) throw new Error('Tab Translator Pro has no "Assemble site" step any more');
  const lines = yml.slice(run).split('\n').slice(1), indent = /^ */.exec(lines[0])[0].length, body = [];
  for (const line of lines) {
    if (line.trim() && /^ */.exec(line)[0].length < indent) break;
    body.push(line.slice(indent));
  }
  return body.join('\n').trimEnd().replace(/(?<![\w-])_site(?![\w-])/g, () => `'${out.replaceAll("'", `'\\''`)}'`);
}

/** Puts the picture marked `data-inline` inside the page as data: it paints with the first words, not one download later. */
export function inlineImage(html, read) {
  let done = 0;
  const out = html.replace(/<img data-inline src="([^"]+\.webp)"/g, (_, file) => { done++; return `<img src="data:image/webp;base64,${read(file).toString('base64')}"`; });
  if (done !== 1) throw new Error(`Expected one picture to put inside the page, found ${done}`);
  return out;
}

/** Files a page loads or links to on its own site, without ?query and #hash. Inline script text is not markup. */
export function localRefs(html) {
  const markup = html.replace(/(<script\b[^>]*>)[\s\S]*?<\/script>/gi, '$1').replace(/<!--[\s\S]*?-->/g, '');
  const refs = [...markup.matchAll(/\s(?:src|href)="([^"]+)"/g)].map((m) => m[1].replace(/[?#].*$/, ''));
  return [...new Set(refs)].filter((r) => r && !/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(r));
}
