import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const CHARACTER_ROOT = path.join(ROOT, 'public', 'characters');
const PREVIEW_ROOT = path.join(ROOT, 'outputs', 'images', 'other', 'character-normalization');
const SIZE = 1024;

const EXPRESSIONS = [
  'normal',
  'smile',
  'thinking',
  'surprised',
  'pointing',
  'mouth_open',
  'mouth_closed',
  'laughing',
  'crying_big',
  'joy_big',
  'angry_big',
  'shy',
  'fired_up',
];

const CHARACTERS = [
  {
    name: 'enpitchi',
    sourceCandidates: ['enpitchi', 'mascot_a'],
    output: 'enpitchi_normalized',
  },
  {
    name: 'keshippi',
    sourceCandidates: ['keshippi'],
    output: 'keshippi_normalized',
  },
];

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const CRC_TABLE = new Uint32Array(256);

for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[n] = c >>> 0;
}

const crc32 = (buffers) => {
  let c = 0xffffffff;
  for (const buffer of buffers) {
    for (const byte of buffer) {
      c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8);
    }
  }

  return (c ^ 0xffffffff) >>> 0;
};

const readChunks = (buffer) => {
  if (!buffer.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('Not a PNG file');
  }

  const chunks = [];
  let offset = 8;

  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.subarray(offset + 4, offset + 8).toString('ascii');
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    chunks.push({type, data});
    offset += 12 + length;

    if (type === 'IEND') {
      break;
    }
  }

  return chunks;
};

const paeth = (a, b, c) => {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);

  if (pa <= pb && pa <= pc) {
    return a;
  }

  if (pb <= pc) {
    return b;
  }

  return c;
};

const decodePng = (filePath) => {
  const buffer = fs.readFileSync(filePath);
  const chunks = readChunks(buffer);
  const ihdr = chunks.find((chunk) => chunk.type === 'IHDR')?.data;

  if (!ihdr) {
    throw new Error(`Missing IHDR: ${filePath}`);
  }

  const width = ihdr.readUInt32BE(0);
  const height = ihdr.readUInt32BE(4);
  const bitDepth = ihdr[8];
  const colorType = ihdr[9];
  const compression = ihdr[10];
  const filter = ihdr[11];
  const interlace = ihdr[12];

  if (bitDepth !== 8 || colorType !== 6 || compression !== 0 || filter !== 0 || interlace !== 0) {
    throw new Error(
      `Unsupported PNG format: ${filePath}. Expected 8-bit RGBA non-interlaced PNG, got bitDepth=${bitDepth}, colorType=${colorType}, interlace=${interlace}`,
    );
  }

  const compressed = Buffer.concat(chunks.filter((chunk) => chunk.type === 'IDAT').map((chunk) => chunk.data));
  const inflated = zlib.inflateSync(compressed);
  const bpp = 4;
  const stride = width * bpp;
  const pixels = new Uint8ClampedArray(width * height * bpp);
  let sourceOffset = 0;

  for (let y = 0; y < height; y++) {
    const filterType = inflated[sourceOffset++];
    const rowOffset = y * stride;
    const prevRowOffset = (y - 1) * stride;

    for (let x = 0; x < stride; x++) {
      const raw = inflated[sourceOffset++];
      const left = x >= bpp ? pixels[rowOffset + x - bpp] : 0;
      const up = y > 0 ? pixels[prevRowOffset + x] : 0;
      const upLeft = y > 0 && x >= bpp ? pixels[prevRowOffset + x - bpp] : 0;
      let value;

      if (filterType === 0) {
        value = raw;
      } else if (filterType === 1) {
        value = raw + left;
      } else if (filterType === 2) {
        value = raw + up;
      } else if (filterType === 3) {
        value = raw + Math.floor((left + up) / 2);
      } else if (filterType === 4) {
        value = raw + paeth(left, up, upLeft);
      } else {
        throw new Error(`Unsupported PNG filter ${filterType}: ${filePath}`);
      }

      pixels[rowOffset + x] = value & 0xff;
    }
  }

  return {width, height, pixels};
};

const chunk = (type, data = Buffer.alloc(0)) => {
  const typeBuffer = Buffer.from(type, 'ascii');
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32([typeBuffer, data]), 0);

  return Buffer.concat([length, typeBuffer, data, crc]);
};

const encodePng = ({width, height, pixels}) => {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);

  for (let y = 0; y < height; y++) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0;
    Buffer.from(pixels.buffer, pixels.byteOffset + y * stride, stride).copy(raw, rowStart + 1);
  }

  return Buffer.concat([
    PNG_SIGNATURE,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, {level: 9})),
    chunk('IEND'),
  ]);
};

const transparentImage = (width = SIZE, height = SIZE) => ({
  width,
  height,
  pixels: new Uint8ClampedArray(width * height * 4),
});

const alphaAt = (image, x, y) => image.pixels[(y * image.width + x) * 4 + 3];

const getBounds = (image) => {
  let minX = image.width;
  let minY = image.height;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (alphaAt(image, x, y) === 0) {
        continue;
      }

      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }

  if (maxX < 0) {
    throw new Error('Image has no opaque pixels');
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
    centerX: (minX + maxX + 1) / 2,
    centerY: (minY + maxY + 1) / 2,
    footY: maxY,
  };
};

const estimateFaceCenter = (image, bounds) => {
  const left = bounds.minX + bounds.width * 0.24;
  const right = bounds.maxX - bounds.width * 0.24;
  const top = bounds.minY + bounds.height * 0.12;
  const bottom = bounds.minY + bounds.height * 0.64;
  let total = 0;
  let sumX = 0;
  let sumY = 0;

  for (let y = Math.max(0, Math.floor(top)); y <= Math.min(image.height - 1, Math.ceil(bottom)); y++) {
    for (let x = Math.max(0, Math.floor(left)); x <= Math.min(image.width - 1, Math.ceil(right)); x++) {
      const index = (y * image.width + x) * 4;
      const alpha = image.pixels[index + 3];

      if (alpha === 0) {
        continue;
      }

      const red = image.pixels[index];
      const green = image.pixels[index + 1];
      const blue = image.pixels[index + 2];
      const saturation = Math.max(red, green, blue) - Math.min(red, green, blue);
      const darkness = 255 - Math.max(red, green, blue);
      const weight = alpha * (1 + saturation / 255 + darkness / 255);

      total += weight;
      sumX += x * weight;
      sumY += y * weight;
    }
  }

  if (total === 0) {
    return {x: bounds.centerX, y: bounds.minY + bounds.height * 0.42};
  }

  return {x: sumX / total, y: sumY / total};
};

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const sampleBilinear = (image, x, y) => {
  if (x < 0 || y < 0 || x >= image.width - 1 || y >= image.height - 1) {
    return [0, 0, 0, 0];
  }

  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const x1 = x0 + 1;
  const y1 = y0 + 1;
  const dx = x - x0;
  const dy = y - y0;
  const out = [0, 0, 0, 0];

  for (const [px, py, weight] of [
    [x0, y0, (1 - dx) * (1 - dy)],
    [x1, y0, dx * (1 - dy)],
    [x0, y1, (1 - dx) * dy],
    [x1, y1, dx * dy],
  ]) {
    const index = (py * image.width + px) * 4;
    for (let channel = 0; channel < 4; channel++) {
      out[channel] += image.pixels[index + channel] * weight;
    }
  }

  return out.map((value) => Math.round(value));
};

const transformImage = (source, transform) => {
  const output = transparentImage(SIZE, SIZE);
  const {scale, tx, ty} = transform;

  for (let y = 0; y < output.height; y++) {
    for (let x = 0; x < output.width; x++) {
      const sourceX = (x - tx) / scale;
      const sourceY = (y - ty) / scale;
      const [red, green, blue, alpha] = sampleBilinear(source, sourceX, sourceY);

      if (alpha === 0) {
        continue;
      }

      const index = (y * output.width + x) * 4;
      output.pixels[index] = red;
      output.pixels[index + 1] = green;
      output.pixels[index + 2] = blue;
      output.pixels[index + 3] = alpha;
    }
  }

  return output;
};

const pasteNearest = (target, source, dx, dy, drawChecker = false) => {
  if (drawChecker) {
    for (let y = 0; y < source.height; y++) {
      for (let x = 0; x < source.width; x++) {
        const targetX = dx + x;
        const targetY = dy + y;

        if (targetX < 0 || targetY < 0 || targetX >= target.width || targetY >= target.height) {
          continue;
        }

        const shade = (Math.floor(x / 16) + Math.floor(y / 16)) % 2 === 0 ? 242 : 228;
        const targetIndex = (targetY * target.width + targetX) * 4;
        target.pixels[targetIndex] = shade;
        target.pixels[targetIndex + 1] = shade;
        target.pixels[targetIndex + 2] = shade;
        target.pixels[targetIndex + 3] = 255;
      }
    }
  }

  for (let y = 0; y < source.height; y++) {
    for (let x = 0; x < source.width; x++) {
      const sourceIndex = (y * source.width + x) * 4;
      const alpha = source.pixels[sourceIndex + 3] / 255;

      if (alpha === 0) {
        continue;
      }

      const targetX = dx + x;
      const targetY = dy + y;

      if (targetX < 0 || targetY < 0 || targetX >= target.width || targetY >= target.height) {
        continue;
      }

      const targetIndex = (targetY * target.width + targetX) * 4;
      const inverse = 1 - alpha;
      target.pixels[targetIndex] = Math.round(source.pixels[sourceIndex] * alpha + target.pixels[targetIndex] * inverse);
      target.pixels[targetIndex + 1] = Math.round(source.pixels[sourceIndex + 1] * alpha + target.pixels[targetIndex + 1] * inverse);
      target.pixels[targetIndex + 2] = Math.round(source.pixels[sourceIndex + 2] * alpha + target.pixels[targetIndex + 2] * inverse);
      target.pixels[targetIndex + 3] = Math.round(255 * alpha + target.pixels[targetIndex + 3] * inverse);
    }
  }
};

const pasteScaledNearest = (target, source, dx, dy, width, height) => {
  for (let y = 0; y < height; y++) {
    const sourceY = Math.min(source.height - 1, Math.floor((y / height) * source.height));

    for (let x = 0; x < width; x++) {
      const sourceX = Math.min(source.width - 1, Math.floor((x / width) * source.width));
      const sourceIndex = (sourceY * source.width + sourceX) * 4;
      const alpha = source.pixels[sourceIndex + 3] / 255;
      const targetX = dx + x;
      const targetY = dy + y;

      if (targetX < 0 || targetY < 0 || targetX >= target.width || targetY >= target.height) {
        continue;
      }

      const targetIndex = (targetY * target.width + targetX) * 4;
      const inverse = 1 - alpha;
      target.pixels[targetIndex] = Math.round(source.pixels[sourceIndex] * alpha + target.pixels[targetIndex] * inverse);
      target.pixels[targetIndex + 1] = Math.round(source.pixels[sourceIndex + 1] * alpha + target.pixels[targetIndex + 1] * inverse);
      target.pixels[targetIndex + 2] = Math.round(source.pixels[sourceIndex + 2] * alpha + target.pixels[targetIndex + 2] * inverse);
      target.pixels[targetIndex + 3] = 255;
    }
  }
};

const fillChecker = (target, dx, dy, width, height) => {
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const targetX = dx + x;
      const targetY = dy + y;
      const shade = (Math.floor(x / 16) + Math.floor(y / 16)) % 2 === 0 ? 242 : 228;
      const targetIndex = (targetY * target.width + targetX) * 4;
      target.pixels[targetIndex] = shade;
      target.pixels[targetIndex + 1] = shade;
      target.pixels[targetIndex + 2] = shade;
      target.pixels[targetIndex + 3] = 255;
    }
  }
};

const makePreview = (items, outputPath) => {
  const cell = 192;
  const labelHeight = 24;
  const columns = 4;
  const rows = Math.ceil(items.length / columns);
  const preview = transparentImage(columns * cell * 2, rows * (cell + labelHeight));

  for (let i = 0; i < preview.pixels.length; i += 4) {
    preview.pixels[i] = 255;
    preview.pixels[i + 1] = 255;
    preview.pixels[i + 2] = 255;
    preview.pixels[i + 3] = 255;
  }

  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const col = index % columns;
    const row = Math.floor(index / columns);
    const x = col * cell * 2;
    const y = row * (cell + labelHeight);

    fillChecker(preview, x, y, cell, cell);
    fillChecker(preview, x + cell, y, cell, cell);
    pasteScaledNearest(preview, item.before, x, y, cell, cell);
    pasteScaledNearest(preview, item.after, x + cell, y, cell, cell);
  }

  fs.writeFileSync(outputPath, encodePng(preview));
};

const resolveSourceDir = (character) => {
  for (const candidate of character.sourceCandidates) {
    const directory = path.join(CHARACTER_ROOT, candidate);

    if (fs.existsSync(directory)) {
      return {directory, actualName: candidate};
    }
  }

  return null;
};

const analyze = (image) => {
  const bounds = getBounds(image);
  const face = estimateFaceCenter(image, bounds);

  return {bounds, face};
};

const normalizeCharacter = (character) => {
  const source = resolveSourceDir(character);

  if (!source) {
    console.warn(`Skip ${character.name}: source directory not found (${character.sourceCandidates.join(', ')})`);
    return [];
  }

  const outputDir = path.join(CHARACTER_ROOT, character.output);
  fs.mkdirSync(outputDir, {recursive: true});
  fs.mkdirSync(PREVIEW_ROOT, {recursive: true});

  const images = new Map();
  const analyses = new Map();

  for (const expression of EXPRESSIONS) {
    const filePath = path.join(source.directory, `${expression}.png`);

    if (!fs.existsSync(filePath)) {
      console.warn(`Missing ${filePath}`);
      continue;
    }

    const image = decodePng(filePath);

    if (image.width !== SIZE || image.height !== SIZE) {
      throw new Error(`${filePath} must be ${SIZE}x${SIZE}, got ${image.width}x${image.height}`);
    }

    images.set(expression, image);
    analyses.set(expression, analyze(image));
  }

  const base = analyses.get('normal');

  if (!base) {
    throw new Error(`Missing normal.png for ${character.name}`);
  }

  const previewItems = [];
  const report = [];

  for (const expression of EXPRESSIONS) {
    const image = images.get(expression);
    const metrics = analyses.get(expression);

    if (!image || !metrics) {
      continue;
    }

    const sourceDistance = Math.max(1, metrics.bounds.footY - metrics.face.y);
    const baseDistance = Math.max(1, base.bounds.footY - base.face.y);
    const scale = clamp(baseDistance / sourceDistance, 0.94, 1.06);
    const tx = base.face.x - metrics.face.x * scale;
    const tyFromFace = base.face.y - metrics.face.y * scale;
    const tyFromFoot = base.bounds.footY - metrics.bounds.footY * scale;
    const ty = tyFromFoot * 0.72 + tyFromFace * 0.28;
    const normalized = transformImage(image, {scale, tx, ty});
    const outputFile = path.join(outputDir, `${expression}.png`);

    fs.writeFileSync(outputFile, encodePng(normalized));
    previewItems.push({before: image, after: normalized});

    const afterMetrics = analyze(normalized);
    report.push({
      character: character.name,
      source: source.actualName,
      expression,
      output: path.relative(ROOT, outputFile).replaceAll(path.sep, '/'),
      translateX: Number(tx.toFixed(2)),
      translateY: Number(ty.toFixed(2)),
      scale: Number(scale.toFixed(4)),
      footError: Number((afterMetrics.bounds.footY - base.bounds.footY).toFixed(2)),
      faceErrorX: Number((afterMetrics.face.x - base.face.x).toFixed(2)),
      faceErrorY: Number((afterMetrics.face.y - base.face.y).toFixed(2)),
    });
  }

  const previewPath = path.join(PREVIEW_ROOT, `${character.name}-before-after.png`);
  makePreview(previewItems, previewPath);

  fs.writeFileSync(
    path.join(outputDir, 'normalization-report.json'),
    JSON.stringify(
      {
        character: character.name,
        sourceDirectory: path.relative(ROOT, source.directory).replaceAll(path.sep, '/'),
        outputDirectory: path.relative(ROOT, outputDir).replaceAll(path.sep, '/'),
        preview: path.relative(ROOT, previewPath).replaceAll(path.sep, '/'),
        base: {
          footY: Number(base.bounds.footY.toFixed(2)),
          faceX: Number(base.face.x.toFixed(2)),
          faceY: Number(base.face.y.toFixed(2)),
        },
        adjustments: report,
      },
      null,
      2,
    ),
  );

  return report;
};

const main = () => {
  const report = CHARACTERS.flatMap((character) => normalizeCharacter(character));

  console.log('character,source,expression,translateX,translateY,scale,footError,faceErrorX,faceErrorY,output');
  for (const item of report) {
    console.log(
      [
        item.character,
        item.source,
        item.expression,
        item.translateX,
        item.translateY,
        item.scale,
        item.footError,
        item.faceErrorX,
        item.faceErrorY,
        item.output,
      ].join(','),
    );
  }

  const remaining = report.filter(
    (item) => Math.abs(item.footError) > 3 || Math.abs(item.faceErrorX) > 8 || Math.abs(item.faceErrorY) > 8,
  );

  if (remaining.length > 0) {
    console.log('\nPotential remaining offsets to review:');
    for (const item of remaining) {
      console.log(
        `- ${item.character}/${item.expression}: footError=${item.footError}px, faceError=(${item.faceErrorX}px, ${item.faceErrorY}px)`,
      );
    }
  } else {
    console.log('\nNo large residual offsets detected by the automatic estimator.');
  }
};

main();
