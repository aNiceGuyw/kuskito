import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

// Kullanım: node scripts/add-bird.mjs <foto-yolu> <legendary|epic|rare|common> [isim]
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const photosDir = path.join(rootDir, 'photos');
const catalogFile = path.join(rootDir, 'birds-catalog.json');

const RARITY_ALIASES = {
  s: 'legendary', efsanevi: 'legendary', legendary: 'legendary',
  a: 'epic', epik: 'epic', epic: 'epic',
  b: 'rare', nadir: 'rare', rare: 'rare',
  c: 'common', siradan: 'common', sıradan: 'common', common: 'common'
};

const [srcPath, rawRarity = 'common', customName] = process.argv.slice(2);
if (!srcPath || !fs.existsSync(srcPath)) {
  console.error('Kullanım: node scripts/add-bird.mjs <foto-yolu> <legendary|epic|rare|common> [isim]');
  process.exit(1);
}

const rarity = RARITY_ALIASES[rawRarity.toLowerCase()];
if (!rarity) {
  console.error('Geçersiz nadirlik:', rawRarity, '(legendary/epic/rare/common veya s/a/b/c)');
  process.exit(1);
}

const catalog = fs.existsSync(catalogFile) ? JSON.parse(fs.readFileSync(catalogFile, 'utf8')) : [];
const nextNum = catalog.reduce((m, c) => Math.max(m, Number(c.number) || 0), 0) + 1;
const numStr = String(nextNum).padStart(2, '0');
const ext = path.extname(srcPath).toLowerCase() || '.webp';
const destFile = `kus-${numStr}${ext}`;

fs.copyFileSync(srcPath, path.join(photosDir, destFile));

const newEntry = {
  id: `bird-${numStr}`,
  number: nextNum,
  name: customName && customName.trim() ? customName.trim() : `Kuş #${numStr}`,
  file: destFile,
  rarity
};

catalog.push(newEntry);
fs.writeFileSync(catalogFile, JSON.stringify(catalog, null, 2) + '\n', 'utf8');

execFileSync(process.execPath, [path.join(__dirname, 'sync-photos.mjs')], { stdio: 'inherit' });
console.log(`\nSupabase upsert SQL:\ninsert into public.card_catalog (bird_id, bird_number, display_name, rarity) values ('${newEntry.id}', ${newEntry.number}, '${newEntry.name.replace(/'/g, "''")}', '${newEntry.rarity}') on conflict (bird_id) do update set display_name = excluded.display_name, rarity = excluded.rarity, updated_at = now();`);
