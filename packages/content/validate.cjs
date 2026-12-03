const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { roomsFileSchema, exhibitsFileSchema, toursFileSchema } = require('@museum/shared');

const rooms = roomsFileSchema.parse(require('./rooms.json'));
const exhibits = exhibitsFileSchema.parse(require('./exhibits.json'));
const tours = toursFileSchema.parse(require('./tours.json'));
const sentences = new Intl.Segmenter('en', { granularity: 'sentence' });

function checkSentences(text, min, max, field) {
  const count = Array.from(sentences.segment(text)).length;
  assert(count >= min && count <= max, `${field} has ${count} sentences (expected ${min}–${max})`);
}

function uniqueSlugs(items, label) {
  const slugs = new Set();
  for (const { slug } of items) {
    assert(!slugs.has(slug), `Duplicate ${label} slug: ${slug}`);
    slugs.add(slug);
  }
  return slugs;
}

const roomSlugs = uniqueSlugs(rooms, 'room');
const exhibitSlugs = uniqueSlugs(exhibits, 'exhibit');
uniqueSlugs(tours, 'tour');

for (const room of rooms) {
  assert.equal(room.coverUrl, `/exhibits/room-${room.slug}.webp`);
  checkSentences(room.description, 2, 2, room.slug);
}

for (const exhibit of exhibits) {
  const { slug, story, tags } = exhibit;
  assert(roomSlugs.has(exhibit.roomSlug), `${slug}: unknown room ${exhibit.roomSlug}`);
  assert.equal(exhibit.imageUrl, `/exhibits/${slug}.webp`);
  const words = story.trim().split(/\s+/).length;
  assert(words >= 120 && words <= 180, `${slug}: story has ${words} words`);
  assert(tags.length >= 3 && tags.length <= 5 && tags.every(tag => /^[a-z]+$/.test(tag)), `${slug}: invalid tags`);
  checkSentences(exhibit.summary, 1, 2, `${slug} summary`);
  checkSentences(exhibit.impact, 1, 2, `${slug} impact`);
  checkSentences(exhibit.imageAlt, 1, 1, `${slug} imageAlt`);
}

for (const tour of tours) {
  assert(tour.stops.length >= 5 && tour.stops.length <= 7, `${tour.slug}: expected 5–7 stops`);
  for (const { exhibitSlug, narration } of tour.stops) {
    assert(exhibitSlugs.has(exhibitSlug), `${tour.slug}: unknown exhibit ${exhibitSlug}`);
    checkSentences(narration, 2, 3, `${tour.slug} at ${exhibitSlug}`);
  }
}

const imageDir = path.resolve(__dirname, '../../apps/web/public');
const credits = new Map(require('./credits.json').map(credit => [credit.slug, credit]));
const imageStems = [...exhibits.map(e => e.slug), ...rooms.map(r => `room-${r.slug}`)];
let pendingCredits = 0;
for (const stem of imageStems) {
  assert(fs.existsSync(path.join(imageDir, 'exhibits', `${stem}.webp`)), `Missing image exhibits/${stem}.webp`);
  const credit = credits.get(stem);
  assert(credit, `${stem}: no entry in credits.json`);
  assert(['commons', 'generated'].includes(credit.source), `${stem}: unknown credit source ${credit.source}`);
  if (credit.source === 'commons' && !(credit.creator && credit.license && credit.fileUrl)) pendingCredits++;
}
assert.equal(credits.size, imageStems.length, 'credits.json lists images that are not in the catalog');
if (pendingCredits) console.warn(`${pendingCredits} Commons credits still need creator, license and fileUrl.`);

const past = exhibits.filter(exhibit => exhibit.year <= 2026).length;
const stops = tours.reduce((total, tour) => total + tour.stops.length, 0);
console.log(`Validated ${rooms.length} rooms, ${exhibits.length} exhibits (${past} past, ${exhibits.length - past} future), ${tours.length} tours and ${stops} stops.`);
