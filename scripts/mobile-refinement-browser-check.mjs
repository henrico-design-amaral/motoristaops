import assert from 'node:assert/strict';
import fs from 'node:fs';
const {chromium}=await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const browser=await chromium.launch({headless:true});
const dir='artifacts/mobile-qa';
fs.mkdirSync(dir,{recursive:true});
const results=[];
try{
 for(const width of [320,360,390,430]){
  const page=await browser.newPage({viewport:{width,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const responses=[];page.on('response',r=>responses.push({url:r.url(),status:r.status()}));
  await page.goto('http://127.0.0.1:4185/mobile/index.html',{waitUntil:'networkidle'});
  const reject=page.getByRole('button',{name:'Rejeitar opcionais',exact:true});
  await reject.waitFor({state:'visible'});
  await page.screenshot({path:dir+'/consent-'+width+'.png',animations:'disabled'});
  await reject.click();
  await reject.waitFor({state:'hidden'});
  const data=await page.evaluate(async()=>{
   await document.fonts.ready;
   const regular=await document.fonts.load('400 30px "Instrument Serif"');
   const italic=await document.fonts.load('italic 400 30px "Instrument Serif"');
   const images=[...document.querySelectorAll('#servicos img,.fleet-mobile-track img,.brand img,.hero img')];
   images.forEach(img=>img.loading='eager');
   const decoded=await Promise.all(images.map(i=>i.decode().then(()=>i.naturalWidth>0).catch(()=>false)));
   const mobileStylesheet=[...document.querySelectorAll('link[rel="stylesheet"]')].find(link=>link.href.includes('hallmark-mobile.css'));
   const mobileStylesheet=[...document.querySelectorAll('link[rel="stylesheet"]')].find(link=>link.href.includes('hallmark-mobile.css'));
   return {width:document.documentElement.clientWidth,scrollWidth:document.documentElement.scrollWidth,
    cssVersion:mobileStylesheet?new URL(mobileStylesheet.href).searchParams.get('v'):'',
    quickNav:getComputedStyle(document.querySelector('.mobile-quick-nav')).display,
    trustGrid:getComputedStyle(document.querySelector('.trust-highlights .hero-trust-strip')).display,
    reviewsTrack:getComputedStyle(document.querySelector('.mobile-reviews-track')).display,
    stepsGrid:getComputedStyle(document.querySelector('.mobile-steps-list')).display,
    cssVersion:mobileStylesheet?new URL(mobileStylesheet.href).searchParams.get('v'):'',
    quickNav:getComputedStyle(document.querySelector('.mobile-quick-nav')).display,
    trustGrid:getComputedStyle(document.querySelector('.trust-highlights .hero-trust-strip')).display,
    reviewsTrack:getComputedStyle(document.querySelector('.mobile-reviews-track')).display,
    stepsGrid:getComputedStyle(document.querySelector('.mobile-steps-list')).display,
    serifRegular:regular.some(x=>x.status==='loaded'),serifItalic:italic.some(x=>x.status==='loaded'),
    hero:getComputedStyle(document.querySelector('h1')).fontFamily,
    heading:getComputedStyle(document.querySelector('#servicos h2')).fontFamily,
    cta:getComputedStyle(document.querySelector('.services-mobile-action')).fontFamily,
    links:[...document.querySelectorAll('#servicos a')].map(a=>a.href),
    forms:document.querySelectorAll('form,#orcamento,a[href="#orcamento"],.service-detail-links').length,
    fleet:document.querySelectorAll('.fleet-mobile-card').length,
    photos:decoded.every(Boolean),touch:[...document.querySelectorAll('[data-services-prev],[data-services-next],[data-services-dot]')].every(e=>e.getBoundingClientRect().width>=44&&e.getBoundingClientRect().height>=44),
    snap:getComputedStyle(document.querySelector('#mobile-services-track')).scrollSnapType,
    brand:document.querySelector('.brand img').naturalWidth
   };
  });
  assert.equal(data.width,width);assert.ok(data.scrollWidth<=width+1,'Horizontal overflow '+width);
  assert.equal(data.cssVersion,'20261211-mobile-layout-r3','Latest mobile stylesheet must be requested');
  assert.equal(data.quickNav,'flex');assert.equal(data.trustGrid,'grid');assert.equal(data.reviewsTrack,'flex');assert.equal(data.stepsGrid,'grid');
  assert.equal(data.cssVersion,'20261211-mobile-layout-r3','Latest mobile stylesheet must be requested');
  assert.equal(data.quickNav,'flex');assert.equal(data.trustGrid,'grid');assert.equal(data.reviewsTrack,'flex');assert.equal(data.stepsGrid,'grid');
  assert.ok(data.serifRegular&&data.serifItalic,'Official font faces must load');
  assert.match(data.hero,/Instrument Serif/);assert.match(data.heading,/Instrument Serif/);assert.match(data.cta,/Instrument Sans/);
  assert.equal(data.links.length,5);assert.equal(new Set(data.links).size,5);
  for(const href of data.links){const u=new URL(href);assert.equal(u.origin,'https://wa.me');assert.equal(u.pathname,'/5511988329725');assert.ok(u.searchParams.get('text').includes('MotoristaOPS'));}
  assert.equal(data.forms,0);assert.equal(data.fleet,10);assert.ok(data.photos&&data.brand);assert.ok(data.touch);assert.match(data.snap,/x mandatory/);
  assert.ok(responses.some(r=>r.url.endsWith('InstrumentSerif-Regular.ttf')&&r.status===200));
  assert.ok(responses.some(r=>r.url.endsWith('InstrumentSerif-Italic.ttf')&&r.status===200));
  const fleetMetrics=await page.locator('#veiculos').evaluate(el=>({labels:el.querySelectorAll('[data-fleet-image-label]').length,removed:el.querySelectorAll('.fleet-disclaimer,.fleet-mobile-credit,.fleet-mobile-examples').length,icons:[...el.querySelectorAll('.fleet-metric-icon')].map(svg=>({width:svg.getBoundingClientRect().width,rendered:svg.children.length>0,stroke:svg.getAttribute('stroke-width')})),facts:[...el.querySelectorAll('.fleet-metrics li')].map(li=>({width:li.clientWidth,scroll:li.scrollWidth,font:parseFloat(getComputedStyle(li).fontSize)}))}));
  assert.equal(fleetMetrics.labels,10);assert.equal(fleetMetrics.removed,0);assert.equal(fleetMetrics.icons.length,20);
  assert.ok(fleetMetrics.icons.every(i=>i.width===24&&i.rendered&&i.stroke==='1.75'));
  assert.equal(fleetMetrics.facts.length,20);assert.ok(fleetMetrics.facts.every(i=>i.scroll<=i.width+1&&i.font>=12));
  await page.locator('#veiculos').screenshot({path:dir+'/fleet-'+width+'.png',animations:'disabled'});
  await page.locator('[data-fleet-dot="9"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-fleet-position]').textContent.includes('10 / 10'));
  await page.locator('#veiculos').screenshot({path:dir+'/fleet-last-'+width+'.png',animations:'disabled'});
  await page.locator('[data-fleet-dot="0"]').click();
  await page.waitForFunction(()=>document.querySelector('[data-fleet-position]').textContent.includes('01 / 10'));
  const rail=page.locator('#mobile-services-track');
  await page.locator('[data-services-next]').click();await page.waitForFunction(()=>document.querySelector('[data-services-position]').textContent.includes('02 / 05'));
  await page.locator('[data-services-dot="4"]').click();await page.waitForFunction(()=>document.querySelector('[data-services-position]').textContent.includes('05 / 05')&&document.querySelector('[data-services-next]').disabled);
  await rail.focus();await page.keyboard.press('Home');await page.waitForFunction(()=>document.querySelector('[data-services-position]').textContent.includes('01 / 05'));
  await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});
  await page.screenshot({path:dir+'/full-'+width+'.png',fullPage:true,animations:'disabled'});
  await page.locator('#servicos').screenshot({path:dir+'/services-'+width+'.png',animations:'disabled'});
  assert.deepEqual(errors,[]);
  results.push({width,...data,pageErrors:errors});await page.close();
 }
 fs.writeFileSync(dir+'/results.json',JSON.stringify(results,null,2));
 console.log('PASS: mobile responsive layout, real local fonts, five WhatsApp links, no forms, carousel keyboard and controls, all fleet photos, at 320/360/390/430 CSS px.');
}finally{await browser.close();}
