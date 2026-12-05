import { chromium } from 'playwright';
import assert from 'node:assert/strict';

const BASE = 'https://www.motoristaops.com.br';
const pages = [
  { name: 'V1 desktop', url: BASE+'/', viewport: { width: 1440, height: 900 } },
  { name: 'V1 mobile', url: BASE+'/', viewport: { width: 390, height: 844 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', mobile: true },
  { name: 'V2 desktop', url: BASE+'/v2/', viewport: { width: 1440, height: 900 } },
  { name: 'V2 mobile', url: BASE+'/v2/', viewport: { width: 390, height: 844 } },
  { name: 'Transfer page', url: BASE+'/servicos/transfer-aeroportos/', viewport: { width: 390, height: 844 } },
  { name: 'Corporate page', url: BASE+'/servicos/transporte-corporativo/', viewport: { width: 390, height: 844 } },
  { name: 'Hourly chauffeur page', url: BASE+'/servicos/motorista-por-hora/', viewport: { width: 390, height: 844 } },
  { name: 'Events page', url: BASE+'/servicos/transporte-eventos/', viewport: { width: 390, height: 844 } }
];
const browser = await chromium.launch({ headless: true });
const failures = [];
const results = [];

for (const item of pages) {
  const context = await browser.newContext({ viewport: item.viewport, ...(item.userAgent ? { userAgent: item.userAgent } : {}) });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const moduleResponses = [];
  page.on('console', message => { if (message.type() === 'error') consoleErrors.push(message.text()); });
  page.on('pageerror', error => pageErrors.push(error.message));
  page.on('response', response => {
    if (/\/(places-autocomplete\.js|mobile-analytics\.js|analytics-referrer\.mjs)(\?|$)/.test(response.url())) {
      moduleResponses.push({ url: response.url(), contentType: response.headers()['content-type'] || '' });
    }
  });
  try {
    const response = await page.goto(item.url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    assert.equal(response.status(), 200, item.name+' HTTP status');
    await page.waitForLoadState('networkidle', { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(700);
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
      bodyText: document.body.innerText
    }));
    assert.ok(data.title.length >= 20, item.name+' title');
    assert.equal(data.h1.length, 1, item.name+' must have exactly one H1');
    assert.equal(data.canonical, item.url, item.name+' canonical');
    assert.match(data.robots, /index,follow/i, item.name+' must be indexable');
    assert.equal(data.ogImage, BASE+'/assets/og-motoristaops-2026-12.jpg', item.name+' OG image URL');
    assert.equal(data.ogImageCount, 1, item.name+' unique OG image');
    assert.equal(data.twitterImageCount, 1, item.name+' unique Twitter image');
    assert.ok(data.scrollWidth <= data.viewport, item.name+' horizontal overflow: '+data.scrollWidth+' > '+data.viewport);
    assert.doesNotMatch(data.bodyText, /lorem ipsum|your title here|replace this text/i, item.name+' placeholder text');
    if (item.mobile) {
      assert.ok(data.bodyText.length > 100, 'V1 mobile body must be rendered');
      const mobileMarker = await page.locator('meta[name="motoristaops-mobile-revision"]').getAttribute('content');
      assert.equal(mobileMarker, 'mobile-oficial-2026-11-21', 'V1 mobile route must serve official mobile document');
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, 'V1 mobile missing internal link '+path);
      }
    }
    if (item.name === 'V1 desktop') {
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, 'V1 desktop missing internal link '+path);
      }
    }
    if (item.name.startsWith('V2')) {
      for (const path of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/']) {
        assert.ok(await page.locator('a[href="'+path+'"]').count() > 0, 'V2 missing internal link '+path);
      }
    }
    if (item.mobile) {
      for (const response of moduleResponses) {
        const mime = response.contentType.split(';')[0].trim();
        assert.ok(['text/javascript','application/javascript','application/x-javascript'].includes(mime), 'Mobile module has invalid MIME type: '+response.url+' ('+response.contentType+')');
      }
    }
    if (consoleErrors.length || pageErrors.length) {
      failures.push({ name: item.name, consoleErrors, pageErrors, moduleResponses });
    }
    results.push({ name: item.name, status: response.status(), title: data.title, h1Count: data.h1.length, viewport: data.viewport, scrollWidth: data.scrollWidth, consoleErrors: consoleErrors.length, pageErrors: pageErrors.length });
  } catch (error) {
    failures.push({ name: item.name, error: error.message, consoleErrors, pageErrors });
  } finally {
    await context.close();
  }
}

for (const [name, url] of [['V1','/seo-browser-404-v1/'],['V2','/v2/seo-browser-404-v2/']]) {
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

const assetResponse = await browser.newPage();
try {
  const response = await assetResponse.goto(BASE+'/assets/og-motoristaops-2026-12.jpg', { waitUntil: 'domcontentloaded', timeout: 30000 });
  assert.equal(response.status(), 200, 'OG image HTTP status');
  assert.match(response.headers()['content-type'] || '', /^image\//, 'OG image content type');
  results.push({ name: 'OG image', status: response.status(), contentType: response.headers()['content-type'] });
} catch (error) {
  failures.push({ name: 'OG image', error: error.message });
} finally {
  await assetResponse.close();
}

await browser.close();
console.log(JSON.stringify({ results, failures }, null, 2));
if (failures.length) process.exitCode = 1;
