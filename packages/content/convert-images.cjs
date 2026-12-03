const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const sharp = require('sharp');
const exhibits = require('./exhibits.json');
const rooms = require('./rooms.json');

const maxBytes = 200_000;
const defaultOutput = path.resolve(__dirname, '../../apps/web/public/exhibits');
const assetNames = new Map();
for (const item of [...exhibits, ...rooms]) {
  const name = path.posix.basename(item.imageUrl ?? item.coverUrl, '.webp');
  assetNames.set(name, name);
  assetNames.set(item.slug, name);
}

async function encode(source) {
  const { data, info } = await sharp(source)
    .autoOrient()
    .resize(1200, 800, { fit: 'cover', position: 'centre' })
    .flatten({ background: '#fff5dc' })
    .toColourspace('srgb')
    .raw()
    .toBuffer({ resolveWithObject: true });
  const bitmap = sharp(data, { raw: info });
  for (const quality of [88, 80, 72, 64, 52, 40, 28, 16, 4, 1]) {
    const output = await bitmap.clone().webp({ quality, effort: 5 }).toBuffer();
    if (output.length < maxBytes) return output;
  }
  // Smooth unusually noisy originals while preserving the required canvas size.
  for (const sigma of [1, 2, 4, 8]) {
    const output = await bitmap.clone().blur(sigma).webp({ quality: 25 }).toBuffer();
    if (output.length < maxBytes) return output;
  }
  throw new Error(`Unable to fit ${source} under ${maxBytes} bytes`);
}

async function main() {
  const [input, output = defaultOutput, mappingPath] = process.argv.slice(2);
  if (!input || process.argv.length > 5) {
    throw new Error('Usage: node convert-images.cjs INPUT_FOLDER [OUTPUT_FOLDER] [FILENAME_MAP.json]');
  }
  const aliases = mappingPath ? JSON.parse(await fs.readFile(mappingPath, 'utf8')) : {};
  const entries = await fs.readdir(input, { withFileTypes: true });
  const jobs = new Map();
  for (const entry of entries) {
    if (!entry.isFile() || !/\.(jpe?g|png)$/i.test(entry.name)) continue;
    const key = Object.hasOwn(aliases, entry.name) ? aliases[entry.name] : path.parse(entry.name).name;
    const slug = assetNames.get(key);
    if (!slug) throw new Error(`Unknown image "${entry.name}". Name it after a catalog slug or supply a filename map.`);
    if (jobs.has(slug)) throw new Error(`Two inputs map to ${slug}.webp: ${jobs.get(slug)} and ${entry.name}`);
    jobs.set(slug, entry.name);
  }
  if (!jobs.size) throw new Error('The input folder contains no JPEG or PNG files.');
  await fs.mkdir(output, { recursive: true });
  for (const [slug, filename] of jobs) {
    const buffer = await encode(path.join(input, filename));
    const destination = path.join(output, slug + '.webp');
    const temporary = destination + '.' + randomUUID() + '.tmp';
    try {
      await fs.writeFile(temporary, buffer, { flag: 'wx' });
      await fs.rename(temporary, destination);
    } finally {
      await fs.rm(temporary, { force: true });
    }
    console.log(`${slug}.webp  ${buffer.length} bytes`);
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
