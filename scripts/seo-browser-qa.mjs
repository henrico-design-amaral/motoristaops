const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import assert from 'node:assert/strict';
import fs from 'node:fs';

const BASE = process.env.BASE_URL || 'https://www.motoristaops.com.br';
const CANONICAL_ROOT = process.env.CANONICAL_ROOT || 'https://www.motoristaops.com.br';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const pages = [
  { name: 'Desktop V2 root 1440', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 1440, height: 900 }, v2: true },
  { name: 'Desktop V2 root 1280', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 1280, height: 900 }, v2: true },
  { name: 'Desktop V2 root 1024', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 1024, height: 900 }, v2: true },
  { name: 'Desktop V2 root 768', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 768, height: 900 }, v2: true },
  { name: 'V2 namespace alias', url: BASE+'/v2/', canonical: CANONICAL_ROOT+'/', viewport: { width: 1440, height: 900 }, v2: true },
  { name: 'Official mobile 320', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 320, height: 720 }, userAgent: IPHONE_UA, mobile: true },
  { name: 'Official mobile 390', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 390, height: 844 }, userAgent: IPHONE_UA, mobile: true },
  { name: 'Official mobile 430', url: BASE+'/', canonical: CANONICAL_ROOT+'/', viewport: { width: 430, height: 932 }, userAgent: IPHONE_UA, mobile: true },
  { name: 'Transfer page', url: BASE+'/servicos/transfer-aeroportos/', canonical: CANONICAL_ROOT+'/servicos/transfer-aeroportos/', viewport: { width: 390, height: 844 } },
  { name: 'Corporate page', url: BASE+'/servicos/transporte-corporativo/', canonical: CANONICAL_ROOT+'/servicos/transporte-corporativo/', viewport: { width: 390, height: 844 } },
  { name: 'Hourly chauffeur page', url: BASE+'/servicos/motorista-por-hora/', canonical: CANONICAL_ROOT+'/servicos/motorista-por-hora/', viewport: { width: 390, height: 844 } },
  { name: 'Events page', url: BASE+'/servicos/transporte-eventos/', canonical: CANONICAL_ROOT+'/servicos/transporte-eventos/', viewport: { width: 390, height: 844 } }
];
await fs.promises.mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true });
const failures = [];
const results = [];

for (const [index, item] of pages.entries()) {
  const context = await browser.newContext({ viewport: item.viewport, ...(item.userAgent ? { userAgent: item.userAgent } : {}) });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const fontResponses = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().includes('InstrumentSerif-') && response.url().endsWith('.ttf')) {
      fontResponses.push({ status: response.status(), url: response.url(), contentType: response.headers()['content-type'] || '' });
    }
  });
  try {
    const response = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(response.status(), 200, item.name+' HTTP status');
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
    // The privacy panel is fixed to the viewport and can cover fleet controls in full-page captures.
    // Reject optional analytics for this isolated QA context; no analytics consent is granted.
    const rejectOptionalCookies = page.locator('.mops-cookie-panel [data-cookie-action="reject"]');
    if (await rejectOptionalCookies.isVisible().catch(() => false)) {
      await rejectOptionalCookies.click();
      await page.waitForFunction(() => document.querySelector('.mops-cookie-panel')?.hidden === true, null, { timeout: 3000 });
    }
    const fleetImageSelector = '#vrail .fleet-photo img, #mobile-fleet-track .fleet-mobile-photo img';
    const fleetImageCount = await page.locator(fleetImageSelector).count();
    for (let imageIndex = 0; imageIndex < fleetImageCount; imageIndex++) {
      const fleetImage = page.locator(fleetImageSelector).nth(imageIndex);
      await fleetImage.evaluate(async image => {
        image.loading = 'eager';
        await image.decode();
      });
    }
    const data = await page.evaluate(() => ({
      title: document.title,
      lang: document.documentElement.lang,
      h1: [...document.querySelectorAll('h1')].map(node => node.innerText.trim()),
      canonical: document.querySelector('link[rel="canonical"]')?.href || '',
      robots: document.querySelector('meta[name="robots"]')?.content || '',
      ogImage: document.querySelector('meta[property="og:image"]')?.content || '',
      ogImageCount: document.querySelectorAll('meta[property="og:image"]').length,
      twitterImageCount: document.querySelectorAll('meta[name="twitter:image"]').length,
      viewport: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      bodyText: document.body.innerText,
      desktopRelease: document.querySelector('meta[name="motoristaops-desktop-release"]')?.content || '',
      mobileRelease: document.querySelector('meta[name="motoristaops-mobile-revision"]')?.content || '',
      fleetRevision: document.querySelector('#veiculos')?.dataset.fleetRevision || '',
      favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href') || '',
      instrumentSerifLoaded: document.fonts.check('16px "Instrument Serif"'),
      atendimentoCount: document.querySelectorAll('#atendimento').length,
      footerCount: document.querySelectorAll('.v2-footer').length,
      floatingWhatsAppCount: document.querySelectorAll('.wa-float').length,
      serviceGridDisplay: (() => { const el = document.querySelector('#srail'); return el ? getComputedStyle(el).display : null; })(),
      serviceGridColumns: (() => { const el = document.querySelector('#srail'); return el ? getComputedStyle(el).gridTemplateColumns.split(' ').length : null; })(),
      fleetGridDisplay: (() => { const el = document.querySelector('#vrail'); return el ? getComputedStyle(el).display : null; })(),
      fleetGridColumns: (() => { const el = document.querySelector('#vrail'); return el ? getComputedStyle(el).gridTemplateColumns.split(' ').length : null; })(),
      fleetCardCount: document.querySelectorAll('#vrail .fleet-card').length,
      fleetCategories: [...document.querySelectorAll('#vrail [data-category]')].map(element => element.dataset.category),
      fleetPhotoPendingCount: document.querySelectorAll('#vrail [data-image-status="pending"]').length,
      fleetRailDisplay: document.querySelector('#vrail') ? getComputedStyle(document.querySelector('#vrail')).display : null,
      mobileFleetCardCount: document.querySelectorAll('#mobile-fleet-track [data-fleet-card]').length,
      mobileFleetCategories: [...document.querySelectorAll('#mobile-fleet-track [data-category]')].map(element => element.dataset.category),
      mobileFleetPhotoPendingCount: document.querySelectorAll('#mobile-fleet-track [data-image-status="pending"]').length,
      mobileFleetControlsCount: document.querySelectorAll('.fleet-mobile-controls button').length,
      mobileFleetPosition: document.querySelector('#mobile-fleet-track') ? document.querySelector('[data-fleet-position]')?.textContent.trim() : '',
      mobileFleetTrackDisplay: document.querySelector('#mobile-fleet-track') ? getComputedStyle(document.querySelector('#mobile-fleet-track')).display : null,
      fleetImages: [...document.querySelectorAll('#vrail .fleet-photo img, #mobile-fleet-track .fleet-mobile-photo img')].map(img => ({ src: img.currentSrc || img.src, alt: img.alt, loaded: img.complete && img.naturalWidth > 0 })),
      cookiePanelHidden: document.querySelector('.mops-cookie-panel')?.hidden ?? true,
      fleetScrollLeft: document.querySelector('#vrail')?.scrollLeft ?? null,
      mobileFleetScrollLeft: document.querySelector('#mobile-fleet-track')?.scrollLeft ?? null,
      formCount: document.querySelectorAll('form').length,
      bookingSectionCount: document.querySelectorAll('#orcamento').length,
      heroQuoteCtaCount: document.querySelectorAll('.v04-hero-cta').length,
      headerContactCount: document.querySelectorAll('.v04-nav-contact').length
    }));
    assert.ok(data.title.length >= 20, item.name+' title');
    assert.equal(data.h1.length, 1, item.name+' must have exactly one H1');
    assert.equal(data.cookiePanelHidden, true, item.name+' privacy panel must not obscure the captured interface');
    assert.equal(data.canonical, item.canonical, item.name+' canonical');
    assert.match(data.robots, /index,follow/i, item.name+' must be indexable');
    assert.equal(data.ogImage, CANONICAL_ROOT+'/assets/og-motoristaops-2026-12.jpg', item.name+' OG image URL');
    assert.equal(data.ogImageCount, 1, item.name+' unique OG image');
    assert.equal(data.twitterImageCount, 1, item.name+' unique Twitter image');
    assert.ok(data.scrollWidth <= data.viewport, item.name+' horizontal overflow: '+data.scrollWidth+' > '+data.viewport);
    assert.doesNotMatch(data.bodyText, /lorem ipsum|your title here|replace this text/i, item.name+' placeholder text');
    if (item.v2) {
      assert.equal(data.desktopRelease, 'v2-desktop-2026-12-05', item.name+' desktop release marker');
      assert.equal(data.fleetRevision, 'fleet-2026-12-08', item.name+' fleet revision marker');
      assert.equal(data.atendimentoCount, 0, item.name+' removed atendimento section');
      assert.equal(data.footerCount, 1, item.name+' V2 footer');
      assert.equal(data.floatingWhatsAppCount, 1, item.name+' floating WhatsApp');
      assert.equal(data.favicon, '/v2/assets/favicon.svg?v=20261205', item.name+' V2-only crest favicon');
      assert.ok(data.instrumentSerifLoaded, item.name+' local Instrument Serif font must load');
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, item.name+' missing internal link '+path);
      }
      assert.equal(data.formCount, 0, item.name+' V2 must not contain forms');
      assert.equal(data.bookingSectionCount, 0, item.name+' quote section must be removed');
      assert.equal(data.heroQuoteCtaCount, 1, item.name+' must have one direct hero quote CTA');
      assert.equal(data.headerContactCount, 2, item.name+' desktop and mobile nav must offer Fale conosco');
      assert.equal(data.fleetCardCount, 10, item.name+' premium fleet must contain ten categories');
      assert.deepEqual(data.fleetCategories, ['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada','Minivan executiva','Van executiva','Ônibus executivo','Helicóptero'], item.name+' fleet category order');
      assert.ok(data.fleetPhotoPendingCount === 0 || data.fleetPhotoPendingCount === 6, item.name+' must have either all six approved photos or all six preview placeholders');
      if (data.fleetPhotoPendingCount === 6) assert.deepEqual(data.fleetCategories.slice(0,6), ['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada'], item.name+' only first six categories may have pending photos');
      assert.equal(data.fleetRailDisplay, 'flex', item.name+' fleet must be a horizontal carousel');
      assert.ok(data.fleetScrollLeft <= 1, item.name+' fleet must start at its first category');
      assert.ok(data.fleetImages.length === 4 || data.fleetImages.length === 10, item.name+' expected four preserved photos or ten completed photos');
      assert.ok(data.fleetImages.every(image => image.loaded && image.alt.length > 0), item.name+' fleet image failed to load or lacks alt text');
      if (data.viewport > 900) {
        assert.equal(data.serviceGridColumns, 5, item.name+' services must use the five-column desktop grid');
      } else {
        assert.equal(data.serviceGridDisplay, 'flex', item.name+' services must use the horizontal rail below 901px');
      }
      assert.equal(data.mobileFleetCardCount, 0, item.name+' desktop V2 must not include the mobile-only fleet DOM');
      await page.locator('[data-fleet-next]').click();
      await page.locator('[data-fleet-next]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '03 / 10', null, { timeout: 5000 });
      await page.waitForFunction(() => document.querySelector('#vrail')?.scrollLeft > 0, null, { timeout: 5000 });
      await page.locator('[data-fleet-prev]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '02 / 10', null, { timeout: 5000 });
      await page.locator('[data-fleet-prev]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '01 / 10', null, { timeout: 5000 });
      await page.waitForFunction(() => document.querySelector('#vrail')?.scrollLeft <= 1, null, { timeout: 5000 });
      const float = page.locator('.wa-float');
      assert.ok(await float.isVisible(), item.name+' floating WhatsApp must be visible');
      const boxes = await page.evaluate(() => {
        const floating = document.querySelector('.wa-float').getBoundingClientRect();
        const cta = document.querySelector('.v04-hero-cta').getBoundingClientRect();
        return {
          floating: { left: floating.left, right: floating.right, top: floating.top, bottom: floating.bottom },
          cta: { left: cta.left, right: cta.right, top: cta.top, bottom: cta.bottom }
        };
      });
      const overlaps = boxes.floating.left < boxes.cta.right &&
        boxes.floating.right > boxes.cta.left &&
        boxes.floating.top < boxes.cta.bottom &&
        boxes.floating.bottom > boxes.cta.top;
      assert.equal(overlaps, false, item.name+' floating WhatsApp must not overlap the hero quote CTA');
      await page.locator('#servicos').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.ok(await float.isVisible(), item.name+' WhatsApp should remain visible at services');
      await page.locator('.v2-footer').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.ok(await float.isVisible(), item.name+' WhatsApp should remain visible at the footer');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(450);
      assert.ok(await float.isVisible(), item.name+' WhatsApp should remain visible at the hero');
      assert.ok(fontResponses.length >= 1, item.name+' must request the self-hosted Instrument Serif font');
      for (const font of fontResponses) {
        assert.equal(font.status, 200, item.name+' font HTTP status: '+font.url);
        assert.ok(font.contentType.toLowerCase().includes('font/ttf'), item.name+' font MIME: '+font.contentType);
      }
    }
    if (item.mobile) {
      assert.equal(data.mobileRelease, 'mobile-oficial-2026-11-21', 'Root mobile route must serve the official mobile document');
      assert.equal(data.desktopRelease, '', 'Official mobile must not receive the desktop V2 document');
      assert.equal(data.favicon, '/assets/favicon.svg', 'Official mobile must keep its original shared favicon');
      assert.equal(data.footerCount, 0, 'Official mobile must remain the compact approved version');
      assert.equal(data.fleetRevision, 'fleet-2026-12-08', item.name+' mobile fleet revision marker');
      assert.equal(data.mobileFleetCardCount, 10, item.name+' must contain ten fleet categories');
      assert.deepEqual(data.mobileFleetCategories, ['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada','Minivan executiva','Van executiva','Ônibus executivo','Helicóptero'], item.name+' fleet category order');
      assert.ok(data.mobileFleetPhotoPendingCount === 0 || data.mobileFleetPhotoPendingCount === 6, item.name+' must have either all six approved photos or all six preview placeholders');
      if (data.mobileFleetPhotoPendingCount === 6) assert.deepEqual(data.mobileFleetCategories.slice(0,6), ['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada'], item.name+' only first six categories may have pending photos');
      assert.equal(data.mobileFleetControlsCount, 2, item.name+' mobile fleet controls');
      assert.equal(data.mobileFleetPosition, '01 / 10', item.name+' initial fleet position');
      assert.equal(data.mobileFleetTrackDisplay, 'flex', item.name+' mobile fleet track');
      assert.ok(data.mobileFleetScrollLeft <= 1, item.name+' mobile fleet must start at its first category');
      assert.ok(data.fleetImages.length === 4 || data.fleetImages.length === 10, item.name+' expected four preserved photos or ten completed photos');
      assert.ok(data.fleetImages.every(image => image.loaded && image.alt.length > 0), item.name+' fleet image failed to load or lacks alt text');
      await page.locator('[data-fleet-next]').click();
      await page.locator('[data-fleet-next]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '03 / 10', null, { timeout: 5000 });
      await page.waitForFunction(() => document.querySelector('#mobile-fleet-track')?.scrollLeft > 0, null, { timeout: 5000 });
      await page.locator('[data-fleet-prev]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '02 / 10', null, { timeout: 5000 });
      await page.locator('[data-fleet-prev]').click();
      await page.waitForFunction(() => document.querySelector('[data-fleet-position]')?.textContent.trim() === '01 / 10', null, { timeout: 5000 });
      await page.waitForFunction(() => document.querySelector('#mobile-fleet-track')?.scrollLeft <= 1, null, { timeout: 5000 });
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, 'Official mobile missing internal link '+path);
      }
    }
    if (consoleErrors.length || pageErrors.length) failures.push({ name: item.name, consoleErrors, pageErrors, fontResponses });
    const fileName = item.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    await page.screenshot({ path: 'artifacts/'+fileName+'.png', fullPage: true, animations: 'disabled' });
    results.push({ name: item.name, status: response.status(), title: data.title, h1Count: data.h1.length, viewport: data.viewport, scrollWidth: data.scrollWidth, instrumentSerifLoaded: data.instrumentSerifLoaded, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length });
  } catch (error) {
    failures.push({ name: item.name, error: error.message, consoleErrors, pageErrors, fontResponses });
  } finally {
    await context.close();
  }
}

for (const [name, url] of [['Root','/seo-browser-404-root/'],['V2','/v2/seo-browser-404-v2/']]) {
  const context = await browser.newContext();
  const page = await context.newPage();
  try {
    const response = await page.goto(BASE+url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(response.status(), 404, name+' custom 404 status');
    assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex,follow/i);
    assert.ok((await page.locator('h1').innerText()).length > 5);
    results.push({ name: name+' custom 404', status: response.status(), robots: await page.locator('meta[name="robots"]').getAttribute('content') });
  } catch (error) {
    failures.push({ name: name+' custom 404', error: error.message });
  } finally {
    await context.close();
  }
}

const assetPage = await browser.newPage();
try {
  const response = await assetPage.goto(BASE+'/assets/og-motoristaops-2026-12.jpg', { waitUntil: 'domcontentloaded', timeout: 30000 });
  assert.equal(response.status(), 200, 'OG image HTTP status');
  assert.ok((response.headers()['content-type'] || '').startsWith('image/'), 'OG image content type');
  results.push({ name: 'OG image', status: response.status(), contentType: response.headers()['content-type'] });
} catch (error) {
  failures.push({ name: 'OG image', error: error.message });
} finally {
  await assetPage.close();
}

await browser.close();
await fs.promises.writeFile('artifacts/browser-qa.json', JSON.stringify({ results, failures }, null, 2));
console.log(JSON.stringify({ results, failures }, null, 2));
if (failures.length) process.exitCode = 1;
