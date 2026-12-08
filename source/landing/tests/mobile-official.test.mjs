import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const manifest=JSON.parse(fs.readFileSync('FLEET_PHOTO_MANIFEST.json','utf8'));
assert.equal(manifest.entries.length,6,'Exactly six model-specific photo records');
assert.deepEqual(manifest.entries.map(entry=>entry.category),['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada'],'Photo manifest category order');
assert.ok(manifest.entries.every(entry=>entry.status==='PENDING'||entry.status==='APPROVED'),'Photo manifest statuses');
const html=fs.readFileSync('dist/mobile/index.html','utf8');
const rule=fs.readFileSync('dist/.htaccess','utf8');
const deploy=fs.readFileSync('../../scripts/deploy-landing.sh','utf8');
const htaccess=fs.readFileSync('dist/.htaccess','utf8');

test('official mobile page is indexable and the fleet remains within the approved surface',()=>{
 assert.ok(htaccess.includes('AddType text/javascript .js .mjs'),'ES modules must be served with a JavaScript MIME type');
 for(const text of ['mobile-oficial-2026-11-21','name="robots" content="index,follow','rel="canonical" href="https://www.motoristaops.com.br/"','Falar pelo WhatsApp','Preencher orçamento','id="servicos"','id="veiculos"','id="orcamento"','Privacidade','Termos de Uso'])assert.ok(html.includes(text),text);
 for(const bad of ['noindex','Visitar o site oficial','fonts.googleapis.com','Bio Executiva','__MOPS_FONT_','class="action site-action"','data:image/'])assert.ok(!html.includes(bad),bad);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
 assert.equal((html.match(/class="mini-card service-card"/g)||[]).length,5);

 const cards=[...html.matchAll(/<article class="fleet-mobile-card"[^>]*data-category="([^"]+)"[\s\S]*?<\/article>/g)];
 assert.equal(cards.length,10,'Mobile fleet must contain ten categories');
 const expected=['Sedã executivo','Sedã premium','Sedã blindado','SUV executivo','SUV premium','SUV blindada','Minivan executiva','Van executiva','Ônibus executivo','Helicóptero'];
 const actual=cards.map(match=>match[1]);
 assert.deepEqual(actual,expected,'Mobile fleet category order');

 const pending=[...html.matchAll(/data-image-status="pending"/g)].length;
 assert.ok(pending===0||pending===6,'Preview may contain all six pending photos or all six approved photos, never a partial set');
 for(const model of ['Toyota Corolla Hybrid Altis Hybrid Premium 2025/2025 — Preto.','Mercedes-Benz C180 W206 2025 — Preto.','Chery Arrizo 6 Pro Max Drive 2025 — Preto.','Chery Tiggo 8 2025.','Jeep Commander 2025 — Preto.','Volvo XC90 2025 — Preto.']) assert.ok(html.includes(model),'Missing mobile fleet reference '+model);

 const pendingCategories=[...html.matchAll(/<article class="fleet-mobile-card"[^>]*data-category="([^"]+)"[\s\S]*?data-image-status="pending"/g)].map(match=>match[1]);
 if(pending===6)assert.deepEqual(pendingCategories,expected.slice(0,6),'Only the six model-specific photos may remain pending');
 assert.ok(html.includes('mobile-fleet.js?v=20261208-fleet'));
 assert.ok(fs.existsSync('dist/assets/mobile-fleet.js'),'Mobile fleet interaction script must be built');
 assert.ok(html.includes('Você escolhe a categoria, não um modelo específico.'));
 assert.ok(html.includes('data-fleet-revision="fleet-2026-12-08"'));
 assert.ok(html.includes('data-fleet-next')&&html.includes('fleet-mobile-amenities'));

 const mobileFleet=html.slice(html.indexOf('id="veiculos"'),html.indexOf('</section>',html.indexOf('id="veiculos"')));
 for(const asset of ['/assets/mops-mobile-frota-minivan.webp','/assets/mops-mobile-frota-van.webp','https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Bus_40.jpg/960px-Bus_40.jpg','https://commons.wikimedia.org/wiki/Special:FilePath/Helicopter-parked-at-airport.jpg?width=960'])assert.ok(mobileFleet.includes(asset),'Preserved fleet image missing: '+asset);

 for(const url of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/'])assert.ok(html.includes('href="'+url+'"'),url);
 assert.ok(html.includes('.compact-section{padding:30px 0 16px;background:var(--noite);border-top:0;}'));
 assert.ok(html.includes('<option>Helicóptero</option>'));
 assert.ok(html.includes('/assets/app/instrument-sans-normal-')&&html.includes('/assets/app/instrument-sans-italic-'));
 for(const asset of ['mops-mobile-hero.webp','mops-mobile-frota-sedan.webp','mops-mobile-frota-van.webp','mobile-fleet.js'])assert.ok(fs.existsSync('dist/assets/'+asset),asset);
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
