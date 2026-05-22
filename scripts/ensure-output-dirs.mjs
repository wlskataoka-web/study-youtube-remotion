import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();

const outputDirs = [
  'outputs/videos/full',
  'outputs/videos/youtube-short',
  'outputs/videos/sns-short',
  'outputs/images/thumbnails',
  'outputs/images/backgrounds',
  'outputs/images/other',
];

for (const dir of outputDirs) {
  fs.mkdirSync(path.join(root, dir), {recursive: true});
}

console.log(`Ensured ${outputDirs.length} output directories.`);
