import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const main=fs.readFileSync('src/main.jsx','utf8');
const desktop=fs.readFileSync('src/hallmark.css','utf8');
const mobile=fs.readFileSync('public/assets/hallmark-mobile.css','utf8');
const mobileHtml=fs.readFileSync('dist/mobile/index.html','utf8');
const app=fs.readFileSync('src/App.jsx','utf8');
test('Hallmark craft layer loads without replacing the canonical stack',()=>{
 assert.ok(main.includes("import './hallmark.css'"));
 assert.ok(main.indexOf("import './hallmark.css'")>main.indexOf("import './locale.css'"));
 assert.ok(mobileHtml.includes('/assets/hallmark-mobile.css?v=20261204'));
 assert.match(desktop,/Instrument Sans/); assert.doesNotMatch(desktop,/Cormorant|Bebas Neue|Inter/);
 assert.match(mobile,/--champagne/); assert.doesNotMatch(mobile,/Cormorant|Bebas Neue|Inter/);
});
test('V1 surfaces keep keyboard, reduced-motion and responsive safeguards',()=>{
 for(const css of [desktop,mobile]){
  assert.match(css,/:focus-visible/); assert.match(css,/prefers-reduced-motion:\s*reduce/);
  assert.match(css,/overflow-x:\s*clip/); assert.doesNotMatch(css,/transition\s*:\s*all\b/i);
  assert.doesNotMatch(css,/100vw/);
 }
 assert.match(desktop,/grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
 assert.match(desktop,/@media\s*\(max-width:\s*560px\)/);
});
test('V1 content and form hooks remain intact',()=>{
 for(const marker of ['id="hero-title"','id="services-title"','id="vehicle-title"','id="process-title"','id="about-title"','id="proof-title"','id="faq-title"','id="final-title"','className="service"','className="car-main"','className="faq-grid"','TripForm']) assert.ok(app.includes(marker),marker);
 for(const marker of ['Falar pelo WhatsApp','Preencher orçamento','id="servicos"','id="veiculos"','id="orcamento"','name="robots" content="index,follow"','/assets/hallmark-mobile.css?v=20261204']) assert.ok(mobileHtml.includes(marker),marker);
 assert.equal((mobileHtml.match(/<h1[ >]/g)||[]).length,1);
});
