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
const playwright = (dist, args = []) =>
  spawnSync('npx', ['playwright', 'test', '--config', 'playwright.visual.config.ts', ...args], { stdio: 'inherit', env: { ...process.env, VISUAL_DIST: dist } }).status ?? 1;

let status;
try {
  console.log(`Comparing with ${base.slice(0, 7)} (${reference}).`);
  run('git', ['worktree', 'add', '--detach', folder, base]);
  run('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--prefer-offline'], { cwd: folder });
  run('npx', ['vite', 'build', '--logLevel', 'error'], { cwd: folder });
  run('npx', ['vite', 'build', '--logLevel', 'error']);
  status = playwright(join(folder, 'dist'), ['--update-snapshots=all', '--reporter=dot']) || playwright('dist');
} finally {
  spawnSync('git', ['worktree', 'remove', '--force', folder]);
  rmSync(join(folder, '..'), { recursive: true, force: true });
}
process.exit(status);
