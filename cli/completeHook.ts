import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const candidates = ['bin/open-ccw.exe', 'bin/open-ccw'];
const source = candidates
  .map((file) => path.join(rootDir, file))
  .find((file) => fs.existsSync(file));
if (!source) {
  throw new Error(`未找到桌面端产物：${candidates.join(' / ')}`);
}
fs.copyFileSync(source, path.join(rootDir, 'static/open-ccw.exe'));
