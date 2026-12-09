import { test, expect } from '@playwright/test';

const pages = [
  { path: '/', slug: 'beranda', title: /DPRD Kalimantan Barat/ },
  { path: '/profil.html', slug: 'profil', title: /Profil DPRD Kalbar/ },
  { path: '/pimpinan.html', slug: 'pimpinan', title: /Pimpinan DPRD Kalbar/ },
  { path: '/anggota.html', slug: 'anggota', title: /Anggota DPRD Kalbar/ },
  { path: '/berita.html', slug: 'berita', title: /Berita DPRD Kalbar/ },
  { path: '/informasi-publik.html', slug: 'informasi-publik', title: /Informasi Publik DPRD Kalbar/ },
  { path: '/agenda.html', slug: 'agenda', title: /Agenda — DPRD Kalimantan Barat/ },
  { path: '/legislasi.html', slug: 'legislasi', title: /Legislasi — DPRD Kalimantan Barat/ },
  { path: '/baca-berita.html?id=kunjungan-prolegma-mpm', slug: 'pembaca-berita', title: /Kunjungan Program Legislatif Mahasiswa MPM POLNEP — DPRD Kalimantan Barat/ },
];

const viewportWidths = [320, 360, 375, 390, 430, 540, 620, 768, 820, 861, 1024, 1280, 1440, 1920, 2560];

test.describe('responsive layout across common device widths', () => {
  for (const width of viewportWidths) {
    test(`all public pages fit a ${width}px viewport without horizontal clipping`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });

      for (const route of pages) {
        await page.goto(route.path, { waitUntil: 'domcontentloaded' });
        await expect(page).toHaveTitle(route.title);
        await expect(page.locator('main')).toBeVisible();

        const layout = await page.evaluate(() => {
          const viewport = window.innerWidth;
          const documentWidth = document.documentElement.scrollWidth;
          const bodyWidth = document.body.scrollWidth;
          const allElements = [...document.body.querySelectorAll('*')];
          const rounded = (value) => Math.round(value * 10) / 10;
          const clipModes = new Set(['hidden', 'clip', 'auto', 'scroll']);
          const offenders = allElements.flatMap((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0) return [];
            let clipAncestor = null;
            for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
              const parentStyle = getComputedStyle(parent);
              if (clipModes.has(parentStyle.overflowX)) {
                const parentRect = parent.getBoundingClientRect();
                clipAncestor = {
                  tag: parent.tagName.toLowerCase(),
                  className: typeof parent.className === 'string' ? parent.className : '',
                  overflowX: parentStyle.overflowX,
                  left: rounded(parentRect.left),
                  right: rounded(parentRect.right),
                  clientWidth: parent.clientWidth,
                  scrollWidth: parent.scrollWidth,
                };
                break;
              }
            }
            // Ignore elements intentionally outside the viewport but clipped by a scroll or clipping ancestor.
            if ((rect.left >= -1 && rect.right <= viewport + 1) || clipAncestor) return [];
            return [{
              tag: element.tagName.toLowerCase(),
              className: typeof element.className === 'string' ? element.className : '',
              id: element.id || '',
              left: rounded(rect.left),
              right: rounded(rect.right),
              width: rounded(rect.width),
              position: style.position,
              overflowX: style.overflowX,
              scrollWidth: element.scrollWidth,
              clientWidth: element.clientWidth,
              clipAncestor,
            }];
          }).sort((a, b) => b.right - a.right).slice(0, 30);
          const scrollOwners = [document.documentElement, document.body, ...allElements]
            .filter((element) => element.scrollWidth > element.clientWidth + 1)
            .map((element) => {
              const rect = element.getBoundingClientRect();
              const style = getComputedStyle(element);
              return {
                tag: element.tagName.toLowerCase(),
                className: typeof element.className === 'string' ? element.className : '',
                id: element.id || '',
                left: rounded(rect.left),
                right: rounded(rect.right),
                clientWidth: element.clientWidth,
                scrollWidth: element.scrollWidth,
                overflowX: style.overflowX,
                position: style.position,
              };
            }).sort((a, b) => (b.scrollWidth - b.clientWidth) - (a.scrollWidth - a.clientWidth)).slice(0, 30);
          const uncontainedOverflowSources = allElements.flatMap((element) => {
            const rect = element.getBoundingClientRect();
            const style = getComputedStyle(element);
            if (style.overflowX !== 'visible' || element.scrollWidth <= element.clientWidth + 1) return [];
            if (rect.left + element.scrollWidth <= viewport + 1) return [];
            return [{
              tag: element.tagName.toLowerCase(),
              className: typeof element.className === 'string' ? element.className : '',
              id: element.id || '',
              left: rounded(rect.left),
              right: rounded(rect.right),
              clientWidth: element.clientWidth,
              scrollWidth: element.scrollWidth,
              contentRight: rounded(rect.left + element.scrollWidth),
            }];
          }).sort((a, b) => b.contentRight - a.contentRight).slice(0, 20);
          const pseudoOverflow = allElements.flatMap((element) => ['::before', '::after'].flatMap((pseudo) => {
            const style = getComputedStyle(element, pseudo);
            if (style.content === 'none' || style.content === 'normal' || style.display === 'none') return [];
            const host = element.getBoundingClientRect();
            const width = Number.parseFloat(style.width);
            const left = Number.parseFloat(style.left);
            const right = Number.parseFloat(style.right);
            if (style.position !== 'absolute' && style.position !== 'fixed') return [];
            const pseudoLeft = Number.isFinite(left) ? host.left + left : Number.isFinite(right) && Number.isFinite(width) ? host.right - right - width : host.left;
            const pseudoRight = Number.isFinite(width) ? pseudoLeft + width : host.right;
            if (pseudoLeft >= -1 && pseudoRight <= viewport + 1) return [];
            return [{
              host: element.tagName.toLowerCase() + (typeof element.className === 'string' && element.className ? '.' + String(element.className).trim().replace(/\\s+/g, '.') : ''),
              pseudo,
              left: rounded(pseudoLeft),
              right: rounded(pseudoRight),
              width: style.width,
              position: style.position,
              transform: style.transform,
            }];
          }));
          return { viewport, documentWidth, bodyWidth, offenders, scrollOwners, uncontainedOverflowSources, pseudoOverflow: pseudoOverflow.slice(0, 20) };
        });

        expect(layout.documentWidth, `${route.path} at ${width}px: document width; layout=${JSON.stringify(layout)}`).toBeLessThanOrEqual(width);
        expect(layout.bodyWidth, `${route.path} at ${width}px: body width`).toBeLessThanOrEqual(width);
        expect(layout.offenders, `${route.path} at ${width}px: visible layout elements outside viewport`).toEqual([]);

        const imagesWithoutAlt = await page.locator('img:not([alt])').count();
        expect(imagesWithoutAlt, `${route.path} contains images without alt attributes`).toBe(0);
      }
    });
  }
});

test('capture full-page desktop and mobile evidence for all pages', async ({ page }, testInfo) => {
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
    for (const route of pages) {
      await page.goto(route.path, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('main')).toBeVisible();
      const fileName = `${width}px-${route.slug}.png`;
      await page.screenshot({
        path: testInfo.outputPath(fileName),
        fullPage: true,
        animations: 'disabled',
      });
    }
  }
});

test('mobile navigation opens, navigates, and closes', async ({ page }) => {
  for (const width of [320, 375, 390, 430, 620]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const toggle = page.locator('.mobile-toggle');
    const nav = page.locator('.main-nav');
    await expect(toggle).toBeVisible();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(nav).toBeVisible();
    await expect(nav.locator('a')).toHaveCount(7);

    await nav.getByRole('link', { name: 'Profil DPRD' }).click();
    await expect(page).toHaveURL(/\/profil\.html$/);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  }
});

test('local search returns the verified Prolegma MPM publication', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.locator('.search-trigger').click();
  await expect(page.locator('#search-panel')).toBeVisible();
  await page.locator('#site-search').fill('Prolegma');
  await expect(page.locator('#search-results a').filter({ hasText: 'Kunjungan Prolegma MPM POLNEP' })).toBeVisible();
});

test('hero carousel controls update the active slide and pause state', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#hero-current')).toHaveText('01');

  await page.locator('#hero-next').click();
  await expect(page.locator('#hero-current')).toHaveText('02');
  await expect(page.locator('.hero-slide[data-slide="1"]')).toHaveAttribute('aria-hidden', 'false');

  await page.locator('#hero-pause').click();
  await expect(page.locator('#hero-pause')).toHaveAttribute('aria-label', 'Lanjutkan slider otomatis');
});

test('the self-hosted project mark loads in each page header and footer', async ({ page }) => {
  for (const route of pages) {
    await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    for (const selector of ['header .brand-mark img', 'footer .brand-mark img']) {
      const emblem = page.locator(selector);
      await expect(emblem).toBeVisible();
      await expect(emblem).toHaveAttribute('src', 'favicon.svg');
      await expect.poll(async () => emblem.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
  }
});

test('scroll reveal hides on exit and replays when the content enters again', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const target = page.locator('.photo-story-card').first();
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveClass(/is-visible/);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(target).not.toHaveClass(/is-visible/);
  await target.scrollIntoViewIfNeeded();
  await expect(target).toHaveClass(/is-visible/);
});


test('the local project mark stays contained in the brand area', async ({ page }) => {
  for (const route of pages) {
    await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    for (const selector of ['header .brand-mark img', 'footer .brand-mark img']) {
      const img = page.locator(selector);
      await expect(img).toBeVisible();
      await expect.poll(async () => img.evaluate((node) => node.complete && node.naturalWidth > 0)).toBe(true);
      const size = await img.boundingBox();
      expect(size.width).toBeLessThanOrEqual(48);
      expect(size.height).toBeLessThanOrEqual(62);
    }
  }
});

test('news page separates 2026 publications from dated archive and contains sourced media', async ({ page }) => {
  await page.goto('/berita.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.news-card-grid .news-archive-card')).toHaveCount(10);
  await expect(page.locator('.archive-highlights-grid .archive-highlight')).toHaveCount(4);
  await expect(page.locator('.media-story-grid .media-story')).toHaveCount(3);
  await expect(page.locator('.video-gallery-grid .video-card')).toHaveCount(2);
  await expect(page.locator('.video-gallery-grid iframe[title]')).toHaveCount(2);
});

test('public information page has a compact source directory and reading guide', async ({ page }) => {
  await page.goto('/informasi-publik.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.public-access-layout')).toBeVisible();
  await expect(page.locator('.public-source-row')).toHaveCount(5);
  await expect(page.locator('.public-checks-grid .public-check-card')).toHaveCount(3);
});

test('back-to-top control appears after scrolling and returns to the start', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => window.scrollTo(0, 1100));
  const control = page.locator('.back-to-top');
  await expect(control).toHaveClass(/is-visible/);
  await control.click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(5);
});

test('reduced motion preference disables automatic carousel playback', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#hero-pause')).toHaveAttribute('aria-label', 'Lanjutkan slider otomatis');
});


test('homepage embeds a muted hero video and exposes an in-page player popup', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const hero = page.locator('.hero-video-background');
  await expect(hero).toBeVisible();
  await expect(hero.locator('iframe')).toHaveAttribute('src', /autoplay=1&mute=1/);
  const heroBox = await page.locator('.hero').boundingBox();
  const videoBox = await hero.locator('iframe').boundingBox();
  expect(videoBox.width).toBeGreaterThanOrEqual(heroBox.width);
  expect(videoBox.height).toBeGreaterThanOrEqual(heroBox.height);
  await page.locator('.hero-media-action .hero-video-open').click();
  await expect(page.locator('dialog.media-dialog')).toBeVisible();
  await expect(page.locator('dialog.media-dialog iframe')).toHaveAttribute('src', /autoplay=1/);
  await page.locator('.media-dialog-close').click();
  await expect(page.locator('dialog.media-dialog')).not.toBeVisible();
});

test('homepage photo gallery has working controls and in-page lightbox', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const gallery = page.locator('.photo-gallery-grid');
  await expect(gallery.locator('.photo-story-card')).toHaveCount(6);
  await expect(page.locator('.gallery-controls')).toBeVisible();
  await page.locator('[data-gallery-next]').click();
  await expect.poll(() => gallery.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
  await gallery.locator('.photo-story-image').first().click();
  await expect(page.locator('dialog.media-dialog img')).toBeVisible();
});

test('news cards open an internal reader and retain the original source link', async ({ page }) => {
  await page.goto('/berita.html', { waitUntil: 'domcontentloaded' });
  await page.locator('.news-archive-card a').first().click();
  await expect(page).toHaveURL(/baca-berita\.html\?id=/);
  await expect(page.locator('#reader-title')).toContainText('IKADIN');
  await expect(page.locator('#reader-source')).toHaveAttribute('href', /dprd\.kalbarprov\.go\.id\/berita\//);
  await expect(page.locator('#reader-summary')).toBeVisible();
});


test('agenda archive supports search and category filtering without presenting future schedules', async ({ page }) => {
  await page.goto('/agenda.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.portal-event-card')).toHaveCount(7);
  await expect(page.locator('.portal-disclaimer')).toContainText('bukan daftar agenda terkini');
  await page.locator('[data-portal-category]').selectOption('Paripurna');
  await expect(page.locator('.portal-event-card:visible')).toHaveCount(2);
  await page.locator('[data-portal-search]').fill('KPK');
  await expect(page.locator('.portal-event-card:visible')).toHaveCount(0);
  await expect(page.locator('[data-portal-empty]')).toBeVisible();
});

test('legislation directory filters documents and keeps official source links', async ({ page }) => {
  await page.goto('/legislasi.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.portal-document-card')).toHaveCount(6);
  await page.locator('[data-portal-search]').fill('Propemperda');
  await expect(page.locator('.portal-document-card:visible')).toHaveCount(1);
  await expect(page.locator('.portal-document-card:visible a').first()).toHaveAttribute('href', /keputusan-dprd-no-11-th-2025/);
});

test('leadership directory shows photo attribution and footer social links', async ({ page }) => {
  await page.goto('/pimpinan.html', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('.leader-photo-card')).toHaveCount(4);
  await expect(page.locator('.leader-photo-source')).toHaveCount(4);
  await expect(page.locator('footer a[href="https://www.instagram.com/dprd.kalbar/"]')).toBeVisible();
  await expect(page.locator('footer a[href="https://id.linkedin.com/company/dprd-provinsi-kalimantan-barat"]')).toBeVisible();
});

test('all ten 2026 news cards open the matching internal reader and preserve the original source URL', async ({ page }) => {
  await page.goto('/berita.html', { waitUntil: 'domcontentloaded' });
  const cards = page.locator('.news-card-grid .news-archive-card');
  await expect(cards).toHaveCount(10);
  for (let index = 0; index < 10; index += 1) {
    const sourceLink = cards.nth(index).locator('a').first();
    const sourceUrl = await sourceLink.getAttribute('href');
    expect(sourceUrl).toMatch(/^https:\/\/dprd\.kalbarprov\.go\.id\/berita\//);
    const slug = new URL(sourceUrl).pathname.split('/').filter(Boolean).at(-1);
    await sourceLink.click();
    const expectedReaderUrl = new URL('baca-berita.html?id=' + encodeURIComponent(slug), page.url()).href;
    await expect(page).toHaveURL(expectedReaderUrl);
    await expect(page.locator('#reader-title')).toBeVisible();
    await expect(page.locator('#reader-summary')).toBeVisible();
    await expect(page.locator('#reader-source')).toHaveAttribute('href', sourceUrl);
    if (index < 9) await page.goto('/berita.html', { waitUntil: 'domcontentloaded' });
  }
});

test('mobile navigation is keyboard operable and closes with Escape', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const toggle = page.locator('.mobile-toggle');
  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('.main-nav')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
});

test('failed content images switch to the local accessible fallback asset', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    const image = document.createElement('img');
    image.id = 'qa-broken-image';
    image.alt = 'Foto dokumentasi uji';
    image.src = '/missing-image-for-fallback-test.png';
    document.body.append(image);
  });
  const image = page.locator('#qa-broken-image');
  await expect(image).toHaveAttribute('src', /assets\/images\/image-unavailable\.svg/);
  await expect(image).toHaveAttribute('alt', /Gambar tidak tersedia/);
  await expect.poll(() => image.evaluate(node => node.complete && node.naturalWidth > 0)).toBe(true);
});
