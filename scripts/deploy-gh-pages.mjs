import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

/**
 * Publishes the Next.js static export directory (`out/`) to the `gh-pages` branch
 * using a temporary git worktree so `git add -A` avoids Windows `ENAMETOOLONG` limits.
 */
function main() {
  const rootDir = process.cwd();
  const outDir = path.join(rootDir, 'out');
  if (!fs.existsSync(outDir)) {
    throw new Error('Missing `out/` directory. Run `npm run build:gh` first.');
  }

  const remoteUrl = execFileSync('git', ['remote', 'get-url', 'origin'], {
    cwd: rootDir,
    encoding: 'utf8',
  }).trim();

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'car-explorer-gh-pages-'));

  try {
    execFileSync('git', ['init'], { cwd: tempDir, stdio: 'inherit' });
    execFileSync('git', ['checkout', '-b', 'gh-pages'], { cwd: tempDir, stdio: 'inherit' });
    fs.cpSync(outDir, tempDir, { recursive: true });
    execFileSync('git', ['add', '-A'], { cwd: tempDir, stdio: 'inherit' });
    execFileSync(
      'git',
      ['commit', '-m', `Deploy car-explorer (${new Date().toISOString()})`],
      { cwd: tempDir, stdio: 'inherit' }
    );
    execFileSync('git', ['push', '--force', remoteUrl, 'gh-pages:gh-pages'], {
      cwd: tempDir,
      stdio: 'inherit',
    });
    console.log('Successfully deployed `out/` to branch `gh-pages`.');
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

main();
