import { spawnSync } from 'node:child_process';
import { copyFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const isWindows = process.platform === 'win32';
const source = join(root, 'node_modules', 'bun', 'bin', isWindows ? 'bun.exe' : 'bun');
// Bun 1.4.5 在 Windows 上从非 ASCII 路径 --compile 会失败，改用临时目录里的副本作为基底。
const target = join(tmpdir(), `open-ccw-bun-${process.pid}${isWindows ? '.exe' : ''}`);

copyFileSync(source, target);

let status = 1;
try {
  const result = spawnSync(
    target,
    [
      'build',
      './cli/main.ts',
      '--asset',
      './.output/client',
      '--compile',
      '--target=bun-windows-x64',
      '--outfile=bin/open-ccw',
      '--minify',
    ],
    { cwd: root, stdio: 'inherit' },
  );
  status = result.status ?? 1;
} finally {
  try {
    rmSync(target, { force: true });
  } catch {
    // Windows 上刚编译完的 bun 可能仍被占用，交给系统清理临时文件。
  }
}

process.exit(status);
