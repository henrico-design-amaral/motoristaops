import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const BASE = 'https://www.motoristaops.com.br';
const IPHONE_UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const pages = [
  { name: 'Desktop V2 root 1440', url: BASE+'/', canonical: BASE+'/', viewport: { width: 1440, height: 900 }, v2: true },
  { name: 'Desktop V2 root 1280', url: BASE+'/', canonical: BASE+'/', viewport: { width: 1280, height: 900 }, v2: true },
  { name: 'Desktop V2 root 1024', url: BASE+'/', canonical: BASE+'/', viewport: { width: 1024, height: 900 }, v2: true },
  { name: 'Desktop V2 root 768', url: BASE+'/', canonical: BASE+'/', viewport: { width: 768, height: 900 }, v2: true },
  { name: 'V2 namespace alias', url: BASE+'/v2/', canonical: BASE+'/', viewport: { width: 1440, height: 900 }, v2: true },
  { name: 'Official mobile 390', url: BASE+'/', canonical: BASE+'/', viewport: { width: 390, height: 844 }, userAgent: IPHONE_UA, mobile: true },
  { name: 'Transfer page', url: BASE+'/servicos/transfer-aeroportos/', canonical: BASE+'/servicos/transfer-aeroportos/', viewport: { width: 390, height: 844 } },
  { name: 'Corporate page', url: BASE+'/servicos/transporte-corporativo/', canonical: BASE+'/servicos/transporte-corporativo/', viewport: { width: 390, height: 844 } },
  { name: 'Hourly chauffeur page', url: BASE+'/servicos/motorista-por-hora/', canonical: BASE+'/servicos/motorista-por-hora/', viewport: { width: 390, height: 844 } },
  { name: 'Events page', url: BASE+'/servicos/transporte-eventos/', canonical: BASE+'/servicos/transporte-eventos/', viewport: { width: 390, height: 844 } }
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
  const motionAssetResponses = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (response.url().includes('InstrumentSerif-') && response.url().endsWith('.ttf')) {
      fontResponses.push({ status: response.status(), url: response.url(), contentType: response.headers()['content-type'] || '' });
    }
    if (response.url().includes('/v2/assets/motion-system.')) {
      motionAssetResponses.push({ status: response.status(), url: response.url() });
    }
  });
  try {
    const response = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(response.status(), 200, item.name+' HTTP status');
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(350);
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
      favicon: document.querySelector('link[rel="icon"]')?.getAttribute('href') || '',
      instrumentSerifLoaded: document.fonts.check('16px "Instrument Serif"'),
      editorialHeadingFonts: [...document.querySelectorAll('main section:not(#veiculos) .section-heading h2, #srail .card-body h3')].map(node => getComputedStyle(node).fontFamily),
      supportingFont: document.querySelector('#srail .card-body p') ? getComputedStyle(document.querySelector('#srail .card-body p')).fontFamily : '',
      motionRuntime: Boolean(window.MOPS_MOTION),
      motionState: window.MOPS_MOTION || null,
      motionStylesheet: [...document.styleSheets].some(sheet => sheet.href?.includes('/v2/assets/motion-system.css')),
      atendimentoCount: document.querySelectorAll('#atendimento').length,
      footerCount: document.querySelectorAll('.v2-footer').length,
      floatingWhatsAppCount: document.querySelectorAll('.wa-float').length,
      serviceGridDisplay: (() => { const el = document.querySelector('#srail'); return el ? getComputedStyle(el).display : null; })(),
      serviceGridColumns: (() => { const el = document.querySelector('#srail'); return el ? getComputedStyle(el).gridTemplateColumns.split(' ').length : null; })(),
      fleetGridDisplay: (() => { const el = document.querySelector('#vrail'); return el ? getComputedStyle(el).display : null; })(),
      fleetGridColumns: (() => { const el = document.querySelector('#vrail'); return el ? getComputedStyle(el).gridTemplateColumns.split(' ').length : null; })(),
      fleetCardCount: document.querySelectorAll('.fleet-card').length,
      fleetRailDisplay: document.querySelector('#vrail') ? getComputedStyle(document.querySelector('#vrail')).display : null,
      formCount: document.querySelectorAll('form').length,
      bookingSectionCount: document.querySelectorAll('#orcamento').length,
      heroQuoteCtaCount: document.querySelectorAll('.v04-hero-cta').length,
      headerContactCount: document.querySelectorAll('.v04-nav-contact').length
    }));
    assert.ok(data.title.length >= 20, item.name+' title');
    assert.equal(data.h1.length, 1, item.name+' must have exactly one H1');
    assert.equal(data.canonical, item.canonical, item.name+' canonical');
    assert.match(data.robots, /index,follow/i, item.name+' must be indexable');
    assert.equal(data.ogImage, BASE+'/assets/og-motoristaops-2026-12.jpg', item.name+' OG image URL');
    assert.equal(data.ogImageCount, 1, item.name+' unique OG image');
    assert.equal(data.twitterImageCount, 1, item.name+' unique Twitter image');
    assert.ok(data.scrollWidth <= data.viewport, item.name+' horizontal overflow: '+data.scrollWidth+' > '+data.viewport);
    assert.doesNotMatch(data.bodyText, /lorem ipsum|your title here|replace this text/i, item.name+' placeholder text');
    if (item.v2) {
      assert.equal(data.desktopRelease, 'v2-desktop-2026-12-05', item.name+' desktop release marker');
      assert.equal(data.atendimentoCount, 0, item.name+' removed atendimento section');
      assert.equal(data.footerCount, 1, item.name+' V2 footer');
      assert.equal(data.floatingWhatsAppCount, 1, item.name+' floating WhatsApp');
      assert.equal(data.favicon, '/v2/assets/favicon.svg?v=20261205', item.name+' V2-only crest favicon');
      assert.ok(data.instrumentSerifLoaded, item.name+' local Instrument Serif font must load');
      assert.ok(data.editorialHeadingFonts.length > 0 && data.editorialHeadingFonts.every(family => family.includes('Instrument Serif')), item.name+' editorial headings must use Instrument Serif');
      assert.ok(data.supportingFont.includes('Instrument Sans'), item.name+' supporting copy must use Instrument Sans');
      assert.equal(data.motionRuntime, true, item.name+' editorial motion runtime must initialize');
      assert.equal(data.motionStylesheet, true, item.name+' editorial motion stylesheet must load');
      assert.equal(data.motionState?.viewTransitionsEnabled, true, item.name+' View Transition API must be available');
      assert.equal(motionAssetResponses.length, 2, item.name+' both motion assets must be requested');
      for (const asset of motionAssetResponses) assert.equal(asset.status, 200, item.name+' motion asset HTTP status: '+asset.url);
      if (data.viewport >= 1200) {
        assert.equal(data.motionState.smoothScrollEnabled, true, item.name+' desktop wheel inertia must initialize');
        assert.equal(data.motionState.pinnedScrollytellingEnabled, true, item.name+' review pin must initialize');
      } else {
        assert.equal(data.motionState.smoothScrollEnabled, false, item.name+' wheel inertia must stay off below 1200px');
        assert.equal(data.motionState.pinnedScrollytellingEnabled, false, item.name+' review pin must fall back below 1200px');
      }
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, item.name+' missing internal link '+path);
      }
      assert.equal(data.formCount, 0, item.name+' V2 must not contain forms');
      assert.equal(data.bookingSectionCount, 0, item.name+' quote section must be removed');
      assert.equal(data.heroQuoteCtaCount, 1, item.name+' must have one direct hero quote CTA');
      assert.equal(data.headerContactCount, 2, item.name+' desktop and mobile nav must offer Fale conosco');
      if (data.viewport > 900) {
        assert.equal(data.serviceGridColumns, 5, item.name+' services must use the five-column desktop grid');
        assert.equal(data.fleetCardCount, 10, item.name+' premium fleet must contain ten categories');
        assert.equal(data.fleetRailDisplay, 'flex', item.name+' fleet must be a horizontal carousel');
      } else {
        assert.equal(data.serviceGridDisplay, 'flex', item.name+' services must use the horizontal rail below 901px');
        assert.equal(data.fleetRailDisplay, 'flex', item.name+' fleet must use a horizontal carousel');
      }
      const float = page.locator('.wa-float');
      const heroFloatState = await float.evaluate(element => {
        const floatRect = element.getBoundingClientRect();
        const footer = document.querySelector('.v2-footer')?.getBoundingClientRect();
        const footerVisible = Boolean(footer && footer.top < innerHeight && footer.bottom > 0);
        const targets = [...document.querySelectorAll('.v04-hero-cta, .v04-nav-contact, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary')];
        const overlaps = targets.some(target => {
          const rect = target.getBoundingClientRect();
          return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
        });
        return {
          overlaps: footerVisible || overlaps,
          hidden: element.classList.contains('is-hidden'),
          opacity: getComputedStyle(element).opacity,
          ariaHidden: element.getAttribute('aria-hidden'),
          tabIndex: element.tabIndex
        };
      });
      assert.equal(heroFloatState.hidden, heroFloatState.overlaps, item.name+' WhatsApp visibility must match real overlap');
      assert.equal(heroFloatState.ariaHidden, String(heroFloatState.overlaps));
      assert.equal(heroFloatState.tabIndex, heroFloatState.overlaps ? -1 : 0);
      assert.equal(heroFloatState.opacity, heroFloatState.overlaps ? '0' : '1');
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
      const servicesFloatState = await float.evaluate(element => ({
        hidden: element.classList.contains('is-hidden'),
        opacity: getComputedStyle(element).opacity
      }));
      assert.equal(servicesFloatState.hidden, false, item.name+' WhatsApp must be available between contact areas');
      assert.ok(Number(servicesFloatState.opacity) > 0.9, item.name+' WhatsApp must remain visually present at services');
      await page.locator('.v2-footer').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      const footerFloatState = await float.evaluate(element => {
        const floatRect = element.getBoundingClientRect();
        const targets = [...document.querySelectorAll('.v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary')];
        const overlaps = targets.some(target => {
          const rect = target.getBoundingClientRect();
          return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
        });
        return {
          overlaps,
          hidden: element.classList.contains('is-hidden'),
          opacity: getComputedStyle(element).opacity,
          pointerEvents: getComputedStyle(element).pointerEvents,
          ariaHidden: element.getAttribute('aria-hidden'),
          tabIndex: element.tabIndex
        };
      });
      assert.equal(footerFloatState.hidden, footerFloatState.overlaps, item.name+' WhatsApp visibility must match actual overlap at the footer');
      assert.equal(footerFloatState.opacity, footerFloatState.overlaps ? '0' : '1');
      assert.equal(footerFloatState.pointerEvents, footerFloatState.overlaps ? 'none' : 'auto');
      assert.equal(footerFloatState.ariaHidden, String(footerFloatState.overlaps));
      assert.equal(footerFloatState.tabIndex, footerFloatState.overlaps ? -1 : 0);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(450);
      const heroRestored = await float.evaluate(element => ({
        hidden: element.classList.contains('is-hidden'),
        opacity: getComputedStyle(element).opacity
      }));
      assert.equal(heroRestored.hidden, false, item.name+' WhatsApp should return after leaving the footer');
      assert.ok(Number(heroRestored.opacity) > 0.9, item.name+' WhatsApp should remain visible at the hero');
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
