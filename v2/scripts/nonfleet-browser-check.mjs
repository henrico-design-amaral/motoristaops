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
    ...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary"),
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
    () => Boolean(window.MotoristaIconSystem) &&
      document.querySelectorAll("svg[data-mo-icon] > path, svg[data-mo-icon] > rect, svg[data-mo-icon] > circle").length > 0,
    null,
    { timeout: 10000 },
  );
  await page.evaluate(() => document.fonts.ready.then(() => true));

  await page.locator("#servicos").scrollIntoViewIfNeeded();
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
      iconCount: icons.length,
      allIconsRendered: icons.every((icon) => icon.children.length > 0 && icon.getAttribute("stroke-width") === "1.75"),
      serviceCards: serviceCards.length,
      serviceImageCount: document.querySelectorAll("#servicos img").length,
      serviceImagesLoaded: [...document.querySelectorAll("#servicos img")].every((image) => image.complete && image.naturalWidth > 0),
      serviceIconWidth: serviceIcon ? getComputedStyle(serviceIcon).width : null,
      serviceIconColor: serviceIcon ? getComputedStyle(serviceIcon).color : null,
      heroFont: heroHeading ? getComputedStyle(heroHeading).fontFamily : "",
      serviceFont: serviceHeading ? getComputedStyle(serviceHeading).fontFamily : "",
      serviceBodyFont: document.querySelector("#srail .card-body p") ? getComputedStyle(document.querySelector("#srail .card-body p")).fontFamily : "",
      kickerFont: document.querySelector("#servicos .kicker") ? getComputedStyle(document.querySelector("#servicos .kicker")).fontFamily : "",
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
  assert.equal(runtime.iconCount, 31);
  assert.equal(runtime.allIconsRendered, true, "Every non-fleet icon must render through MotoristaIconSystem");
  assert.equal(runtime.serviceCards, 8);
  assert.equal(runtime.serviceImageCount, 8);
  assert.equal(runtime.serviceImagesLoaded, true, "All eight service images must load");
  assert.equal(runtime.serviceIconWidth, "32px");
  assert.equal(runtime.serviceIconColor, "rgb(21, 21, 24)");
  assert.ok(runtime.heroFont.includes("Instrument Serif"), "The approved hero H1 must use Instrument Serif");
  assert.ok(runtime.serviceFont.includes("Instrument Serif"), "Service-card editorial headings must use Instrument Serif");
  assert.ok(runtime.serviceBodyFont.includes("Instrument Sans"), "Service supporting copy must use Instrument Sans");
  assert.ok(runtime.kickerFont.includes("Instrument Sans"), "Section labels and kickers must use Instrument Sans");
  assert.ok(runtime.sectionHeadingFonts.length > 0 && runtime.sectionHeadingFonts.every((family) => family.includes("Instrument Serif")), "All non-fleet editorial section and service-card headings must use Instrument Serif");

  assert.equal(runtime.instrumentSansLoaded, true, "Instrument Sans must load locally");
  assert.equal(runtime.instrumentSerifLoaded, true, "Instrument Serif must load locally");
  assert.equal(runtime.formCount, 0, "V2 desktop must not restore quote forms");
  assert.equal(runtime.removedAtendimentoCount, 0, "Removed atendimento section must stay absent");
  assert.equal(runtime.removedQuoteSectionCount, 0, "Removed quote section must stay absent");
  assert.equal(runtime.serviceLinkCount, 8);
  assert.equal(runtime.whatsappServiceLinkCount, 4);
  assert.equal(runtime.floatingWhatsAppCount, 1);
  assert.equal(runtime.footerCount, 1);

  const initialMotion = await page.evaluate(() => window.MOPS_MOTION);
  assert.equal(initialMotion.smoothScrollEnabled, true, "Desktop fine-pointer wheel inertia must be enabled");
  assert.equal(initialMotion.maskRevealEnabled, true, "Editorial mask reveals must be enabled");
  assert.equal(initialMotion.heroPhotoEnabled, true, "Living Hero photography must be enabled");
  assert.equal(initialMotion.pinnedScrollytellingEnabled, true, "Desktop review scrollytelling must be pinned");
  assert.equal(initialMotion.viewTransitionsEnabled, true, "Chromium must expose View Transitions");

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(120);
  await page.mouse.move(1180, 480);
  await page.waitForTimeout(100);
  const heroTransform = await page.locator(".hero-bg").evaluate((element) => getComputedStyle(element).transform);
  assert.notEqual(heroTransform, "none", "Hero photography must respond to scroll/pointer parallax");

  const startScroll = await page.evaluate(() => window.scrollY);
  await page.mouse.move(1200, 820);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(80);
  const intermediateScroll = await page.evaluate(() => window.scrollY);
  await page.waitForTimeout(420);
  const settledScroll = await page.evaluate(() => window.scrollY);
  assert.ok(intermediateScroll > startScroll && intermediateScroll < startScroll + 600, "Wheel scrolling must ease rather than jump to the target");
  assert.ok(settledScroll > intermediateScroll, "Wheel scrolling must continue with inertial interpolation");
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(450);

  await page.locator('a[href="#servicos"]').first().click();
  await page.waitForFunction(() => window.MOPS_MOTION.viewTransitionCount > 0, null, { timeout: 5000 });
  await page.waitForFunction(() => location.hash === "#servicos", null, { timeout: 5000 });
  assert.equal(await page.evaluate(() => location.hash), "#servicos", "View Transition navigation must preserve the destination hash");
  await page.waitForFunction(
    () => document.querySelector("#servicos h2")?.dataset.motionRevealed === "true",
    null,
    { timeout: 5000 },
  );

  await page.locator("#avaliacoes").scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  const pinStart = await page.evaluate(() => {
    const section = document.querySelector("#avaliacoes");
    return {
      top: window.scrollY + section.getBoundingClientRect().top,
      height: section.offsetHeight,
      viewport: innerHeight,
      distance: section.offsetHeight - innerHeight,
      stickyTop: getComputedStyle(document.querySelector("#avaliacoes .review-grid")).position,
      gridColumns: getComputedStyle(document.querySelector("#avaliacoes .review-grid")).gridTemplateColumns.split(" ").length,
      reviewWindowWidth: document.querySelector("#avaliacoes .review-window").clientWidth,
      reviewTrackWidth: document.querySelector("#avaliacoes .review-track").scrollWidth,
    };
  });
  assert.equal(pinStart.stickyTop, "sticky");
  assert.equal(pinStart.gridColumns, 2, "Pinned review narrative must use a two-column editorial composition");
  assert.ok(pinStart.reviewWindowWidth > 320, "Pinned review viewport must retain a useful reading width");
  assert.ok(pinStart.reviewTrackWidth > pinStart.reviewWindowWidth + 400, "Review cards must create a meaningful horizontal story distance");
  assert.ok(pinStart.distance > 400, "Pinned review story must have a meaningful vertical scroll distance");
  await page.evaluate(({ top, distance }) => window.scrollTo(0, top + distance * 0.5), pinStart);
  await page.waitForTimeout(120);
  const pinMiddle = await page.evaluate(() => ({
    transform: getComputedStyle(document.querySelector("#avaliacoes .review-track")).transform,
    frameTop: document.querySelector("#avaliacoes .review-grid").getBoundingClientRect().top,
    headerHeight: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header")) || 0,
  }));
  assert.notEqual(pinMiddle.transform, "none", "Review cards must move horizontally during pinned vertical scroll");
  assert.ok(Math.abs(pinMiddle.frameTop - pinMiddle.headerHeight) < 3, "Review narrative frame must remain pinned beneath the header");
  await page.locator("#duvidas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);

  await page.locator(".v04-head").screenshot({ path: `${artifactDir}/nonfleet-header-1440.png` });
  await page.locator("#servicos").scrollIntoViewIfNeeded();
  await page.waitForTimeout(80);
  const floatBetweenSections = await page.locator(".wa-float").evaluate((element) => ({
    hidden: element.classList.contains("is-hidden"),
    opacity: getComputedStyle(element).opacity,
    pointerEvents: getComputedStyle(element).pointerEvents,
    ariaHidden: element.getAttribute("aria-hidden"),
    tabIndex: element.tabIndex,
    expectedHidden: (() => {
      const floatRect = element.getBoundingClientRect();
      const footer = document.querySelector(".v2-footer")?.getBoundingClientRect();
      const footerVisible = Boolean(footer && footer.top < innerHeight && footer.bottom > 0);
      const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
      const overlaps = targets.some((target) => {
        const rect = target.getBoundingClientRect();
        return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
      });
      return footerVisible || overlaps;
    })(),
  }));
  assert.equal(floatBetweenSections.hidden, floatBetweenSections.expectedHidden, "Floating WhatsApp visibility must match footer visibility and real non-fleet overlap");
  assert.equal(floatBetweenSections.ariaHidden, String(floatBetweenSections.expectedHidden));
  assert.equal(floatBetweenSections.tabIndex, floatBetweenSections.expectedHidden ? -1 : 0);
  assert.equal(floatBetweenSections.opacity, floatBetweenSections.expectedHidden ? "0" : "1");
  assert.equal(floatBetweenSections.pointerEvents, floatBetweenSections.expectedHidden ? "none" : "auto");

  await page.locator("#rodape").scrollIntoViewIfNeeded();
  await page.waitForFunction(
    () => document.querySelector(".v2-footer")?.getBoundingClientRect().top < innerHeight &&
      document.querySelector(".wa-float")?.classList.contains("is-hidden"),
    null,
    { timeout: 5000 },
  );
  await page.locator("#rodape img").evaluateAll((images) => {
    images.forEach((image) => { image.loading = "eager"; });
  });
  await page.waitForFunction(
    () => [...document.querySelectorAll("#rodape img")].every((image) => image.complete && image.naturalWidth > 0),
    null,
    { timeout: 15000 },
  );
  const floatAtFooter = await page.locator(".wa-float").evaluate((element) => {
    const floatRect = element.getBoundingClientRect();
    const footer = document.querySelector(".v2-footer")?.getBoundingClientRect();
    const footerVisible = Boolean(footer && footer.top < innerHeight && footer.bottom > 0);
    const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
    const overlaps = targets.some((target) => {
      const rect = target.getBoundingClientRect();
      return floatRect.left < rect.right && floatRect.right > rect.left &&
        floatRect.top < rect.bottom && floatRect.bottom > rect.top;
    });
    return {
      hidden: element.classList.contains("is-hidden"),
      opacity: getComputedStyle(element).opacity,
      pointerEvents: getComputedStyle(element).pointerEvents,
      ariaHidden: element.getAttribute("aria-hidden"),
      tabIndex: element.tabIndex,
      expectedHidden: footerVisible || overlaps,
    };
  });
  assert.equal(floatAtFooter.hidden, floatAtFooter.expectedHidden, "Floating WhatsApp must hide while the footer is visible or when it overlaps a non-fleet control");
  assert.equal(floatAtFooter.opacity, floatAtFooter.expectedHidden ? "0" : "1");
  assert.equal(floatAtFooter.pointerEvents, floatAtFooter.expectedHidden ? "none" : "auto");
  assert.equal(floatAtFooter.ariaHidden, String(floatAtFooter.expectedHidden));
  assert.equal(floatAtFooter.tabIndex, floatAtFooter.expectedHidden ? -1 : 0);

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

  await page.locator("#inicio").screenshot({ path: `${artifactDir}/nonfleet-hero-1440.png` });
  await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1440.png` });
  const reviewStartTop = await page.evaluate(() => {
    const section = document.querySelector("#avaliacoes");
    return window.scrollY + section.getBoundingClientRect().top;
  });
  await page.evaluate((top) => window.scrollTo(0, top + 8), reviewStartTop);
  await page.waitForTimeout(160);
  const reviewCaptureState = await page.evaluate(() => ({
    scrollY,
    sectionTop: document.querySelector("#avaliacoes").getBoundingClientRect().top,
    frame: (() => { const r = document.querySelector("#avaliacoes .review-grid").getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; })(),
    heading: (() => { const r = document.querySelector("#avaliacoes .section-heading").getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height, gridColumn: getComputedStyle(document.querySelector("#avaliacoes .section-heading")).gridColumn }; })(),
    window: (() => { const r = document.querySelector("#avaliacoes .review-window").getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height }; })(),
    track: (() => { const r = document.querySelector("#avaliacoes .review-track").getBoundingClientRect(); return { left: r.left, top: r.top, width: r.width, height: r.height, transform: getComputedStyle(document.querySelector("#avaliacoes .review-track")).transform }; })(),
    progress: document.querySelector("#avaliacoes").dataset.pinProgress || getComputedStyle(document.querySelector("#avaliacoes")).getPropertyValue("--review-progress"),
  }));
  console.log("Review pin capture geometry:", JSON.stringify(reviewCaptureState));
  await page.locator("#avaliacoes .review-grid").screenshot({ path: `${artifactDir}/nonfleet-reviews-1440.png` });
  await page.locator("#duvidas").screenshot({ path: `${artifactDir}/nonfleet-faq-1440.png` });
  await page.locator("#rodape").screenshot({ path: `${artifactDir}/nonfleet-footer-1440.png` });

  for (const width of [1440, 1280, 1024, 768]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.waitForTimeout(120);
    const pinResponsive = await page.evaluate(() => ({
      enabled: window.MOPS_MOTION.pinnedScrollytellingEnabled,
      sticky: getComputedStyle(document.querySelector("#avaliacoes .review-grid")).position,
      sectionHeight: document.querySelector("#avaliacoes").offsetHeight,
    }));
    if (width >= 1200) {
      assert.equal(pinResponsive.enabled, true, `Pinned scrollytelling must remain enabled at ${width}px`);
      assert.equal(pinResponsive.sticky, "sticky");
    } else {
      assert.equal(pinResponsive.enabled, false, `Pinned scrollytelling must fall back to native review rail at ${width}px`);
      assert.notEqual(pinResponsive.sticky, "sticky");
    }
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
    if (width >= 901) {
      assert.equal(layout.gridColumns, 5, `Desktop grid must have five columns at ${width}px`);
      assert.deepEqual(layout.lastRowColumns, ["2", "3", "4"], `Final service row must be centered at ${width}px`);
    }
    if (width === 1024) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1024.png` });
      await page.waitForTimeout(80);
      const serviceFloat = await page.locator(".wa-float").evaluate((element) => {
        const floatRect = element.getBoundingClientRect();
        const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
        const overlaps = targets.some((target) => {
          const rect = target.getBoundingClientRect();
          return floatRect.left < rect.right && floatRect.right > rect.left && floatRect.top < rect.bottom && floatRect.bottom > rect.top;
        });
        return { overlaps, hidden: element.classList.contains("is-hidden") };
      });
      assert.equal(serviceFloat.overlaps, true, "At 1024px the floating WhatsApp must not cover the last service card action");
      assert.equal(serviceFloat.hidden, true, "Floating WhatsApp must hide on service-card overlap at 1024px");
    }
    if (width === 768) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-768.png` });
      await page.waitForTimeout(80);
      const serviceFloat = await page.locator(".wa-float").evaluate((element) => {
        const floatRect = element.getBoundingClientRect();
        const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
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
  await page.waitForTimeout(120);
  const reducedState = await page.evaluate(() => ({
    smoothScroll: window.MOPS_MOTION.smoothScrollEnabled,
    heroPhoto: window.MOPS_MOTION.heroPhotoEnabled,
    pinned: window.MOPS_MOTION.pinnedScrollytellingEnabled,
    viewTransitions: window.MOPS_MOTION.viewTransitionsEnabled,
    heroTransform: getComputedStyle(document.querySelector(".hero-bg")).transform,
    reviewPosition: getComputedStyle(document.querySelector("#avaliacoes .review-grid")).position,
  }));
  assert.equal(reducedState.smoothScroll, false, "Reduced motion must disable inertial wheel scrolling");
  assert.equal(reducedState.heroPhoto, false, "Reduced motion must disable Hero parallax");
  assert.equal(reducedState.pinned, false, "Reduced motion must disable pinned scrollytelling");
  assert.equal(reducedState.viewTransitions, false, "Reduced motion must disable View Transitions");
  assert.equal(reducedState.heroTransform, "none", "Reduced motion must keep the Hero photo static");
  assert.notEqual(reducedState.reviewPosition, "sticky", "Reduced motion must restore the native review rail");

  const reducedMotion = await page.locator("#srail > .card").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  assert.equal(reducedMotion, "0s", "Service cards must respect prefers-reduced-motion");

  assert.deepEqual(pageErrors, [], "The V2 non-fleet page must not emit runtime errors");
  assert.deepEqual(consoleErrors, [], "The V2 non-fleet page must not emit console errors");
  assert.deepEqual(failedRequests, [], "The V2 non-fleet page must not contain failed asset requests");
  console.log("MotoristaOPS V2 non-fleet browser QA: PASS");
  console.log("Viewports: 1440, 1280, 1024 and 768 CSS px; fleet section excluded.");
  console.log("Screenshots: header, hero, services, reviews, FAQ, footer, 1024px and 768px services.");
} finally {
  await browser.close();
}
