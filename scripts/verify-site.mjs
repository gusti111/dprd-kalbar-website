import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const pages = [
  'index.html',
  'profil.html',
  'pimpinan.html',
  'anggota.html',
  'berita.html',
  'informasi-publik.html',
  'agenda.html',
  'legislasi.html',
  'baca-berita.html',
];
const requiredAssets = [
  'assets/css/site.css',
  'assets/js/site.js',
  'assets/js/members.js',
  'assets/css/experience.css',
  'assets/js/experience.js',
  'assets/js/portal.js',
  'assets/css/portal.css',
  'assets/images/image-unavailable.svg',
];
const errors = [];
const pass = (message) => console.log(`✓ ${message}`);
const fail = (message) => errors.push(message);

for (const asset of requiredAssets) {
  if (fs.existsSync(path.join(root, asset))) pass(`Asset tersedia: ${asset}`);
  else fail(`Asset tidak ditemukan: ${asset}`);
}

for (const page of pages) {
  const file = path.join(root, page);
  if (!fs.existsSync(file)) {
    fail(`Halaman tidak ditemukan: ${page}`);
    continue;
  }

  const html = fs.readFileSync(file, 'utf8');
  const ids = [...html.matchAll(/\bid=["']([^"']+)["']/g)].map((match) => match[1]);
  const duplicateIds = ids.filter((value, index) => ids.indexOf(value) !== index);

  if (!/^<!doctype html>/i.test(html.trim())) fail(`${page}: doctype HTML tidak ada`);
  if (!/<html\b[^>]*\blang=["']id["']/i.test(html)) fail(`${page}: atribut lang=id tidak ada`);
  if (!/<meta\b[^>]*name=["']viewport["']/i.test(html)) fail(`${page}: meta viewport tidak ada`);
  if (!/<title>[^<]+<\/title>/i.test(html)) fail(`${page}: title tidak ada`);
  if (!/<meta\b[^>]*name=["']description["']/i.test(html)) fail(page + ': meta description tidak ada');
  for (const property of ['og:type', 'og:locale', 'og:site_name', 'og:title', 'og:description']) {
    const quotedDouble = 'property="' + property + '"';
    const quotedSingle = "property='" + property + "'";
    if (!html.includes(quotedDouble) && !html.includes(quotedSingle)) {
      fail(page + ': Open Graph ' + property + ' tidak ada');
    }
  }
  if (!/https:\/\/diskominfo\.kalbarprov\.go\.id\/akcaya-logo\.png/i.test(html)) {
    fail(page + ': rujukan gambar lambang AKCAYA resmi tidak ditemukan');
  } else pass('Rujukan lambang AKCAYA ditemukan: ' + page);
  if ((html.match(/<main\b/gi) ?? []).length !== 1) fail(`${page}: harus memiliki tepat satu elemen main`);
  if (duplicateIds.length) fail(`${page}: ID ganda: ${[...new Set(duplicateIds)].join(', ')}`);

  const images = html.match(/<img\b[^>]*>/gi) ?? [];
  for (const image of images) {
    if (!/\balt=["'][^"']*["']/i.test(image)) fail(`${page}: gambar tanpa atribut alt`);
  }

  const anchors = html.match(/<a\b[^>]*>/gi) ?? [];
  for (const anchor of anchors) {
    if (/\btarget=["']_blank["']/i.test(anchor) && !/\brel=["'][^"']*\bnoopener\b[^"']*["']/i.test(anchor)) {
      fail(`${page}: tautan target=_blank tanpa rel=noopener`);
    }
  }

  const frames = html.match(/<iframe\b[^>]*>/gi) ?? [];
  for (const frame of frames) {
    if (!/\btitle=["'][^"']+["']/i.test(frame)) fail(`${page}: iframe tanpa judul aksesibel`);
    if (/youtube\.com\/embed/i.test(frame) && !/youtube-nocookie\.com\/embed/i.test(frame)) {
      fail(`${page}: video YouTube sebaiknya menggunakan domain embed privasi`);
    }
  }

  const references = [...html.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)].map((match) => match[1]);
  for (const reference of references) {
    if (!reference || /^(?:https?:|mailto:|tel:|data:|javascript:|blob:)/i.test(reference)) continue;
    const [rawPath, rawHash] = reference.split('#');
    if (!rawPath) {
      const targetId = rawHash ? decodeURIComponent(rawHash) : '';
      if (targetId && !ids.includes(targetId)) fail(`${page}: target fragment #${targetId} tidak ditemukan`);
      continue;
    }
    const cleanPath = decodeURIComponent(rawPath.split('?')[0]);
    if (cleanPath.startsWith('/')) continue;
    const resolved = path.normalize(path.join(path.dirname(file), cleanPath));
    if (!resolved.startsWith(root + path.sep) && resolved !== root) {
      fail(`${page}: referensi keluar dari root: ${reference}`);
      continue;
    }
    if (!fs.existsSync(resolved)) fail(`${page}: referensi lokal tidak ditemukan: ${reference}`);
  }

  if (duplicateIds.length === 0) pass(`Struktur dasar valid: ${page}`);
}

const cssFiles = ['assets/css/site.css', 'assets/css/experience.css'];
for (const cssPath of cssFiles) {
  const cssFile = path.join(root, cssPath);
  if (!fs.existsSync(cssFile)) continue;
  const css = fs.readFileSync(cssFile, 'utf8');
  const opens = (css.match(/{/g) ?? []).length;
  const closes = (css.match(/}/g) ?? []).length;
  if (opens !== closes) fail(`CSS: kurung kurawal tidak seimbang (${opens} pembuka, ${closes} penutup)`);
  else pass('Kurung kurawal CSS seimbang');
  if (!/prefers-reduced-motion\s*:\s*reduce/.test(css)) fail('CSS: dukungan prefers-reduced-motion tidak ditemukan');
  else pass('Dukungan prefers-reduced-motion tersedia');
}

const portalJs = fs.readFileSync(path.join(root, 'assets/js/portal.js'), 'utf8');
if (!portalJs.includes('data-portal-card')) fail('Filter direktori portal tidak ditemukan');
else pass('Filter direktori agenda dan legislasi tersedia');

const js = fs.readFileSync(path.join(root, 'assets/js/site.js'), 'utf8');
if (!js.includes('const index=[')) fail('Indeks pencarian lokal tidak ditemukan');
else pass('Indeks pencarian lokal tersedia');

const membersPage = fs.readFileSync(path.join(root, 'anggota.html'), 'utf8');
if (!membersPage.includes('assets/js/members.js')) fail('anggota.html: fitur pencarian/filter daftar anggota tidak dimuat');
else pass('Pencarian dan filter daftar anggota dimuat');

const newsPage = fs.readFileSync(path.join(root, 'berita.html'), 'utf8');
if (!/assets\/js\/experience\.js/.test(newsPage)) fail('berita.html: pembaca internal tidak memuat experience.js');
else pass('Pembaca berita internal dimuat pada halaman berita');

const homepage = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const heroStart = homepage.indexOf('<section class="hero"');
const heroEnd = homepage.indexOf('</section>', heroStart);
const heroMarkup = heroStart >= 0 && heroEnd >= 0 ? homepage.slice(heroStart, heroEnd + 10) : '';
if (heroMarkup.includes('y1F5LUtmVvc')) fail('Hero beranda masih memuat video Adpim lama yang bukan montase portal Pemprov');
else pass('Hero tidak lagi memuat video Adpim yang tidak sesuai');
if (!homepage.includes('https://kalbarprov.go.id/?googtrans=/id/en')) fail('Tautan hero ke portal video Pemprov tidak ditemukan');
else pass('Hero menautkan sumber video pada portal resmi Pemprov Kalbar');
const gallerySegment = homepage.match(/<div class=["']photo-gallery-grid["']>([\s\S]*?)<div class=["']video-section-head/);
const galleryCards = gallerySegment ? (gallerySegment[1].match(/<article class=["']photo-story-card\b/g) ?? []).length : 0;
if (galleryCards !== 6) fail('Galeri homepage: harus memiliki 6 kartu dalam satu wrapper, ditemukan ' + galleryCards);
else pass('Enam kartu dokumentasi berada dalam satu wrapper galeri');
if (errors.length) {
  console.error('\nPemeriksaan struktur menemukan masalah:');
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log('\nSemua pemeriksaan struktur lulus.');
}
