import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';

const source = fs.readFileSync('index.html', 'utf8');
const mobile = fs.readFileSync('public/mobile/index.html', 'utf8');
const built = fs.existsSync('dist/index.html') ? fs.readFileSync('dist/index.html', 'utf8') : source;

test('V1 desktop and mobile expose complete indexable social metadata', () => {
  for (const html of [source, mobile]) {
    assert.match(html, /<title>[^<]+<\/title>/);
    assert.match(html, /name="description"/);
    assert.match(html, /name="robots" content="index,follow/i);
    assert.match(html, /name="googlebot" content="index,follow/i);
    assert.match(html, /rel="canonical" href="https:\/\/www\.motoristaops\.com\.br\//);
    assert.equal((html.match(/property="og:image"\s/g)||[]).length,1,'Exactly one OG image URL must be declared');
    assert.equal((html.match(/name="twitter:image"/g)||[]).length,1,'Exactly one Twitter image URL must be declared');
    assert.ok(html.includes('https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg'));
    for (const key of ['og:title','og:description','og:url','og:image','og:image:alt','twitter:card','twitter:title','twitter:description','twitter:image']) {
      assert.ok(html.includes('property="'+key+'"') || html.includes('name="'+key+'"'), 'Missing '+key);
    }
    const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    assert.ok(ld.length > 0, 'JSON-LD missing');
    for (const match of ld) assert.doesNotThrow(() => JSON.parse(match[1]));
  }
});

test('Official mobile homepage removes service detail links by operator decision', () => {
  for (const url of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/transporte-eventos/','/servicos/motorista-por-hora/']) assert.ok(!mobile.includes('href="'+url+'"'), 'Unexpected mobile service link '+url);
});

test('V1 rendered homepage has one H1 and contextual links to its service landing pages', () => {
  assert.equal((built.match(/<h1(?:\s|>)/gi)||[]).length, 1);
  assert.doesNotMatch(built, /lorem ipsum|your title here|replace this text/i);
  for (const url of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/transporte-eventos/','/servicos/motorista-por-hora/']) {
    assert.ok(built.includes('href="'+url+'"'), 'Missing '+url);
  }
});

test('V1 deployment uploads the custom 404 before enabling its rewrite', () => {
  const deploy = fs.readFileSync('../../scripts/deploy-landing.sh','utf8');
  const errorUpload = deploy.indexOf('put source/landing/dist/404.html -o "$TARGET/404.html"');
  const htaccessUpload = deploy.indexOf('put source/landing/dist/.htaccess -o "$TARGET/.htaccess"');
  assert.ok(errorUpload >= 0 && htaccessUpload > errorUpload);
});

test('the approved first-party OG image is shipped byte-for-byte in the V1 release', () => {
  const file='dist/assets/og-motoristaops-2026-12.jpg';
  assert.ok(fs.existsSync(file), 'Approved OG image missing from V1 build');
  const bytes=fs.readFileSync(file);
  assert.equal(bytes.length,165515);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),'cebd5650b996838486be14e08a6b8904f814d2de02cfbe9f9b8ab7608aefdb43');
  for(const html of [source,mobile]) assert.ok(html.includes('https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg'));
});

test('V1 build excludes source maps and emits a discoverable custom 404', () => {
  const errorPage = fs.readFileSync('public/404.html','utf8');
  assert.match(errorPage, /name="robots" content="noindex,follow"/);
  assert.ok(errorPage.includes('/servicos/transfer-aeroportos/'));
  if (fs.existsSync('dist/release-manifest.json')) {
    const manifest = JSON.parse(fs.readFileSync('dist/release-manifest.json','utf8'));
    assert.ok(manifest.files.some(file=>file.path==='404.html'));
    assert.ok(manifest.files.every(file=>!file.path.endsWith('.map')));
    const sitemap = fs.readFileSync('dist/sitemap.xml','utf8');
    // Canonical SEO decision: /v2/ canonicalizes to / and must not be listed in sitemap.xml.
    assert.ok(!sitemap.includes('<loc>https://www.motoristaops.com.br/v2/</loc>'));
  }
});
