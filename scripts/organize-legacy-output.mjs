import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const legacyRoot = path.join(root, 'output');
const outputsRoot = path.join(root, 'outputs');

const dirs = {
  fullVideo: path.join(outputsRoot, 'videos', 'full'),
  youtubeShortVideo: path.join(outputsRoot, 'videos', 'youtube-short'),
  snsShortVideo: path.join(outputsRoot, 'videos', 'sns-short'),
  thumbnails: path.join(outputsRoot, 'images', 'thumbnails'),
  backgrounds: path.join(outputsRoot, 'images', 'backgrounds'),
  otherImages: path.join(outputsRoot, 'images', 'other'),
};

for (const dir of Object.values(dirs)) {
  fs.mkdirSync(dir, {recursive: true});
}

const uniqueTarget = (targetPath) => {
  if (!fs.existsSync(targetPath)) {
    return targetPath;
  }

  const parsed = path.parse(targetPath);
  let index = 2;
  let candidate = path.join(parsed.dir, `${parsed.name}-${index}${parsed.ext}`);
  while (fs.existsSync(candidate)) {
    index += 1;
    candidate = path.join(parsed.dir, `${parsed.name}-${index}${parsed.ext}`);
  }

  return candidate;
};

const classifyVideoDir = (fileName) => {
  const lower = fileName.toLowerCase();
  if (lower.includes('sns-short')) {
    return dirs.snsShortVideo;
  }
  if (lower.includes('youtube-short') || lower.includes('short')) {
    return dirs.youtubeShortVideo;
  }
  return dirs.fullVideo;
};

const classifyImageDir = (fileName) => {
  const lower = fileName.toLowerCase();
  if (lower.includes('thumbnail') || lower.includes('thumb')) {
    return dirs.thumbnails;
  }
  if (lower.includes('background')) {
    return dirs.backgrounds;
  }
  return dirs.otherImages;
};

const moveFile = (sourcePath, targetDir) => {
  fs.mkdirSync(targetDir, {recursive: true});
  const targetPath = uniqueTarget(path.join(targetDir, path.basename(sourcePath)));
  fs.renameSync(sourcePath, targetPath);
  return path.relative(root, targetPath).replaceAll(path.sep, '/');
};

const moveDirectory = (sourcePath, targetDir) => {
  fs.mkdirSync(path.dirname(targetDir), {recursive: true});
  const targetPath = uniqueTarget(targetDir);
  fs.renameSync(sourcePath, targetPath);
  return path.relative(root, targetPath).replaceAll(path.sep, '/');
};

if (!fs.existsSync(legacyRoot)) {
  console.log('No legacy output directory found.');
  process.exit(0);
}

const moved = [];

for (const entry of fs.readdirSync(legacyRoot, {withFileTypes: true})) {
  const sourcePath = path.join(legacyRoot, entry.name);

  if (entry.isDirectory()) {
    moved.push(moveDirectory(sourcePath, path.join(dirs.otherImages, entry.name)));
    continue;
  }

  const ext = path.extname(entry.name).toLowerCase();
  if (ext === '.mp4') {
    moved.push(moveFile(sourcePath, classifyVideoDir(entry.name)));
  } else if (ext === '.png') {
    moved.push(moveFile(sourcePath, classifyImageDir(entry.name)));
  }
}

console.log(`Moved ${moved.length} legacy output item(s).`);
for (const item of moved) {
  console.log(`- ${item}`);
}
