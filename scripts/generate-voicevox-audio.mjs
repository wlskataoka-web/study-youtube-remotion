import fs from 'node:fs';
import path from 'node:path';
import {getDisplayText, getResolvedVoiceText, getVoiceTextConversion} from './voice-text-utils.mjs';

const root = process.cwd();
const args = process.argv.slice(2);
const getArg = (name, defaultValue) => {
  const index = args.indexOf(name);
  return index === -1 ? defaultValue : args[index + 1] ?? defaultValue;
};

const scriptPath = path.resolve(root, getArg('--script', 'src/fraction-addition/script.json'));
const manifestPath = path.resolve(root, getArg('--manifest', 'src/fraction-addition/audio-manifest.json'));
const configPath = path.resolve(root, getArg('--config', 'src/fraction-addition/voicevox-config.json'));
const audioPrefix = getArg('--audio-prefix', 'audio/generated');
const outputDir = path.join(root, 'public', audioPrefix.replaceAll('/', path.sep));

const scriptLines = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const existingManifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : [];
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const voicevoxUrl = process.env.VOICEVOX_URL ?? config.engineUrl;
const targetSceneId = process.env.VOICEVOX_SCENE_ID;
const fps = Number(config.fps ?? 30);
const framePadding = Number(config.audioFramePadding ?? 3);

const audioFileForLine = (line) => line.audioFile ?? `${audioPrefix}/${line.id}.wav`;
const publicPathForAudio = (audioFile) => path.join(root, 'public', audioFile.replaceAll('/', path.sep));

const wavDurationFrames = (buffer) => {
  const channels = buffer.readUInt16LE(22);
  const sampleRate = buffer.readUInt32LE(24);
  const bitsPerSample = buffer.readUInt16LE(34);
  const dataSize = buffer.readUInt32LE(40);
  const seconds = dataSize / (sampleRate * channels * (bitsPerSample / 8));
  return Math.ceil(seconds * fps);
};

const createVoicevoxUrl = (endpoint, params = {}) => {
  const url = new URL(endpoint, voicevoxUrl);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  return url;
};

const requestVoicevox = async (endpoint, params, options = {}) => {
  const url = createVoicevoxUrl(endpoint, params);
  const response = await fetch(url, options);

  if (!response.ok) {
    throw new Error(`${endpoint} failed: ${response.status} ${await response.text()}`);
  }

  return response;
};

const fetchSpeakers = async () => {
  try {
    const response = await requestVoicevox('/speakers', {}, {method: 'GET'});
    return await response.json();
  } catch (error) {
    throw new Error(
      [
        `VOICEVOX ENGINEに接続できませんでした: ${voicevoxUrl}`,
        'VOICEVOX ENGINEを起動してから `npm run voicevox:generate` を実行してください。',
        `詳細: ${error.message}`,
      ].join('\n'),
    );
  }
};

const validateVoiceConfig = (speakers) => {
  for (const [speakerKey, voice] of Object.entries(config.voices)) {
    const speaker = speakers.find((entry) => entry.name === voice.voicevoxName);

    if (!speaker) {
      throw new Error(`VOICEVOX話者 "${voice.voicevoxName}" が /speakers に見つかりません。`);
    }

    if (speaker.speaker_uuid !== voice.speakerUuid) {
      throw new Error(
        `VOICEVOX話者 "${voice.voicevoxName}" のspeaker_uuidが設定と違います。expected=${voice.speakerUuid}, actual=${speaker.speaker_uuid}`,
      );
    }

    const style = speaker.styles.find((entry) => entry.name === voice.styleName);

    if (!style) {
      throw new Error(`VOICEVOX話者 "${voice.voicevoxName}" にスタイル "${voice.styleName}" が見つかりません。`);
    }

    if (style.id !== voice.styleId) {
      throw new Error(
        `VOICEVOX話者 "${voice.voicevoxName}(${voice.styleName})" のstyle idが設定と違います。expected=${voice.styleId}, actual=${style.id}`,
      );
    }

    console.log(`${speakerKey}: ${voice.voicevoxName}(${voice.styleName}) styleId=${voice.styleId}`);
  }
};

const applyVoiceSettings = (query, voice) => ({
  ...query,
  speedScale: voice.speedScale,
  pitchScale: voice.pitchScale,
  intonationScale: voice.intonationScale,
  volumeScale: voice.volumeScale,
  pauseLengthScale: voice.pauseLengthScale,
});

const synthesize = async (line, text) => {
  const voice = config.voices[line.speaker];

  if (!voice) {
    throw new Error(`speaker "${line.speaker}" のVOICEVOX設定がありません。`);
  }

  const queryResponse = await requestVoicevox('/audio_query', {speaker: voice.styleId, text}, {method: 'POST'});
  const query = applyVoiceSettings(await queryResponse.json(), voice);
  const synthesisResponse = await requestVoicevox('/synthesis', {speaker: voice.styleId}, {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify(query),
  });

  return Buffer.from(await synthesisResponse.arrayBuffer());
};

const main = async () => {
  const speakers = await fetchSpeakers();
  validateVoiceConfig(speakers);
  fs.mkdirSync(outputDir, {recursive: true});

  const updatedScript = [];
  const manifest = [];
  let generatedCount = 0;

  for (const line of scriptLines) {
    if (targetSceneId && line.id !== targetSceneId) {
      updatedScript.push(line);
      const existingEntry = existingManifest.find((entry) => entry.sceneId === line.id);
      if (existingEntry) {
        manifest.push(existingEntry);
      }
      continue;
    }

    const voice = config.voices[line.speaker];
    const audioFile = audioFileForLine(line);
    const outputPath = publicPathForAudio(audioFile);
    fs.mkdirSync(path.dirname(outputPath), {recursive: true});

    const conversion = getVoiceTextConversion(line);
    const voiceText = conversion.resolved;
    if (conversion.changed) {
      console.log(`${line.id} reading conversion`);
      console.log(`  元のvoiceText: ${conversion.source}`);
      console.log(`  変換後: ${voiceText}`);
    }

    const wavBuffer = await synthesize(line, voiceText);
    fs.writeFileSync(outputPath, wavBuffer);

    const audioDurationFrames = wavDurationFrames(wavBuffer);
    const pauseAfterFrames = Number(line.pauseAfterFrames ?? 0);
    const duration = audioDurationFrames + framePadding + pauseAfterFrames;

    updatedScript.push({
      ...line,
      voiceText,
      audioFile,
      duration,
      audioDurationFrames,
      pauseAfterFrames,
    });

    manifest.push({
      sceneId: line.id,
      speaker: line.speaker,
      voicevoxName: voice.voicevoxName,
      speakerUuid: voice.speakerUuid,
      styleName: voice.styleName,
      styleId: voice.styleId,
      text: getDisplayText(line),
      voiceText,
      audioFile,
      duration,
      audioDurationFrames,
      settings: {
        speedScale: voice.speedScale,
        pitchScale: voice.pitchScale,
        intonationScale: voice.intonationScale,
        volumeScale: voice.volumeScale,
        pauseLengthScale: voice.pauseLengthScale,
      },
    });

    console.log(`${line.id}\t${line.speaker}\t${audioFile}\t${duration} frames`);
    generatedCount += 1;
  }

  if (targetSceneId && generatedCount === 0) {
    throw new Error(`scene "${targetSceneId}" が script.json に見つかりません。`);
  }

  fs.writeFileSync(scriptPath, `${JSON.stringify(updatedScript, null, 2)}\n`);
  fs.writeFileSync(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`);
};

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
