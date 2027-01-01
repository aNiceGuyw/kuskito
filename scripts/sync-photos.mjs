import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const photosDir = path.join(rootDir, 'photos');
const catalogFile = path.join(rootDir, 'birds-catalog.json');
const outFile = path.join(rootDir, 'birds-data.js');

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);
const VALID_RARITIES = new Set(['common', 'rare', 'epic', 'legendary']);

const args = process.argv.slice(2);
const emitSql = args.includes('--sql');

if (!fs.existsSync(photosDir)) {
  fs.mkdirSync(photosDir, { recursive: true });
}

let catalog = [];
if (fs.existsSync(catalogFile)) {
  catalog = JSON.parse(fs.readFileSync(catalogFile, 'utf8'));
}

const existingByFile = new Map(catalog.map((c) => [c.file, c]));
const diskFiles = fs.readdirSync(photosDir)
  .filter((file) => ALLOWED_EXT.has(path.extname(file).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, 'tr', { numeric: true, sensitivity: 'base' }));

// Append any new files in photos/ that are not yet in birds-catalog.json
let maxNum = catalog.reduce((m, c) => Math.max(m, Number(c.number) || 0), 0);
let addedCount = 0;

for (const file of diskFiles) {
  if (existingByFile.has(file)) continue;
  maxNum += 1;
  const numStr = String(maxNum).padStart(2, '0');
  const entry = {
    id: `bird-${numStr}`,
    number: maxNum,
    name: `Kuş #${numStr}`,
    file,
    rarity: 'common'
  };
  catalog.push(entry);
  existingByFile.set(file, entry);
  addedCount += 1;
}

// Keep only entries whose files exist on disk, sorted by number (preserving customCard!)
const diskSet = new Set(diskFiles);
catalog = catalog
  .filter((c) => diskSet.has(c.file))
  .sort((a, b) => a.number - b.number)
  .map((c) => {
    const out = {
      id: c.id,
      number: c.number,
      name: c.name,
      file: c.file,
      rarity: VALID_RARITIES.has(c.rarity) ? c.rarity : 'common'
    };
    if (c.customCard && typeof c.customCard === 'object') {
      out.customCard = c.customCard;
    }
    return out;
  });

fs.writeFileSync(catalogFile, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

const entries = catalog.map((c) => {
  const out = {
    id: c.id,
    number: c.number,
    name: c.name,
    src: `photos/${encodeURIComponent(c.file).replace(/%2F/g, '/')}`,
    rarity: c.rarity
  };
  if (c.customCard) out.customCard = c.customCard;
  return out;
});

const content = `// Otomatik oluşturuldu: ${entries.length} kuş fotoğrafı (${new Date().toISOString()})
// Tek kaynak: birds-catalog.json — güncellemek için: node scripts/sync-photos.mjs
(function () {
  window.DEFAULT_BIRDS = ${JSON.stringify(entries, null, 2)};
  window.USING_PLACEHOLDER_BIRDS = false;
})();
`;

fs.writeFileSync(outFile, content, 'utf8');

const counts = { legendary: 0, epic: 0, rare: 0, common: 0 };
entries.forEach((e) => { counts[e.rarity] = (counts[e.rarity] || 0) + 1; });

console.log(`${entries.length} kuş birds-data.js dosyasına yazıldı (yeni eklenen: ${addedCount}).`);
console.log('Nadirlik dağılımı:', counts);

if (emitSql) {
  const values = catalog
    .map((c) => `  ('${c.id}', ${c.number}, '${c.name.replace(/'/g, "''")}', '${c.rarity}')`)
    .join(',\n');
  console.log('\n-- Supabase card_catalog upsert SQL:\ninsert into public.card_catalog (bird_id, bird_number, display_name, rarity)\nvalues\n' + values + '\non conflict (bird_id) do update set\n  bird_number = excluded.bird_number,\n  display_name = excluded.display_name,\n  rarity = excluded.rarity,\n  updated_at = now();');
}
