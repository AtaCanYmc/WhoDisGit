// Compares screenshots of this version with those of another one, by default the main branch.
// Both are taken on the same computer, because fonts and edges look slightly different on every system.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const reference = process.argv[2] ?? 'origin/main';
const base = execFileSync('git', ['merge-base', reference, 'HEAD'], { encoding: 'utf8' }).trim();
const folder = join(mkdtempSync(join(tmpdir(), 'whodisgit-visual-')), 'base');
const run = (command, args, options) => execFileSync(command, args, { stdio: 'inherit', ...options });
// The P0 history Settings change has desktop/phone review evidence in DESIGN_ROADMAP.md.
// Accept only that exact reviewed transition. Once it lands, future Settings comparisons
// use the full screenshot again, including the history controls.
const reviewedSettingsBlobs = [
  ['src/features/settings/LocalDataSection.tsx', '699b9e80e0f974b499f7dd69b7c458bf9f2b305f', '52fc3d99c754e0dfe62070a12b270e978d76da19'],
  ['src/i18n/translations.ts', '2d2903d17211e78b2a7e848126b087c93987dcbc', '0aae82f0cbb2e6bad400a57a31e9a75e2622969c'],
  ['src/features/settings/SettingsModal.tsx', '829699ced58a3c8fbea769112692e220697ff5ee', '829699ced58a3c8fbea769112692e220697ff5ee'],
  ['src/shared/components/Dialog.tsx', '7a850b13a164efc357150377e6df06213ff9589d', '7a850b13a164efc357150377e6df06213ff9589d'],
  ['src/index.css', '0bc45f32f25d3347f4df5f3fbc50fc25004e47f9', '0bc45f32f25d3347f4df5f3fbc50fc25004e47f9'],
];
const git = (args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const approvedHistorySettings = reviewedSettingsBlobs.every(([path, previous, next]) => {
  try {
    return git(['rev-parse', `${base}:${path}`]) === previous && git(['hash-object', path]) === next;
  } catch {
    return false;
  }
});
const playwright = (dist, phase, args = []) =>
  spawnSync('npx', ['playwright', 'test', '--config', 'playwright.visual.config.ts', ...args], {
    stdio: 'inherit',
    env: { ...process.env, VISUAL_DIST: dist, VISUAL_HISTORY_SETTINGS_TRANSITION: approvedHistorySettings ? phase : '' },
  }).status ?? 1;

let status;
try {
  console.log(`Comparing with ${base.slice(0, 7)} (${reference}).`);
  run('git', ['worktree', 'add', '--detach', folder, base]);
  run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: folder });
  run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: folder });
  run('npx', ['vite', 'build', '--logLevel', 'error']);
  if (approvedHistorySettings) console.log('Comparing the reviewed Settings history-controls transition. Unchanged Settings sections still require pixel agreement.');
  status = playwright(join(folder, 'dist'), 'reference', ['--update-snapshots=all', '--reporter=dot']) || playwright('dist', 'candidate');
} finally {
  spawnSync('git', ['worktree', 'remove', '--force', folder]);
  rmSync(join(folder, '..'), { recursive: true, force: true });
}
process.exit(status);
