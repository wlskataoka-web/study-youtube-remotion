import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {backupExistingThumbnail} from './backup-thumbnail.mjs';

const outputPath = 'outputs/images/thumbnails/fraction-over-one.png';

const main = () => {
  fs.mkdirSync(path.dirname(outputPath), {recursive: true});
  const backupPath = backupExistingThumbnail(path.resolve(process.cwd(), outputPath));
  if (backupPath) {
    console.log(`Backed up existing thumbnail: ${path.relative(process.cwd(), backupPath)}`);
  }

  const result = spawnSync(
    'npx.cmd',
    ['remotion', 'still', 'src/index.ts', 'FractionOverOneThumbnail', outputPath],
    {stdio: 'inherit', shell: false},
  );

  if (result.status !== 0) {
    throw new Error(`Remotion thumbnail render failed with status ${result.status}`);
  }

  console.log(`Rendered latest thumbnail: ${outputPath}`);
  console.log('Posting data should keep referencing the latest filename.');
};

main();

