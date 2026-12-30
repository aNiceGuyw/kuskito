import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const photosDir = path.join(rootDir, 'photos');
const outFile = path.join(rootDir, 'birds-data.js');

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.gif']);

if (!fs.existsSync(photosDir)) {
  fs.mkdirSync(photosDir, { recursive: true });
}

const files = fs.readdirSync(photosDir)
  .filter((file) => ALLOWED_EXT.has(path.extname(file).toLowerCase()))
  .sort((a, b) => a.localeCompare(b, 'tr', { numeric: true, sensitivity: 'base' }));

if (files.length === 0) {
  console.log('photos/ klasöründe fotoğraf bulunamadı. Örnek kuşlar korunuyor.');
  process.exit(0);
}

const entries = files.map((file, index) => {
  const num = String(index + 1).padStart(2, '0');
  const rawBase = path.basename(file, path.extname(file));
  const isGenericName = /^(?:kus|bird)?[-_ ]*\d+$/i.test(rawBase)
    || /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(rawBase)
    || /^[0-9a-f]{16,}$/i.test(rawBase);
  const cleaned = rawBase.replace(/[_-]+/g, ' ').trim();
  const displayName = isGenericName || !cleaned ? `Kuş #${num}` : cleaned;
  return {
    id: `bird-${num}`,
    name: displayName,
    src: `photos/${encodeURIComponent(file).replace(/%2F/g, '/')}`
  };
});

const content = `// Otomatik oluşturuldu: ${files.length} kuş fotoğrafı (${new Date().toISOString()})
(function () {
  window.DEFAULT_BIRDS = ${JSON.stringify(entries, null, 2)};
  window.USING_PLACEHOLDER_BIRDS = false;
})();
`;

fs.writeFileSync(outFile, content, 'utf8');
console.log(`${files.length} kuş fotoğrafı birds-data.js dosyasına yazıldı.`);
