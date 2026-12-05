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
      atendimentoCount: document.querySelectorAll('#atendimento').length,
      footerCount: document.querySelectorAll('.v2-footer').length,
      floatingWhatsAppCount: document.querySelectorAll('.wa-float').length,
      formCount: document.querySelectorAll('form').length,
      placesScriptCount: document.querySelectorAll('script[src*="places-v2.js"],link[href*="places-autocomplete.css"]').length,
      serviceItemCount: document.querySelectorAll('.service-item').length,
      serviceIconCount: document.querySelectorAll('.services-band-grid svg').length,
      serviceBandTitle: document.querySelector('.services-band-title')?.innerText.trim() || '',
      serviceIconStrokes: [...document.querySelectorAll('.services-band-grid svg')].map(svg => svg.getAttribute('stroke-width')),
      serviceIconSizes: [...document.querySelectorAll('.services-band-grid svg')].map(svg => getComputedStyle(svg).width),
      serviceIconAriaHidden: [...document.querySelectorAll('.services-band-grid svg')].map(svg => svg.getAttribute('aria-hidden')),
      lucideScriptCount: document.querySelectorAll('script[src*="lucide@0.574.0"]').length,
      heroTextAlign: document.querySelector('.hero-copy') ? getComputedStyle(document.querySelector('.hero-copy')).textAlign : '',
      heroCtaCount: document.querySelectorAll('.hero-primary-cta[href^="https://wa.me/"]').length,
      contactCtaCount: document.querySelectorAll('#orcamento .contact-cta[href^="https://wa.me/"]').length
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
      assert.equal(data.formCount, 0, item.name+' must not contain forms');
      assert.equal(data.placesScriptCount, 0, item.name+' must not load Google Places');
      assert.equal(data.serviceItemCount, 6, item.name+' must show six service items');
      assert.equal(data.serviceIconCount, 6, item.name+' must render six Lucide icons');
      assert.equal(data.serviceBandTitle, 'Serviços disponíveis', item.name+' services band title');
      assert.ok(data.serviceIconStrokes.length === 6 && data.serviceIconStrokes.every(width => width === '1.75'), item.name+' Lucide stroke must be 1.75');
      assert.ok(data.serviceIconSizes.length === 6 && data.serviceIconSizes.every(size => size === '24px'), item.name+' Lucide icons must be 24px');
      assert.ok(data.serviceIconAriaHidden.length === 6 && data.serviceIconAriaHidden.every(value => value === 'true'), item.name+' Lucide icons must be aria-hidden');

      assert.equal(data.lucideScriptCount, 1, item.name+' pinned Lucide runtime');
      assert.equal(data.heroTextAlign, 'center', item.name+' hero copy must be centered');
      assert.ok(data.heroCtaCount >= 1, item.name+' direct hero WhatsApp CTA');
      assert.ok(data.contactCtaCount >= 1, item.name+' direct contact WhatsApp CTA');
      assert.equal(data.favicon, '/v2/assets/favicon.svg?v=20261205', item.name+' V2-only crest favicon');
      assert.ok(data.instrumentSerifLoaded, item.name+' local Instrument Serif font must load');
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, item.name+' missing internal link '+path);
      }
      const float = page.locator('.wa-float');
      const opacity = () => float.evaluate(element => getComputedStyle(element).opacity);
      assert.equal(await opacity(), '0', item.name+' WhatsApp must not overlap the centered hero CTA');
      await page.locator('#servicos').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.ok(Number(await opacity()) > 0.9, item.name+' WhatsApp should be visible between contact sections');
      await page.locator('#orcamento').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.equal(await opacity(), '0', item.name+' WhatsApp should hide while the direct contact CTA is visible');
      await page.locator('.v2-footer').evaluate(element => element.scrollIntoView({ block: 'start' }));
      await page.waitForTimeout(450);
      assert.equal(await opacity(), '0', item.name+' WhatsApp should not compete with the footer contact');
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(450);
      assert.equal(await opacity(), '0', item.name+' WhatsApp should remain hidden while the hero CTA is visible');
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
