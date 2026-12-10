import assert from "node:assert/strict";
import fs from "node:fs";

const playwrightModule = process.env.PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);
const baseUrl = process.env.V2_BASE_URL || "http://127.0.0.1:4173";
const artifactDir = "artifacts";
fs.mkdirSync(artifactDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const pageErrors = [];
const consoleErrors = [];
const failedRequests = [];

function expectedFloatOverlap() {
  const float = document.querySelector(".wa-float");
  const floatRect = float.getBoundingClientRect();
  const targets = [
    ...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary, #veiculos .fleet-card, #veiculos .fleet-carousel-controls button"),
  ];
  return targets.some((element) => {
    const rect = element.getBoundingClientRect();
    return floatRect.left < rect.right && floatRect.right > rect.left &&
      floatRect.top < rect.bottom && floatRect.bottom > rect.top;
  });
}
page.on("pageerror", (error) => pageErrors.push(error.message));
const isFleetResource = (value) =>
  /wikimedia\.org|\/v2\/assets\/source-(1[2-9]|2\d)\./i.test(value);
page.on("console", (message) => {
  if (message.type() === "error" && !isFleetResource(message.text())) {
    consoleErrors.push(message.text());
  }
});
page.on("requestfailed", (request) => {
  if (!isFleetResource(request.url())) {
    failedRequests.push(`${request.url()} :: ${request.failure()?.errorText || "failed"}`);
  }
});

try {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const response = await page.goto(`${baseUrl}/v2/`, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "V2 desktop preview must return HTTP 200");

  await page.waitForFunction(
    () => Boolean(window.MotoristaMotion) && Boolean(window.MotoristaIconSystem) &&
      document.querySelectorAll("svg[data-mo-icon] > path, svg[data-mo-icon] > rect, svg[data-mo-icon] > circle").length > 0,
    null,
    { timeout: 10000 },
  );
  await page.evaluate(() => document.fonts.ready.then(() => true));

  await page.locator("#servicos .section-heading h2").scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 180));
  await page.waitForFunction(
    () => document.querySelector("#servicos .section-heading h2")?.classList.contains("is-visible"),
    null,
    { timeout: 5000 },
  );

  await page.locator("#servicos img").evaluateAll((images) => {
    images.forEach((image) => { image.loading = "eager"; });
  });
  await page.waitForFunction(
    () => [...document.querySelectorAll("#servicos img")].every((image) => image.complete && image.naturalWidth > 0),
    null,
    { timeout: 15000 },
  );

  const runtime = await page.evaluate(() => {
    const icons = [...document.querySelectorAll("svg[data-mo-icon]")];
    const serviceCards = [...document.querySelectorAll("#srail > .card")];
    const serviceIcon = document.querySelector("#srail .service-symbol");
    const heroHeading = document.querySelector(".hero .hero-copy h1");
    const serviceHeading = document.querySelector("#srail h3");
    const serviceLinks = [...document.querySelectorAll("#srail > .card")];
    return {
      iconSystemVersion: window.MotoristaIconSystem?.version,
      motionVersion: window.MotoristaMotion?.version,
      motionScrollMode: window.MotoristaMotion?.smoothScroll,
      supportsViewTransitions: window.MotoristaMotion?.supportsViewTransitions,
      rootScrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
      heroPinHeight: document.querySelector("#inicio")?.getBoundingClientRect().height,
      heroStagePosition: document.querySelector("#inicio .v04-stage") ? getComputedStyle(document.querySelector("#inicio .v04-stage")).position : "",
      heroImageTransform: document.querySelector("#inicio .hero-bg") ? getComputedStyle(document.querySelector("#inicio .hero-bg")).transform : "",
      heroMaskCount: document.querySelectorAll(".hero .hero-copy h1 > .mops-hero-line").length,

      iconCount: icons.length,
      allIconsRendered: icons.every((icon) => icon.children.length > 0 && icon.getAttribute("stroke-width") === "1.75"),
      serviceCards: serviceCards.length,
      serviceImageCount: document.querySelectorAll("#servicos img").length,
      serviceImagesLoaded: [...document.querySelectorAll("#servicos img")].every((image) => image.complete && image.naturalWidth > 0),
      serviceIconWidth: serviceIcon ? getComputedStyle(serviceIcon).width : null,
      serviceIconColor: serviceIcon ? getComputedStyle(serviceIcon).color : null,
      heroFont: heroHeading ? getComputedStyle(heroHeading).fontFamily : "",
      serviceFont: serviceHeading ? getComputedStyle(serviceHeading).fontFamily : "",
      sectionHeadingFonts: [...document.querySelectorAll("main section:not(#veiculos) .section-heading h2, #srail .card-body h3")].map((heading) => getComputedStyle(heading).fontFamily),

      instrumentSansLoaded: document.fonts.check('16px "Instrument Sans"'),
      instrumentSerifLoaded: document.fonts.check('16px "Instrument Serif"'),
      formCount: document.querySelectorAll("form").length,
      removedAtendimentoCount: document.querySelectorAll("#atendimento").length,
      removedQuoteSectionCount: document.querySelectorAll("#orcamento").length,
      serviceLinkCount: serviceLinks.length,
      whatsappServiceLinkCount: serviceLinks.filter((link) => link.href.startsWith("https://wa.me/")).length,
      floatingWhatsAppCount: document.querySelectorAll(".wa-float[href^='https://wa.me/']").length,
      footerCount: document.querySelectorAll(".v2-footer").length,
    };
  });

  assert.equal(runtime.iconSystemVersion, "0.574.0");
  assert.equal(runtime.motionVersion, "2026.12.09");
  assert.equal(runtime.motionScrollMode, "native");
  assert.equal(runtime.rootScrollBehavior, "smooth");
  assert.ok(runtime.heroPinHeight >= 1370, "Desktop Hero must provide a short pinned scrollytelling track at 1440px");
  assert.equal(runtime.heroStagePosition, "sticky");
  assert.notEqual(runtime.heroImageTransform, "none", "Hero image must use a live scroll/pointer transform");
  assert.equal(runtime.heroMaskCount, 2, "Both approved Hero H1 lines must reveal by mask");

  assert.equal(runtime.iconCount, 51);
  assert.equal(runtime.allIconsRendered, true, "Every non-fleet icon must render through MotoristaIconSystem");
  assert.equal(runtime.serviceCards, 8);
  assert.equal(runtime.serviceImageCount, 8);
  assert.equal(runtime.serviceImagesLoaded, true, "All eight service images must load");
  assert.equal(runtime.serviceIconWidth, "32px");
  assert.equal(runtime.serviceIconColor, "rgb(21, 21, 24)");
  assert.ok(runtime.heroFont.includes("Instrument Serif"), "The approved hero H1 must use Instrument Serif");
  assert.ok(runtime.serviceFont.includes("Instrument Sans"), "Service headings must use Instrument Sans");
  assert.ok(runtime.sectionHeadingFonts.length > 0 && runtime.sectionHeadingFonts.every((family) => family.includes("Instrument Sans")), "All non-fleet section and service-card headings must use Instrument Sans");

  assert.equal(runtime.instrumentSansLoaded, true, "Instrument Sans must load locally");
  assert.equal(runtime.instrumentSerifLoaded, true, "Instrument Serif must load locally");
  assert.equal(runtime.formCount, 0, "V2 desktop must not restore quote forms");
  assert.equal(runtime.removedAtendimentoCount, 0, "Removed atendimento section must stay absent");
  assert.equal(runtime.removedQuoteSectionCount, 0, "Removed quote section must stay absent");
  assert.equal(runtime.serviceLinkCount, 8);
  assert.equal(runtime.whatsappServiceLinkCount, 8);
  assert.equal(runtime.floatingWhatsAppCount, 1);
  assert.equal(runtime.footerCount, 1);

  // All eight requests remain contextual when switching the existing language selector.
  for(const lang of ["en","es","pt"]){
    await page.locator('[data-lang="'+lang+'"]').first().evaluate(el=>el.click());
    await page.waitForFunction(l=>document.documentElement.lang.startsWith(l),lang);
    await page.waitForFunction(()=>[...document.querySelectorAll("#srail > .card")].every(a=>{
      const title=a.querySelector("h3").textContent.trim();const u=new URL(a.href);
      return u.origin==="https://wa.me"&&u.pathname==="/5511988329725"&&u.searchParams.get("text")?.includes(title);
    }));
    const contacts = await page.locator("#vrail [data-fleet-card]").evaluateAll(cards =>
      cards.map(card => {
        const link = card.querySelector(".fleet-quote");
        const url = new URL(link.href);
        return {
          category: card.querySelector("h3").textContent.trim(),
          action: link.querySelector("[data-fleet-pt]").textContent.trim(),
          label: link.getAttribute("aria-label"),
          recipient: url.origin + url.pathname,
          message: url.searchParams.get("text"),
        };
      })
    );
    assert.equal(contacts.length, 10);
    for (const contact of contacts) {
      assert.equal(contact.recipient, "https://wa.me/5511988329725");
      assert.ok(contact.label.startsWith(contact.action));
      assert.ok(contact.label.includes(contact.category));
      assert.ok(contact.message.includes(contact.category));
      assert.ok(contact.message.startsWith({ en: "Hello,", es: "¡Hola,", pt: "Olá," }[lang]));
    }
  }
  await page.locator(".v04-head").screenshot({ path: `${artifactDir}/nonfleet-header-1440.png` });
  await page.locator("#servicos").scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const floatBetweenSections = await page.locator(".wa-float").evaluate((element) => ({
    hidden: element.classList.contains("is-hidden"),
    opacity: getComputedStyle(element).opacity,
    pointerEvents: getComputedStyle(element).pointerEvents,
    ariaHidden: element.getAttribute("aria-hidden"),
    tabIndex: element.tabIndex,
    expectedOverlap: (() => {
      const floatRect = element.getBoundingClientRect();
      const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary, #veiculos .fleet-card, #veiculos .fleet-carousel-controls button")];
      return targets.some((target) => {
        const rect = target.getBoundingClientRect();
        return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
      });
    })(),
  }));
  assert.equal(floatBetweenSections.hidden, floatBetweenSections.expectedOverlap, "Floating WhatsApp visibility must match real overlap with non-fleet controls");
  assert.equal(floatBetweenSections.ariaHidden, String(floatBetweenSections.expectedOverlap));
  assert.equal(floatBetweenSections.tabIndex, floatBetweenSections.expectedOverlap ? -1 : 0);
  assert.equal(floatBetweenSections.opacity, floatBetweenSections.expectedOverlap ? "0" : "1");
  assert.equal(floatBetweenSections.pointerEvents, floatBetweenSections.expectedOverlap ? "none" : "auto");

  await page.locator("#rodape").scrollIntoViewIfNeeded();
  await page.locator("#rodape img").evaluateAll((images) => {
    images.forEach((image) => { image.loading = "eager"; });
  });
  await page.waitForFunction(
    () => [...document.querySelectorAll("#rodape img")].every((image) => image.complete && image.naturalWidth > 0),
    null,
    { timeout: 15000 },
  );
  const floatAtFooter = await page.locator(".wa-float").evaluate((element) => ({
    hidden: element.classList.contains("is-hidden"),
    opacity: getComputedStyle(element).opacity,
    pointerEvents: getComputedStyle(element).pointerEvents,
    ariaHidden: element.getAttribute("aria-hidden"),
    tabIndex: element.tabIndex,
    expectedOverlap: (() => {
      const floatRect = element.getBoundingClientRect();
      const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary, #veiculos .fleet-card, #veiculos .fleet-carousel-controls button")];
      return targets.some((target) => {
        const rect = target.getBoundingClientRect();
        return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
      });
    })(),
  }));
  assert.equal(floatAtFooter.expectedOverlap, true, "Footer must overlap the floating WhatsApp action");
  assert.equal(floatAtFooter.hidden, true);
  assert.equal(floatAtFooter.opacity, "0");
  assert.equal(floatAtFooter.pointerEvents, "none");
  assert.equal(floatAtFooter.ariaHidden, "true");
  assert.equal(floatAtFooter.tabIndex, -1);

  const identityAssets = await page.evaluate(() => ({
    headerLogo: document.querySelector(".v04-head .brand img")?.getAttribute("src"),
    footerLogo: document.querySelector("#rodape .foot-brand .brand img")?.getAttribute("src"),
    headerLogoLoaded: (document.querySelector(".v04-head .brand img")?.naturalWidth || 0) > 0,
    footerLogoLoaded: (document.querySelector("#rodape .foot-brand .brand img")?.naturalWidth || 0) > 0,
  }));
  assert.equal(identityAssets.headerLogo, "/v2/assets/logo-main-original-4k.webp");
  assert.equal(identityAssets.footerLogo, "/v2/assets/logo-main-approved.webp");
  assert.equal(identityAssets.headerLogoLoaded, true, "Official header logo must load");
  assert.equal(identityAssets.footerLogoLoaded, true, "Official footer logo must load");

  await page.evaluate(() => {
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  await page.waitForTimeout(80);
  await page.screenshot({ path: `${artifactDir}/nonfleet-hero-1440.png` });
  await page.evaluate(() => window.scrollTo({ top: Math.round(innerHeight * 0.22), behavior: "instant" }));
  await page.waitForTimeout(80);
  await page.screenshot({ path: `${artifactDir}/nonfleet-hero-pin-1440.png` });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1440.png` });
  const viewTransitionReady = await page.evaluate(() =>
    typeof document.startViewTransition === "function" &&
    window.MotoristaMotion?.supportsViewTransitions === true
  );
  assert.equal(viewTransitionReady, true, "Chromium must support the native section View Transition");
  await page.locator('.v04-head a[href="#avaliacoes"]').first().click();
  await page.waitForFunction(() => location.hash === "#avaliacoes", null, { timeout: 5000 });
  await page.waitForFunction(
    () => document.querySelector("#avaliacoes")?.getBoundingClientRect().top >= 70 &&
      document.querySelector("#avaliacoes")?.getBoundingClientRect().top <= 110,
    null,
    { timeout: 5000 },
  );
  await page.waitForFunction(
    () => !document.querySelector(".mops-view-active"),
    null,
    { timeout: 5000 },
  );

  await page.locator("#avaliacoes").screenshot({ path: `${artifactDir}/nonfleet-reviews-1440.png` });
  await page.locator("#duvidas").screenshot({ path: `${artifactDir}/nonfleet-faq-1440.png` });
  await page.locator("#rodape").screenshot({ path: `${artifactDir}/nonfleet-footer-1440.png` });

  for (const width of [1440, 1280, 1024, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    const layout = await page.evaluate(() => {
      const rail = document.querySelector("#srail");
      const cards = [...rail.children];
      const card = cards[0];
      const icon = rail.querySelector(".service-symbol");
      const cardStyle = getComputedStyle(card);
      return {
        viewportWidth: innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        gridColumns: getComputedStyle(rail).gridTemplateColumns.split(" ").filter(Boolean).length,
        lastRowColumns: cards.slice(5, 8).map((item) => getComputedStyle(item).gridColumnStart),
        radius: cardStyle.borderRadius,
        shadow: cardStyle.boxShadow,
        iconWidth: icon ? getComputedStyle(icon).width : null,
      };
    });

    assert.ok(layout.documentWidth <= width + 1, `Horizontal overflow at ${width}px: ${layout.documentWidth}px`);
    assert.equal(layout.radius, "12px", `Service card radius mismatch at ${width}px`);
    assert.equal(layout.shadow, "none", `Unexpected service card shadow at ${width}px`);
    assert.equal(layout.iconWidth, "32px", `Service icon size mismatch at ${width}px`);
    const carousel = await page.locator("#srail").evaluate(rail => ({display:getComputedStyle(rail).display,snap:getComputedStyle(rail).scrollSnapType,overflow:rail.scrollWidth>rail.clientWidth,allOneRow:[...rail.children].every(card=>Math.abs(card.offsetTop-rail.children[0].offsetTop)<2)}));
    assert.equal(carousel.display,"flex");
    assert.equal(carousel.snap,"x mandatory");
    assert.equal(carousel.overflow,true);
    assert.equal(carousel.allOneRow,true);
    const fleetGrid=await page.locator("#vrail").evaluate(rail=>({display:getComputedStyle(rail).display,columns:getComputedStyle(rail).gridTemplateColumns.split(" ").filter(Boolean).length,snap:getComputedStyle(rail).scrollSnapType,count:rail.querySelectorAll("[data-fleet-card]").length}));
    assert.equal(fleetGrid.count,10);
    if(width>900){assert.equal(fleetGrid.display,"grid");assert.equal(fleetGrid.columns,5,"Desktop fleet must render five actual columns rather than an accidental single stack");}
    else{assert.equal(fleetGrid.display,"flex");assert.equal(fleetGrid.snap,"x mandatory");}
    await page.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
    const facts=await page.locator("#veiculos .fleet-facts li").evaluateAll(items=>items.map(li=>{
      const text=li.querySelector("[data-fleet-pt]");const style=getComputedStyle(text);
      return {label:text.textContent,available:li.clientWidth,actual:text.clientWidth,font:parseFloat(style.fontSize),color:style.color,scroll:text.scrollWidth,client:text.clientWidth};
    }));
    assert.equal(facts.length,20);
    const badFacts=facts.filter(x=>Math.abs(x.actual-(x.available-32))>2||x.font<12||x.scroll>x.client+1);
    assert.deepEqual(badFacts,[],`Fleet facts must use their full grid cell and remain legible at ${width}px`);
    const fleetMetrics=await page.locator("#veiculos").evaluate(el=>({icons:[...el.querySelectorAll("svg.fleet-metric-icon")].map(svg=>({width:svg.getBoundingClientRect().width,rendered:svg.children.length>0,stroke:svg.getAttribute("stroke-width")})),labels:el.querySelectorAll("[data-fleet-image-label]").length,removed:el.querySelectorAll(".fleet-model-reference,.fleet-disclaimer,.fleet-photo-credit").length}));
    assert.equal(fleetMetrics.labels,10);assert.equal(fleetMetrics.removed,0);assert.equal(fleetMetrics.icons.length,20);
    assert.ok(fleetMetrics.icons.every(i=>i.width===24&&i.rendered&&i.stroke==="1.75"));
    if(width===1440||width===1024){
      await page.evaluate(()=>document.activeElement?.blur());
      await page.locator("#veiculos").evaluate(e=>e.scrollIntoView({block:"start",behavior:"instant"}));
      await page.waitForFunction(()=>{
        const floating=document.querySelector(".wa-float");const b=floating.getBoundingClientRect();
        const overlaps=[...document.querySelectorAll("#veiculos .fleet-card, #veiculos .fleet-carousel-controls button")].some(el=>{const r=el.getBoundingClientRect();return b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top;});
        return !overlaps||floating.classList.contains("is-hidden");
      });
      await page.locator("#veiculos").screenshot({path:artifactDir+"/nonfleet-fleet-grid-"+width+".png",animations:"disabled"});
    }
    await page.locator("#srail").focus();
    await page.keyboard.press("Home");
    await page.waitForFunction(()=>document.querySelector("#servicos [data-services-prev]").disabled);
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(()=>document.querySelector("#srail").scrollLeft>5);
    await page.keyboard.press("End");
    await page.waitForFunction(()=>document.querySelector("#servicos [data-services-next]").disabled);
    await page.keyboard.press("Home");
    await page.waitForFunction(()=>document.querySelector("#servicos [data-services-prev]").disabled);
    if (width === 1024) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1024.png` });
      await page.waitForTimeout(80);
      const serviceFloat = await page.locator(".wa-float").evaluate((element) => {
        const floatRect = element.getBoundingClientRect();
        const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary, #veiculos .fleet-card, #veiculos .fleet-carousel-controls button")];
        const overlaps = targets.some((target) => {
          const rect = target.getBoundingClientRect();
          return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
        });
        return { overlaps, hidden: element.classList.contains("is-hidden") };
      });
      assert.equal(serviceFloat.hidden, serviceFloat.overlaps, "Floating WhatsApp must match actual overlap at 1024px");
    }
    if (width === 768) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-768.png` });
      await page.waitForTimeout(80);
      const serviceFloat = await page.locator(".wa-float").evaluate((element) => {
        const floatRect = element.getBoundingClientRect();
        const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary, #veiculos .fleet-card, #veiculos .fleet-carousel-controls button")];
        const overlaps = targets.some((target) => {
          const rect = target.getBoundingClientRect();
          return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
        });
        return { overlaps, hidden: element.classList.contains("is-hidden") };
      });
      assert.equal(serviceFloat.hidden, serviceFloat.overlaps, "Floating WhatsApp must match real non-fleet overlap at 768px");
    }
  }

  await page.keyboard.press("Tab");
  await page.locator("#srail > .card").first().evaluate((element) => element.focus());
  const serviceFocus = await page.locator("#srail > .card").first().evaluate((element) => ({
    visible: element.matches(":focus-visible"),
    outlineColor: getComputedStyle(element).outlineColor,
    outlineWidth: getComputedStyle(element).outlineWidth,
  }));
  assert.equal(serviceFocus.visible, true, "Keyboard focus must use the visible focus treatment");
  assert.equal(serviceFocus.outlineColor, "rgb(21, 21, 24)");
  assert.equal(serviceFocus.outlineWidth, "3px");

  await page.locator("#duvidas summary").first().evaluate((element) => element.focus());
  const faqFocus = await page.locator("#duvidas summary").first().evaluate((element) => ({
    visible: element.matches(":focus-visible"),
    outlineColor: getComputedStyle(element).outlineColor,
    outlineWidth: getComputedStyle(element).outlineWidth,
  }));
  assert.equal(faqFocus.visible, true);
  assert.equal(faqFocus.outlineColor, "rgb(21, 21, 24)");
  assert.equal(faqFocus.outlineWidth, "3px");

  await page.emulateMedia({ reducedMotion: "reduce" });
  const reducedHero = await page.locator("#inicio").evaluate((element) => ({
    height: element.getBoundingClientRect().height,
    stagePosition: getComputedStyle(element.querySelector(".v04-stage")).position,
    imageTransform: getComputedStyle(element.querySelector(".hero-bg")).transform,
  }));
  const viewportHeight = await page.evaluate(() => window.innerHeight);
  assert.ok(reducedHero.height < viewportHeight * 1.2, "Reduced motion must remove the pinned Hero scroll track");
  assert.notEqual(reducedHero.stagePosition, "sticky");
  assert.equal(reducedHero.imageTransform, "none");
  const reducedMotion = await page.locator("#srail > .card").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  assert.equal(reducedMotion, "0s", "Service cards must respect prefers-reduced-motion");

  assert.deepEqual(pageErrors, [], "The V2 non-fleet page must not emit runtime errors");
  assert.deepEqual(consoleErrors, [], "The V2 non-fleet page must not emit console errors");
  assert.deepEqual(failedRequests, [], "The V2 non-fleet page must not contain failed asset requests");

  // Official independent mobile source; substitute exactly the canonical local font files,
  // as the production landing build does when assigning its hashed URLs.
  const mobile = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
  const mobileErrors=[];
  mobile.on("pageerror",error=>mobileErrors.push(error.message));
  const mobilePath="/source/landing/public/mobile/index.html";
  await mobile.route("**"+mobilePath, async route=>{
    const response=await route.fetch();
    const html=(await response.text())
      .replaceAll("__MOPS_FONT_NORMAL__","/source/landing/src/fonts/instrument-sans-normal.woff2")
      .replaceAll("__MOPS_FONT_ITALIC__","/source/landing/src/fonts/instrument-sans-italic.woff2");
    await route.fulfill({response,body:html});
  });
  await mobile.goto(baseUrl+mobilePath,{waitUntil:"domcontentloaded"});
  await mobile.evaluate(()=>document.fonts.ready.then(()=>true));
  const mr=mobile.locator("#mobile-services-track");
  const section=mobile.locator("#servicos");
  const mobilePrev=section.locator("[data-services-prev]");
  const mobileNext=section.locator("[data-services-next]");
  assert.equal(await mr.locator("[data-service-slide]").count(),5);
  assert.equal(await mobile.locator("#veiculos [data-fleet-card]").count(),10);
  await section.locator("img").evaluateAll(images=>images.forEach(i=>i.loading="eager"));
  await mobile.waitForFunction(()=>[...document.querySelectorAll("#servicos img")].every(i=>i.complete&&i.naturalWidth>0),null,{timeout:10000});
  for(const width of [430,390,320]){
    await mobile.setViewportSize({width,height:844});
    await mobile.emulateMedia({reducedMotion:"reduce"});
    await mr.focus();
    await mobile.keyboard.press("Home");
    await mobile.waitForFunction(()=>document.querySelector("#servicos [data-services-prev]").disabled);
    const layout=await mr.evaluate(rail=>({
      snap:getComputedStyle(rail).scrollSnapType, display:getComputedStyle(rail).display,
      overflow:rail.scrollWidth>rail.clientWidth, documentWidth:document.documentElement.scrollWidth,
      row:[...rail.children].every(c=>Math.abs(c.offsetTop-rail.children[0].offsetTop)<2),
      cards:[...rail.children].map(c=>c.getBoundingClientRect().width)
    }));
    assert.equal(layout.display,"flex");assert.equal(layout.snap,"x mandatory");assert.ok(layout.overflow&&layout.row);
    assert.ok(layout.documentWidth<=width+1);assert.ok(layout.cards.every(w=>w<=width));
    await section.screenshot({path:artifactDir+"/nonfleet-services-mobile-"+width+".png"});
    await mobileNext.click();
    await mobile.waitForFunction(()=>document.querySelector("#mobile-services-track").scrollLeft>5);
    await section.locator("[data-services-dot='4']").click();
    await mobile.waitForFunction(()=>document.querySelector("#servicos [data-services-next]").disabled);
    assert.equal(await section.locator("[data-services-position]").textContent(),"05 / 05");
    assert.equal(await section.locator("[data-services-dot='4']").getAttribute("aria-current"),"true");
    await mobilePrev.click();
    await mobile.waitForFunction(()=>!document.querySelector("#servicos [data-services-next]").disabled);
  }
  assert.equal(await mobile.locator('form, #orcamento, a[href="#orcamento"], .service-detail-links').count(),0,"Official mobile must not retain the removed quote flow or internal service links");
  const mobileCards = await mr.locator("[data-service-slide]").evaluateAll(cards=>cards.map(a=>({href:a.href,target:a.target,rel:a.rel})));
  assert.equal(mobileCards.length,5);
  assert.equal(new Set(mobileCards.map(a=>a.href)).size,5);
  for(const card of mobileCards){
    const url = new URL(card.href);
    assert.equal(url.origin,"https://wa.me");
    assert.equal(url.pathname,"/5511988329725");
    assert.ok(url.searchParams.get("text")?.includes("MotoristaOPS"));
    assert.equal(card.target,"_blank");
    assert.ok(card.rel.includes("noopener") && card.rel.includes("noreferrer"));
  }
  assert.match(new URL(mobileCards[1].href).searchParams.get("text"),/Agenda corporativa/,"Corporate card must open the contextual WhatsApp request");
  assert.deepEqual(mobileErrors,[],"Mobile services must have no uncaught page errors");
  await mobile.close();

  console.log("MotoristaOPS V2 non-fleet browser QA: PASS");
  console.log("Viewports: 1440, 1280, 1024 and 768 CSS px; fleet section excluded.");
  console.log("Screenshots: header, hero, services, reviews, FAQ, footer, 1024px and 768px services.");
} finally {
  await browser.close();
}
