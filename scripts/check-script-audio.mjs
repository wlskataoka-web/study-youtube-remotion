import fs from 'node:fs';
import path from 'node:path';
import {getDisplayText, getResolvedVoiceText} from './voice-text-utils.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const getArg = (name, defaultValue) => {
  const index = args.indexOf(name);
  return index === -1 ? defaultValue : args[index + 1] ?? defaultValue;
};

const scriptPath = path.resolve(root, getArg('--script', 'src/fraction-addition/script.json'));
const manifestPath = path.resolve(root, getArg('--manifest', 'src/fraction-addition/audio-manifest.json'));
const publicAudioDir = path.join(root, 'public/audio');
const audioPrefix = getArg('--audio-prefix', 'audio/generated');

const scriptLines = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const audioManifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : [];
const manifestBySceneId = new Map(audioManifest.map((entry) => [entry.sceneId, entry]));

const getAudioFile = (line) => line.audioFile ?? `${audioPrefix}/${line.id}.wav`;
const publicPathForAudio = (audioFile) => path.join(root, 'public', audioFile.replaceAll('/', path.sep));

const rows = scriptLines.map((line) => {
  const manifestEntry = manifestBySceneId.get(line.id);
  const audioFile = manifestEntry?.audioFile ?? getAudioFile(line);
  return {
    id: line.id,
    speaker: line.speaker,
    text: getDisplayText(line),
    voiceText: getResolvedVoiceText(line),
    audioFile,
    duration: line.duration,
    exists: fs.existsSync(publicPathForAudio(audioFile)),
  };
});

const voiceTextDiffs = rows.filter((row) => row.text !== row.voiceText);
const manifestTextDiffs = audioManifest.filter((entry) => {
  const line = scriptLines.find((item) => item.id === entry.sceneId);
  return !line || entry.voiceText !== getResolvedVoiceText(line) || entry.text !== getDisplayText(line);
});
const manifestMissingFiles = audioManifest.filter((entry) => !fs.existsSync(publicPathForAudio(entry.audioFile)));
const unmanagedAudioFiles = fs.existsSync(publicAudioDir)
  ? fs
      .readdirSync(publicAudioDir)
      .filter((file) => file.toLowerCase().endsWith('.wav'))
      .filter((file) => !audioManifest.some((entry) => entry.audioFile === `audio/${file}`))
  : [];

console.log('scene id\tspeaker\tsubtitle text\tvoiceText\taudioFile\tduration\texists');
for (const row of rows) {
  console.log(
    [row.id, row.speaker, row.text, row.voiceText, row.audioFile, row.duration, row.exists ? 'yes' : 'no'].join('\t'),
  );
}

console.log('');
console.log(`voiceText differences: ${voiceTextDiffs.length}`);
for (const row of voiceTextDiffs) {
  console.log(`- ${row.id}`);
  console.log(`  text: ${row.text}`);
  console.log(`  voiceText: ${row.voiceText}`);
}

console.log(`manifest text mismatches: ${manifestTextDiffs.length}`);
for (const entry of manifestTextDiffs) {
  console.log(`- ${entry.sceneId}: regenerate audio from the current script JSON`);
}

console.log(`manifest missing files: ${manifestMissingFiles.length}`);
for (const entry of manifestMissingFiles) {
  console.log(`- ${entry.sceneId}: ${entry.audioFile}`);
}

console.log(`unmanaged root audio files ignored: ${unmanagedAudioFiles.length}`);
for (const file of unmanagedAudioFiles) {
  console.log(`- public/audio/${file}`);
}
