import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const html=fs.readFileSync('dist/mobile/index.html','utf8');
const rule=fs.readFileSync('dist/.htaccess','utf8');
const deploy=fs.readFileSync('../../scripts/deploy-landing.sh','utf8');
const htaccess=fs.readFileSync('dist/.htaccess','utf8');

test('official mobile page is indexable and has no redundant site button',()=>{
 assert.ok(htaccess.includes('AddType text/javascript .js .mjs'),'ES modules must be served with a JavaScript MIME type');
 for(const text of ['mobile-oficial-2026-11-21','name="robots" content="index,follow','rel="canonical" href="https://www.motoristaops.com.br/"','Falar pelo WhatsApp','Preencher orçamento','id="servicos"','id="veiculos"','id="orcamento"','Privacidade','Termos de Uso'])assert.ok(html.includes(text),text);
 for(const bad of ['noindex','Visitar o site oficial','fonts.googleapis.com','Bio Executiva','__MOPS_FONT_','class="action site-action"','data:image/'])assert.ok(!html.includes(bad),bad);
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1);
 assert.equal((html.match(/class="mini-card service-card"/g)||[]).length,5);
 const services=html.match(/<section[^>]*id="servicos"[\s\S]*?<\/section>/)?.[0];
 assert.ok(services);
 assert.equal((services.match(/<a\b[^>]*\bdata-service-slide(?=[\s>])/g)||[]).length,5);
 assert.equal((services.match(/data-services-dot="\d+"/g)||[]).length,5);
 for(const marker of ['data-services-prev','data-services-next','data-services-position','id="mobile-services-track"','data-fill-service='])assert.ok(services.includes(marker),marker);
 assert.equal((html.match(/class="fleet-mobile-card"/g)||[]).length,10);
 for(const url of ['/servicos/transfer-aeroportos/','/servicos/transporte-corporativo/','/servicos/motorista-por-hora/','/servicos/transporte-eventos/'])assert.ok(html.includes('href="'+url+'"'),url);
 assert.ok(html.includes('.compact-section{padding:30px 0 16px;background:var(--noite);border-top:0;}'));
 assert.ok(html.includes('Você escolhe a categoria, não um carro específico.'));
 assert.ok(html.includes('data-fleet-next')&&html.includes('fleet-mobile-amenities'));
 assert.ok(html.includes("<select name=\"veiculo\" id=\"veiculo\"><option value=\"\">Preciso de orientação</option><option>Sedan executivo</option><option>Sedan premium</option><option>SUV executivo</option><option>Minivan executiva</option><option>Van executiva</option></select>"));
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
 assert.ok(html.includes('Imagens ilustrativas geradas digitalmente'));
 assert.ok(html.includes('data-fleet-dot="9"'));
 for(const asset of manifest.files){
  assert.ok(html.includes('/assets/fleet/'+asset.filename),asset.filename);
  const bytes=fs.readFileSync('dist/assets/fleet/'+asset.filename);
  assert.equal(bytes.length,asset.bytes,asset.filename);
  assert.equal(bytes.toString('ascii',0,4),'RIFF',asset.filename);
  assert.equal(bytes.toString('ascii',8,12),'WEBP',asset.filename);
 }
});

// Operator decision 2026-12-09: only the services and fleet sections may diverge
// from the protected mobile base (7d56eb52d24dcd94343d92d570e4b9338a079ec6). Update the lock only
// after explicit authorization to change another mobile surface.
test('mobile base outside services and fleet remains protected',()=>{
 const source=fs.readFileSync('public/mobile/index.html','utf8');
 const css=fs.readFileSync('public/assets/hallmark-mobile.css','utf8');
 const normalized=source.replace(/<section\b[^>]*\bid="servicos"[^>]*>[\s\S]*?<\/section>/,"<SERVICOS>")
  .replace(/<section\b[^>]*\bid="veiculos"[^>]*>[\s\S]*?<\/section>/,"<FROTA>")
  .replace(/\n?<script\b[^>]*>[\s\S]*?<\/script>/g,m=>m.includes("mobile-fleet-track")?"":m)
  .replace(/hallmark-mobile\.css\?v=[^"]+/g,"hallmark-mobile.css?v=VERSION");
 const fingerprint=s=>{let h=14695981039346656037n;for(let i=0;i<s.length;i++){h^=BigInt(s.charCodeAt(i));h=BigInt.asUintN(64,h*1099511628211n)}return h.toString(16).padStart(16,"0")};
 assert.equal(fingerprint(normalized),'7a9e399daaf15cf3','Protected mobile HTML changed outside the authorized sections');
 assert.equal(fingerprint(css.slice(0,2432)),'d49d30f3612b277d','Original mobile stylesheet changed');
 assert.ok(source.includes("<select name=\"veiculo\" id=\"veiculo\"><option value=\"\">Preciso de orientação</option><option>Sedan executivo</option><option>Sedan premium</option><option>SUV executivo</option><option>Minivan executiva</option><option>Van executiva</option></select>"),'Original quote vehicle options must remain unchanged');
});
