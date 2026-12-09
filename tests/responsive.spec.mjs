import { test, expect } from '@playwright/test';

const pages = [
  { path: '/', slug: 'beranda', title: /DPRD Kalimantan Barat/ },
  { path: '/profil.html', slug: 'profil', title: /Profil DPRD Kalbar/ },
  { path: '/pimpinan.html', slug: 'pimpinan', title: /Pimpinan DPRD Kalbar/ },
  { path: '/berita.html', slug: 'berita', title: /Berita DPRD Kalbar/ },
  { path: '/baca-berita.html?id=pimpinan-dprd-kalbar-hadiri-hut-ke-41-kadin', slug: 'baca-berita', title: /IKADIN.*DPRD Kalimantan Barat/ },
  { path: '/informasi-publik.html', slug: 'informasi-publik', title: /Informasi Publik DPRD Kalbar/ },
  { path: '/agenda.html', slug: 'agenda', title: /Agenda — DPRD Kalimantan Barat/ },
  { path: '/legislasi.html', slug: 'legislasi', title: /Legislasi — DPRD Kalimantan Barat/ },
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
          const selectors = [
            'header',
            'main',
            'footer',
            '.container',
            '.nav-wrap',
            '.main-nav',
            '.hero-layout',
            '.hero-bottom',
            '.news-archive-item',
            '.leader-detail-card',
            '.channel-card',
            '.resource-secondary',
          ];
          const elements = [...document.querySelectorAll(selectors.join(','))];
          const offenders = elements.flatMap((element) => {
            const style = getComputedStyle(element);
            const rect = element.getBoundingClientRect();
            if (style.display === 'none' || style.visibility === 'hidden' || rect.width === 0) return [];
            if (element.closest('[aria-hidden="true"]')) return [];
            if (rect.left < -1 || rect.right > viewport + 1) {
              return [{
                tag: element.tagName.toLowerCase(),
                className: typeof element.className === 'string' ? element.className : '',
                left: Math.round(rect.left * 10) / 10,
                right: Math.round(rect.right * 10) / 10,
              }];
            }
            return [];
          });
          return { viewport, documentWidth, bodyWidth, offenders };
        });

        expect(layout.documentWidth, `${route.path} at ${width}px: document width`).toBeLessThanOrEqual(width);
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
      await page.addStyleTag({
        content: '.reveal{opacity:1!important;transform:none!important;filter:none!important;transition:none!important}',
      });
      await page.evaluate(async () => {
        const images = [...document.querySelectorAll('img[loading="lazy"]')];
        images.forEach((image) => { image.loading = 'eager'; });
        await Promise.all(images.map((image) => image.complete ? Promise.resolve() : new Promise((resolve) => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 2500);
        })));
      });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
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

test('the AKCAYA regional emblem loads in each page header and footer', async ({ page }) => {
  for (const route of pages) {
    await page.goto(route.path, { waitUntil: 'domcontentloaded' });
    for (const selector of ['header .brand-mark img', 'footer .brand-mark img']) {
      const emblem = page.locator(selector);
      await expect(emblem).toBeVisible();
      await expect(emblem).toHaveAttribute('src', 'https://diskominfo.kalbarprov.go.id/akcaya-logo.png');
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


test('AKCAYA emblem dimensions stay contained in the brand area', async ({ page }) => {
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


test('homepage hybrid hero synchronizes HTML5 video poster and documentation slides', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });

  const hero = page.locator('.hero');
  const mediaSlides = hero.locator('.hero-media');
  const video = hero.locator('.hero-background-video');
  await expect(mediaSlides).toHaveCount(3);
  await expect(hero.locator('.hero-media[data-hero-media="0"]')).toHaveClass(/is-active/);
  await expect(video).toHaveAttribute('muted', '');
  await expect(video).toHaveAttribute('autoplay', '');
  await expect(video).toHaveAttribute('loop', '');
  await expect(video).toHaveAttribute('playsinline', '');
  await expect(video).toHaveAttribute('preload', 'none');
  await expect(video).toHaveAttribute('data-local-video', 'assets/videos/hero-kalbar.mp4');
  await expect(video).toHaveAttribute('poster', /Gedung_DPRD_Kalimantan_Barat/);
  await expect(video).not.toHaveAttribute('src', /.+/);
  await expect(page.locator('#hero-media-poster-credit')).toBeVisible();
  await expect(page.locator('#hero-media-poster-credit')).toHaveAttribute('href', /commons\.wikimedia\.org/);

  const heroBox = await hero.boundingBox();
  const stageBox = await hero.locator('.hero-media-stage').boundingBox();
  expect(stageBox.width).toBeGreaterThanOrEqual(heroBox.width);
  expect(stageBox.height).toBeGreaterThanOrEqual(heroBox.height);

  await page.locator('#hero-next').click();
  await expect(hero.locator('.hero-media[data-hero-media="1"]')).toHaveClass(/is-active/);
  await expect(hero.locator('.hero-media[data-hero-media="0"]')).toHaveAttribute('aria-hidden', 'true');
  await expect.poll(() => video.evaluate((node) => node.paused)).toBe(true);
  await expect(page.locator('#hero-media-source')).toHaveAttribute('href', /dprd\.kalbarprov\.go\.id\/berita\/pidato-perdana/);

  await page.locator('#hero-next').click();
  await expect(hero.locator('.hero-media[data-hero-media="2"]')).toHaveClass(/is-active/);
  await expect(page.locator('#hero-media-source')).toHaveAttribute('href', /paripurna-penyampaian-laporan-kegiatan-reses/);
});

test('homepage photo gallery has working controls and in-page lightbox', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const gallery = page.locator('.photo-gallery-grid');
  await expect(gallery.locator('.photo-story-card')).toHaveCount(5);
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
