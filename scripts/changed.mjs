/**
 * Has any app moved on since the site was last published? Prints changed=true|false for the workflow.
 * The live site says what it was built from (versions.json). If either side can't be read, the answer is no:
 * a scheduled run must not publish, or send failure emails, because of a network hiccup or a site that isn't on yet.
 */
import { execFileSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { APPS } from './site.mjs';

export function changedRepos(live, now) {
  if (!live || typeof live !== 'object') return [];
  return Object.keys(now).filter((repo) => now[repo] && live[repo] !== now[repo]);
}

const headOf = (repo) => {
  try { return execFileSync('git', ['ls-remote', `https://github.com/quantumq1981/${repo}`, 'refs/heads/main'], { encoding: 'utf8', timeout: 30000 }).split('\t')[0].trim(); }
  catch { return ''; }
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // GitHub's own address for this repo; it forwards to the domain once that is connected.
  const url = `https://quantumq1981.github.io/bandmaverickpro.com/versions.json?${Date.now()}`;
  const live = await fetch(url, { signal: AbortSignal.timeout(30000) }).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const moved = changedRepos(live, Object.fromEntries(Object.values(APPS).map(({ repo }) => [repo, headOf(repo)])));
  console.error(live ? `moved on: ${moved.join(', ') || 'nothing'}` : 'the live site can’t be read; not publishing');
  console.log(`changed=${moved.length > 0}`);
}
