import fs from 'node:fs';
import path from 'node:path';

export const nextVersionPath = (targetPath) => {
  const parsed = path.parse(targetPath);
  let version = 1;
  let candidate = path.join(parsed.dir, `${parsed.name}-v${version}${parsed.ext}`);
  while (fs.existsSync(candidate)) {
    version += 1;
    candidate = path.join(parsed.dir, `${parsed.name}-v${version}${parsed.ext}`);
  }
  return candidate;
};

export const backupExistingThumbnail = (targetPath) => {
  if (!fs.existsSync(targetPath)) {
    return null;
  }
  const backupPath = nextVersionPath(targetPath);
  fs.renameSync(targetPath, backupPath);
  return backupPath;
};

const main = () => {
  const target = process.argv[2];
  if (!target) {
    throw new Error('Usage: node scripts/thumbnails/backup-thumbnail.mjs <thumbnail-path>');
  }
  const absoluteTarget = path.resolve(process.cwd(), target);
  const backupPath = backupExistingThumbnail(absoluteTarget);
  if (!backupPath) {
    console.log(`No existing thumbnail to back up: ${target}`);
    return;
  }
  console.log(`Backed up existing thumbnail: ${path.relative(process.cwd(), backupPath)}`);
};

if (import.meta.url === `file://${process.argv[1].replace(/\\/g, '/')}`) {
  main();
}

