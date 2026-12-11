import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('dist/mobile/index.html','utf8');
const rule=fs.readFileSync('dist/.htaccess','utf8');
const deploy=fs.readFileSync('../../scripts/deploy-landing.sh','utf8');
const htaccess=fs.readFileSync('dist/.htaccess','utf8');

test('official mobile page is indexable and has no redundant site button',()=>{
 assert.ok(htaccess.includes('AddType text/javascript .js .mjs'),'ES modules must be served with a JavaScript MIME type');

 const mobileCssHref=html.match(/<link rel="stylesheet" href="([^"]*hallmark-mobile\.css\?v=([^"]+))">/);
 assert.ok(mobileCssHref,'Official mobile stylesheet must be explicitly versioned');
 assert.equal(mobileCssHref[2],'20261211-mobile-layout-r3','Mobile CSS cache key must advance with layout changes');
 for(const text of ['mobile-oficial-2026-12-09-whatsapp-fleet-categories-20261210-r3','name="robots" content="index,follow','rel="canonical" href="https://www.motoristaops.com.br/"','Falar pelo WhatsApp','id="servicos"','id="veiculos"','Privacidade','Termos de Uso'])assert.ok(html.includes(text),text);
 for(const bad of ['noindex','Visitar o site oficial','fonts.googleapis.com','Bio Executiva','__MOPS_FONT_','class="action site-action"','data:image/'])assert.ok(!html.includes(bad),bad);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
 assert.equal((html.match(/class="mini-card service-card"/g)||[]).length,5);
 const services=html.match(/<section[^>]*id="servicos"[\s\S]*?<\/section>/)?.[0];
 assert.ok(services);
 assert.equal((services.match(/<a\b[^>]*\bdata-service-slide(?=[\s>])/g)||[]).length,5);
 assert.equal((services.match(/data-services-dot="\d+"/g)||[]).length,5);
 for(const marker of ['data-services-prev','data-services-next','data-services-position','id="mobile-services-track"'])assert.ok(services.includes(marker),marker);
 assert.equal((html.match(/class="fleet-mobile-card"/g)||[]).length,10);
  assert.ok(html.includes('.compact-section{padding:30px 0 16px;background:var(--noite);border-top:0;}'));
 assert.equal((html.match(/data-fleet-image-label/g)||[]).length,10);
 assert.equal((html.match(/data-fleet-metric=/g)||[]).length,20);
 const fleet=html.match(/<section\b[^>]*\bid="veiculos"[^>]*>[\s\S]*?<\/section>/)[0];
 assert.doesNotMatch(fleet,/class="fleet-(?:disclaimer|mobile-credit|mobile-examples)"/);
 assert.ok(html.includes('data-fleet-next')&&html.includes('fleet-mobile-amenities'));
 assert.ok(html.includes('/assets/app/instrument-sans-normal-')&&html.includes('/assets/app/instrument-sans-italic-'));
 for(const asset of ['mops-mobile-hero.webp','mops-mobile-frota-sedan.webp','mops-mobile-frota-van.webp'])assert.ok(fs.existsSync('dist/assets/'+asset),asset);
 for(const marker of ['site-preferences.js','cookie-consent.css','mobile-analytics.js','data-cookie-settings','motoristaops:consent-changed'])assert.ok(html.includes(marker),marker);
 const analytic=fs.readFileSync('dist/assets/mobile-analytics.js','utf8');
 assert.ok(analytic.includes('recordContact') && analytic.includes('savedPermission'));
 assert.ok(analytic.includes('whatsapp_click'));
 assert.ok(analytic.includes('https://www.googletagmanager.com/gtag/js?id='));

});

test('the root URL uses the cache-safe PHP router for both device variants',()=>{
 for(const value of ['RewriteCond %{REQUEST_URI} ^/$','RewriteRule ^$ mobile/router.php [L]'])assert.ok(rule.includes(value),value);
 assert.ok(deploy.includes('mirror --reverse --verbose source/landing/dist/mobile'));
 assert.ok(deploy.includes('put source/landing/scripts/mobile-router.php'));
 const router=fs.readFileSync('scripts/mobile-router.php','utf8');
 for(const requirement of ["header('Vary: User-Agent')",'no-store','HTTP_USER_AGENT','iPhone','Android.*Mobile','Googlebot-Smartphone',"__DIR__ . '/index.html'","dirname(__DIR__) . '/v2/index.html'","is_file($desktopV2Document) ? $desktopV2Document : $legacyDesktopDocument"])assert.ok(router.includes(requirement),requirement);
 assert.ok(router.includes("$document = $isPhone"),'Mobile and desktop must keep separate document selection');
 assert.ok(router.includes("? $mobileDocument"),'Smartphones must continue receiving the official mobile document');
 assert.ok(router.includes("is_file($desktopV2Document) ? $desktopV2Document : $legacyDesktopDocument"),'Desktop must prefer V2 and retain V1 only as a safe fallback');
});


test('published mobile fleet uses all ten optimized locally hosted generated illustrations',()=>{
 const manifest=JSON.parse(fs.readFileSync('FLEET_GENERATED_ASSETS_MANIFEST.json','utf8'));
 assert.equal(manifest.files.length,10);
 const html=fs.readFileSync('dist/mobile/index.html','utf8');
 assert.equal((html.match(/class="fleet-mobile-card"/g)||[]).length,10);
 assert.ok(!html.includes('data-image-status="pending"'));
 assert.equal((html.match(/data-fleet-image-label/g)||[]).length,10);
 assert.ok(html.includes('data-fleet-dot="9"'));
 for(const asset of manifest.files){
  assert.ok(html.includes('/assets/fleet/'+asset.filename),asset.filename);
  const bytes=fs.readFileSync('dist/assets/fleet/'+asset.filename);
  assert.equal(bytes.length,asset.bytes,asset.filename);
  assert.equal(bytes.toString('ascii',0,4),'RIFF',asset.filename);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',asset.filename);
 }
});


test('mobile direct-contact revision retains category fleet, protected header and footer',()=>{
 const source=fs.readFileSync('public/mobile/index.html','utf8');
 const css=fs.readFileSync('public/assets/hallmark-mobile.css','utf8');
 const fingerprint=s=>{let h=14695981039346656037n;for(let i=0;i<s.length;i++){h^=BigInt(s.charCodeAt(i));h=BigInt.asUintN(64,h*1099511628211n)}return h.toString(16).padStart(16,"0")};
 assert.equal(fingerprint(source.match(/<section\b[^>]*\bid="veiculos"[^>]*>[\s\S]*?<\/section>/)[0]),'408747052ce13f5b');
 assert.equal(fingerprint(source.match(/<header\b[\s\S]*?<\/header>/)[0]),'485fcb450f26a0e7');
 // Footer updated per operator decision RC-20261211-006 (Mobility/Apple-benchmarked discreet 2-column mobile footer without CNPJ/address); header and #veiculos stay byte-identical.
 assert.equal(fingerprint(source.match(/<footer\b[\s\S]*?<\/footer>/)[0]),'fd8315d8ff562940');
 assert.doesNotMatch(html,/<form\b|#orcamento|quote-form|Preencher orçamento|places-autocomplete|data-fill-service|service-detail-links|formulario_mobile/);
 const services=html.match(/<section\b[^>]*\bid="servicos"[^>]*>[\s\S]*?<\/section>/)[0];
 const links=[...services.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(links.length,5);
 for(const link of links){const url=new URL(link);assert.equal(url.origin,'https://wa.me');assert.equal(url.pathname,'/5511988329725');assert.ok(url.searchParams.get('text').includes('MotoristaOPS'));}
 assert.equal(new Set(links).size,5);
 assert.ok(!services.includes('compact-intro'));
 assert.ok(css.includes('font-family:"Instrument Serif"'));
 for(const font of ['InstrumentSerif-Regular.ttf','InstrumentSerif-Italic.ttf'])assert.ok(fs.existsSync('dist/assets/'+font),font);
 assert.ok(css.includes('min-width:44px;min-height:44px'));
});
