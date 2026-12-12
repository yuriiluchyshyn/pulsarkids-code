#!/usr/bin/env node
// Follows one run of .github/workflows/deploy.yml (or, with --workflow, another — tests.yml) in the terminal: every job,
// the step it is on, and how long is left.
//   node scripts/aws/run-progress.mjs <owner/repo> <run id> [--parts "site game api"] [--no-deploy] [--workflow tests.yml]
// How long is left is told by the medians of the last successful runs; a job with no history counts as DEFAULT_S.
// Exit: 0 — succeeded, 1 — failed or cancelled, 2 — GitHub did not answer. Needs `gh` with GH_TOKEN set.
import { execFile } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const DEFAULT_S = 150;
const DEPLOY_DEFAULT_S = 50;
const POLL_MS = 8000;

/** plan → checks and builds side by side → deploy (and the live checks after it). */
export const stageOf = (name) => (name === 'plan' ? 0 : name === 'deploy' || name.startsWith('smoke') ? 2 : 1);
/** A job of a called workflow is listed as «caller / job» (deploy.yml's «checks / api-tests (ApiTest)»): its own name. */
export const own = (name) => name.replace(/^.* \/ /, '');
/** The jobs of a part: «web…», «unit» — the site and the game, «api…» — the API. */
export const wanted = (name, parts) =>
  stageOf(name) !== 1 || (own(name).startsWith('api') ? parts.includes('api') : parts.includes('site') || parts.includes('game'));

export function duration(seconds) {
  const s = Math.max(0, Math.round(seconds));
  return s < 60 ? `${s} с` : `${Math.floor(s / 60)} хв ${String(s % 60).padStart(2, '0')} с`;
}

const seconds = (from, to) => (Date.parse(to) - Date.parse(from)) / 1000;

/** Median length of every job over past runs (each a list of GitHub's jobs): name → seconds. */
export function medians(runs) {
  const all = {};
  for (const job of runs.flat()) if (job.conclusion === 'success') (all[job.name] ??= []).push(seconds(job.started_at, job.completed_at));
  return Object.fromEntries(Object.entries(all).map(([name, list]) => [name, list.sort((a, b) => a - b)[Math.floor(list.length / 2)]]));
}

/** Seconds a listed job has still to go. */
export function left(job, past, now) {
  if (job.status === 'completed') return 0;
  const whole = past[job.name] ?? (job.name === 'deploy' ? DEPLOY_DEFAULT_S : DEFAULT_S);
  if (job.status !== 'in_progress') return whole;
  return Math.max(5, whole - (now - Date.parse(job.started_at)) / 1000);
}

/** Seconds the whole run has still to go: the longest job of each stage, the stages one after another. */
export function runLeft(jobs, past, now, { parts = [], deploys = true, planned = true } = {}) {
  let sum = 0;
  for (const stage of [0, 1, 2]) {
    if (stage === 0 && !planned) continue;
    if (stage === 2 && !deploys) continue;
    const listed = jobs.filter((job) => stageOf(job.name) === stage);
    // GitHub lists a job only once the ones it waits for are over: until then the history says what will come.
    if (listed.length) sum += Math.max(...listed.map((job) => left(job, past, now)));
    else {
      const known = Object.keys(past).filter((name) => stageOf(name) === stage && wanted(name, parts)).map((name) => past[name]);
      sum += known.length ? Math.max(...known) : [20, DEFAULT_S, DEPLOY_DEFAULT_S][stage];
    }
  }
  return sum;
}

/** The step a job is on: «Build the game (5/9)». */
export function stepOf(job) {
  const steps = job.steps ?? [];
  const at = steps.findIndex((step) => step.status === 'in_progress');
  return at < 0 ? '' : `${steps[at].name.split('\n')[0]} (${at + 1}/${steps.length})`;
}

function line(job, past, now) {
  if (job.status === 'completed') {
    if (job.conclusion === 'skipped') return ['dim', `  – ${job.name} — не потрібно`];
    const took = duration(seconds(job.started_at, job.completed_at));
    return job.conclusion === 'success' ? ['green', `  ✓ ${job.name} · ${took}`] : ['red', `  ✗ ${job.name} — ${job.conclusion} · ${took}`];
  }
  if (job.status !== 'in_progress') return ['dim', `  · ${job.name} — у черзі`];
  const passed = (now - Date.parse(job.started_at)) / 1000;
  const eta = past[job.name] && passed > past[job.name] ? 'довше, ніж зазвичай' : `ще ~${duration(left(job, past, now))}`;
  return ['cyan', `  ● ${job.name} — ${stepOf(job) || 'починає'} · ${duration(passed)} · ${eta}`];
}

const COLORS = { dim: 2, green: 32, red: 31, cyan: 36, bold: 1 };

async function main() {
  const [repo, id, ...rest] = process.argv.slice(2);
  if (!repo || !id) { console.error('run-progress.mjs <owner/repo> <run id>'); process.exit(2); }
  const parts = (rest.includes('--parts') ? rest[rest.indexOf('--parts') + 1] : 'site game api').split(/\s+/);
  const deploys = !rest.includes('--no-deploy');
  const workflow = rest.includes('--workflow') ? rest[rest.indexOf('--workflow') + 1] : 'deploy.yml';
  // Only deploy.yml has a plan before its checks.
  const planned = workflow === 'deploy.yml';
  const parts2 = workflow === 'deploy.yml' ? parts : ['site', 'game', 'api'];
  const tty = process.stdout.isTTY;
  const paint = (color, text) => (tty && !process.env.NO_COLOR ? `\x1b[${COLORS[color]}m${text}\x1b[0m` : text);
  const gh = (path) => new Promise((done, failed) => execFile('gh', ['api', path], { maxBuffer: 1 << 25, timeout: 30_000 }, (err, out) => {
    if (err) return failed(err);
    try { done(JSON.parse(out)); } catch (bad) { failed(bad); }
  }));
  const jobsOf = async (run) => (await gh(`repos/${repo}/actions/runs/${run}/jobs?per_page=50`)).jobs;

  let past = {};
  try {
    const { workflow_runs: runs } = await gh(`repos/${repo}/actions/workflows/${workflow}/runs?status=success&per_page=5`);
    past = medians(await Promise.all(runs.map((run) => jobsOf(run.id))));
  } catch { /* no history: the defaults */ }

  let run, jobs = [], failures = 0, drawn = 0, said = '';
  const t0 = Date.now();
  const draw = () => {
    const now = Date.now();
    const over = run?.status === 'completed';
    const head = over ? `  GitHub · ${duration((now - t0) / 1000)}` : `  ⏳ GitHub · ${duration((now - t0) / 1000)} · до кінця ~${duration(runLeft(jobs, past, now, { parts: parts2, deploys, planned }))}`;
    const rows = [['bold', head], ...jobs.map((job) => line(job, past, now))];
    if (tty) {
      const width = (process.stdout.columns || 100) - 1;
      process.stdout.write((drawn ? `\x1b[${drawn}A\x1b[J` : '') + rows.map(([color, text]) => paint(color, text.slice(0, width)) + '\n').join(''));
      drawn = rows.length;
    } else {
      // A log: a line only when a job has come to another step.
      const state = jobs.map((job) => `${job.name}: ${job.conclusion ?? stepOf(job) ?? job.status}`).join(', ');
      if (state !== said) { said = state; console.log(rows.map(([, text]) => text).join('\n')); }
    }
  };
  const clock = tty ? setInterval(draw, 1000) : null;
  let code;
  while (code === undefined) {
    try {
      // The run first: once it is over, the jobs read after it are the last word.
      run = await gh(`repos/${repo}/actions/runs/${id}`);
      jobs = (await jobsOf(id)).sort((a, b) => stageOf(a.name) - stageOf(b.name) || a.name.localeCompare(b.name));
      failures = 0;
    } catch { if (++failures >= 8) code = 2; }
    if (run?.status === 'completed' && failures === 0) code = run.conclusion === 'success' ? 0 : 1;
    if (code === undefined) { if (jobs.length) draw(); await new Promise((next) => setTimeout(next, POLL_MS)); }
  }
  clearInterval(clock);
  draw();
  if (code === 1) {
    for (const job of jobs.filter((one) => one.conclusion === 'failure')) {
      const broken = job.steps?.find((step) => step.conclusion === 'failure');
      console.log(paint('red', `  ✗ ${job.name}${broken ? ` — крок «${broken.name.split('\n')[0]}»` : ''}: ${job.html_url}`));
    }
  }
  process.exit(code);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
