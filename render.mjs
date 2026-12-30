import { mkdir, writeFile } from 'node:fs/promises';

const source = 'https://portwatch-vi.xyz/data/community.json';
const retiredRepos = new Set(['trustno1-coder/victory-nvidia', 'dexnom/victory']);

const response = await fetch(source, { signal: AbortSignal.timeout(20000) });
if (!response.ok) throw new Error(`PortWatch returned HTTP ${response.status}`);

const { updated, builds } = await response.json();
const updatedDate = new Date(updated);
if (typeof updated !== 'string' || Number.isNaN(updatedDate.valueOf()) ||
    !builds || typeof builds !== 'object' || Array.isArray(builds)) {
  throw new Error('Unexpected PortWatch snapshot format');
}

// Use the AmericasLauncher Port Status ranking rules.
const ranked = Object.entries(builds)
  .filter(([, build]) => build?.status?.toLowerCase() === 'testing' &&
    Number.isFinite(build.lab?.score) && build.withEvidence >= 10 &&
    !retiredRepos.has((build.repo ?? '').toLowerCase()))
  .sort(([, a], [, b]) => b.lab.score - a.lab.score || (b.testers ?? 0) - (a.testers ?? 0))
  .slice(0, 10);

if (!ranked.length) throw new Error('PortWatch returned no eligible runners');

function metric(value) {
  return Number.isFinite(value) && value > 0 ? String(Math.round(value * 10) / 10) : '-';
}

function progressBar(score) {
  const filled = Math.floor(Math.max(0, Math.min(100, score)) / 10);
  return `[${'#'.repeat(filled)}${'-'.repeat(10 - filled)}] ${score.toFixed(1).padStart(5)}%`;
}

const rows = ranked.map(([key, build], index) => {
  const name = (build.name ?? '').replace(/[\p{C}\p{Zl}\p{Zp}]/gu, ' ').trim() || key;
  const fps = metric(build.gta?.fps);
  const range = build.fpsRange;
  const fpsText = fps !== '-' && Array.isArray(range) && range.length === 2 && range.every(Number.isFinite)
    ? `${fps} (${range.map(metric).join('-')})`
    : fps;
  return [String(index + 1), name, progressBar(build.lab.score), fpsText,
    metric(build.gta?.vramGb), metric(build.gta?.ramGb)];
});

const headings = ['#', 'Runner', 'Progress', 'FPS', 'VRAM GB', 'RAM GB'];
const widths = headings.map((heading, index) => Math.max(heading.length, ...rows.map(row => row[index].length)));
const table = [headings, ...rows].map(row => row.map((value, index) =>
  index === 1 || index === 2 ? value.padEnd(widths[index]) : value.padStart(widths[index])
).join('  '));

const snapshot = [`UTC ${updatedDate.toISOString()}`, ...table, ''].join('\n');
await mkdir('public', { recursive: true });
await writeFile('public/p.txt', snapshot);
await writeFile('public/top10.txt', snapshot);
