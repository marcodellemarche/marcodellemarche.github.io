// Refreshes status and last push of each project in data/projects.json.
// Curated text (notes, highlights) is never touched here.
import { readFile, writeFile } from 'node:fs/promises';

const FILE = new URL('../data/projects.json', import.meta.url);
const OWNER = 'marcodellemarche';
const BUILDING_DAYS = 45;
const headers = { 'User-Agent': 'marcodellemarche.github.io refresh', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;

async function isUp(url) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(15000) });
    return res.ok;
  } catch {
    return false;
  }
}

async function repoInfo(name) {
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${name}`, { headers });
  if (!res.ok) {
    console.log(`${name}: GitHub answered ${res.status}`);
    return null;
  }
  return res.json();
}

const data = JSON.parse(await readFile(FILE, 'utf8'));
let changed = false;

for (const p of data.projects) {
  const before = JSON.stringify(p);
  const repo = p.repo && !p.private ? await repoInfo(p.repo) : null;
  if (repo) {
    p.pushed = repo.pushed_at.slice(0, 10);
    p.private = repo.private;
  }

  if (p.pinned) {
    p.status = p.pinned;
  } else if (repo?.archived) {
    p.status = 'off';
  } else if (p.live) {
    p.status = (await isUp(p.live)) ? 'online' : 'off';
  } else if (repo) {
    const days = (Date.now() - Date.parse(repo.pushed_at)) / 86400000;
    if (days <= BUILDING_DAYS) p.status = 'building';
  }

  if (JSON.stringify(p) !== before) {
    changed = true;
    console.log(`${p.id}: status=${p.status} pushed=${p.pushed ?? '-'}`);
  }
}

if (changed) {
  data.updated = new Date().toISOString().slice(0, 10);
  await writeFile(FILE, JSON.stringify(data, null, 2) + '\n');
}
console.log(changed ? 'projects.json updated' : 'nothing changed');
