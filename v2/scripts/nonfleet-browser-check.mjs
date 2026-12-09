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
  const response = await page.goto(`${baseUrl}/v2/`, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "V2 desktop preview must return HTTP 200");

  await page.waitForFunction(
    () => Boolean(window.MotoristaIconSystem) &&
      document.querySelectorAll("svg[data-mo-icon] > path, svg[data-mo-icon] > rect, svg[data-mo-icon] > circle").length > 0,
    null,
    { timeout: 10000 },
  );
  await page.evaluate(() => document.fonts.ready.then(() => true));

  const maskDiagnostics = await page.evaluate(() => {
    const heading = document.querySelector(".hero-copy h1");
    return {
      headingExists: Boolean(heading),
      hasMask: heading?.hasAttribute("data-motion-mask") || false,
      revealed: heading?.classList.contains("is-revealed") || false,
      rootClasses: document.documentElement.className,
      motionReady: document.documentElement.classList.contains("mops-motion-ready"),
      reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
      intersectionObserver: typeof IntersectionObserver,
      scripts: [...document.scripts].map((script) => script.getAttribute("src")),
    };
  });
  console.log("MOTION_DIAGNOSTICS", JSON.stringify(maskDiagnostics), "PAGE_ERRORS", JSON.stringify(pageErrors));
  await page.waitForFunction(
    () => document.querySelector(".hero-copy h1")?.hasAttribute("data-motion-mask"),
    null,
    { timeout: 5000 },
  );
  await page.waitForFunction(
    () => document.querySelector(".hero-copy h1")?.classList.contains("is-revealed"),
    null,
    { timeout: 5000 },
  );
  const maskRuntime = await page.locator(".hero-copy h1").evaluate((element) => ({
    hasMask: element.hasAttribute("data-motion-mask"),
    revealed: element.classList.contains("is-revealed"),
    clipPath: getComputedStyle(element).clipPath,
  }));
  assert.equal(maskRuntime.hasMask, true, "Hero heading must use the text-mask system");
  assert.equal(maskRuntime.revealed, true, "Hero heading mask must reveal on entry");

  const viewTransitionSupport = await page.evaluate(() => ({
    api: typeof document.startViewTransition === "function",
    heroName: getComputedStyle(document.querySelector(".hero-copy h1")).viewTransitionName,
  }));
  assert.equal(viewTransitionSupport.api, true, "Chromium QA must exercise the native View Transition API");
  assert.equal(viewTransitionSupport.heroName, "mops-hero-title");
  await page.evaluate(() => {
    const nativeTransition = document.startViewTransition.bind(document);
    window.__mopsViewTransitionCount = 0;
    document.startViewTransition = (update, options) => {
      window.__mopsViewTransitionCount += 1;
      return nativeTransition(update, options);
    };
  });
  await page.locator('[data-lang="en"]').first().click();
  await page.waitForFunction(() => document.documentElement.lang === "en");
  const languageTransitionCount = await page.evaluate(() => window.__mopsViewTransitionCount);
  assert.equal(languageTransitionCount, 1, "Language changes must use a native View Transition");
  await page.locator('[data-lang="pt"]').first().click();
  await page.waitForFunction(() => document.documentElement.lang === "pt-BR");

  await page.mouse.move(140, 420);
  await page.waitForTimeout(100);
  const heroTransformBefore = await page.locator(".hero-bg").evaluate((element) => getComputedStyle(element).transform);
  await page.mouse.move(1280, 520);
  await page.waitForTimeout(140);
  const heroTransformAfter = await page.locator(".hero-bg").evaluate((element) => getComputedStyle(element).transform);
  assert.notEqual(heroTransformAfter, heroTransformBefore, "Hero photograph must respond to restrained pointer parallax");

  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(80);
  await page.mouse.move(700, 500);
  await page.mouse.wheel(0, 420);
  await page.waitForTimeout(40);
  const inertialIntermediate = await page.evaluate(() => window.scrollY);
  assert.ok(inertialIntermediate > 0 && inertialIntermediate < 380, "Desktop wheel scrolling must ease through intermediate positions");
  await page.waitForFunction(() => window.scrollY > 300, null, { timeout: 4000 });

  const pinGeometry = await page.evaluate(() => {
    const section = document.querySelector("#avaliacoes");
    const stage = section.querySelector(".reviews-pin-stage");
    const rail = section.querySelector(".review-track");
    return {
      pinned: section.classList.contains("is-pinned"),
      position: getComputedStyle(stage).position,
      sectionTop: window.scrollY + section.getBoundingClientRect().top,
      sectionHeight: section.offsetHeight,
      stageHeight: stage.offsetHeight,
      railMax: rail.scrollWidth - rail.clientWidth,
      headerHeight: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--v04-header")) || 88,
    };
  });
  assert.equal(pinGeometry.pinned, true, "Reviews must enter pinned scrollytelling on wide desktop");
  assert.equal(pinGeometry.position, "sticky");
  assert.ok(pinGeometry.sectionHeight > pinGeometry.stageHeight);
  assert.ok(pinGeometry.railMax > 0, "Pinned review story must have horizontal travel");
  await page.evaluate(({ sectionTop, sectionHeight, stageHeight }) => {
    const distance = sectionHeight - stageHeight;
    window.scrollTo({ top: sectionTop + distance * 0.5, behavior: "instant" });
  }, pinGeometry);
  await page.waitForTimeout(100);
  const pinMidpoint = await page.evaluate(() => {
    const section = document.querySelector("#avaliacoes");
    const stage = section.querySelector(".reviews-pin-stage");
    const rail = section.querySelector(".review-track");
    const distance = section.offsetHeight - stage.offsetHeight;
    return {
      progress: Math.max(0, Math.min(1, -section.getBoundingClientRect().top / distance)),
      scrollLeft: rail.scrollLeft,
      max: rail.scrollWidth - rail.clientWidth,
      stageTop: stage.getBoundingClientRect().top,
      stickyTop: parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--v04-header")) || 88,
    };
  });
  assert.ok(pinMidpoint.progress > 0.4 && pinMidpoint.progress < 0.6, "Pinned story must track vertical scroll progress");
  assert.ok(pinMidpoint.scrollLeft > pinMidpoint.max * 0.35 && pinMidpoint.scrollLeft < pinMidpoint.max * 0.65, "Review rail must move horizontally with the pinned story");
  assert.ok(Math.abs(pinMidpoint.stageTop - pinMidpoint.stickyTop) < 3, "Review stage must remain pinned below the header");

  const pinTop = pinGeometry.sectionTop;
  const pinDistance = pinGeometry.sectionHeight - pinGeometry.stageHeight;
  await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), pinTop);
  await page.waitForTimeout(80);
  await page.locator("#avaliacoes .reviews-pin-stage").screenshot({ path: `${artifactDir}/nonfleet-reviews-pin-start-1440.png` });
  await page.evaluate(({ top, distance }) => window.scrollTo({ top: top + distance * 0.5, behavior: "instant" }), { top: pinTop, distance: pinDistance });
  await page.waitForTimeout(80);
  await page.locator("#avaliacoes .reviews-pin-stage").screenshot({ path: `${artifactDir}/nonfleet-reviews-pin-middle-1440.png` });
  await page.evaluate(({ top, distance }) => window.scrollTo({ top: top + distance * 0.92, behavior: "instant" }), { top: pinTop, distance: pinDistance });
  await page.waitForTimeout(80);
  await page.locator("#avaliacoes .reviews-pin-stage").screenshot({ path: `${artifactDir}/nonfleet-reviews-pin-end-1440.png` });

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
  assert.ok(runtime.serviceFont.includes("Instrument Sans"), "Service headings must use Instrument Sans");
  assert.ok(runtime.sectionHeadingFonts.length > 0 && runtime.sectionHeadingFonts.every((family) => family.includes("Instrument Sans")), "All non-fleet section and service-card headings must use Instrument Sans");

  assert.equal(runtime.instrumentSansLoaded, true, "Instrument Sans must load locally");
  assert.equal(runtime.instrumentSerifLoaded, true, "Instrument Serif must load locally");
  assert.equal(runtime.formCount, 0, "V2 desktop must not restore quote forms");
  assert.equal(runtime.removedAtendimentoCount, 0, "Removed atendimento section must stay absent");
  assert.equal(runtime.removedQuoteSectionCount, 0, "Removed quote section must stay absent");
  assert.equal(runtime.serviceLinkCount, 8);
  assert.equal(runtime.whatsappServiceLinkCount, 4);
  assert.equal(runtime.floatingWhatsAppCount, 1);
  assert.equal(runtime.footerCount, 1);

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
      const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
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
      const targets = [...document.querySelectorAll(".v04-hero-cta, .v04-nav-contact, .v2-footer, main section:not(#veiculos) a, main section:not(#veiculos) button, main section:not(#veiculos) summary")];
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

  await page.locator("#inicio").screenshot({ path: `${artifactDir}/nonfleet-hero-1440.png` });
  await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1440.png` });
  await page.locator("#avaliacoes .reviews-pin-stage").screenshot({ path: `${artifactDir}/nonfleet-reviews-1440.png` });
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
      reviewPinned: document.querySelector("#avaliacoes").classList.contains("is-pinned"),
      reviewStagePosition: getComputedStyle(document.querySelector("#avaliacoes .reviews-pin-stage")).position,
      };
    });

    assert.ok(layout.documentWidth <= width + 1, `Horizontal overflow at ${width}px: ${layout.documentWidth}px`);
    assert.equal(layout.radius, "12px", `Service card radius mismatch at ${width}px`);
    assert.equal(layout.shadow, "none", `Unexpected service card shadow at ${width}px`);
    assert.equal(layout.iconWidth, "32px", `Service icon size mismatch at ${width}px`);
    if (width >= 1200) {
      assert.equal(layout.reviewPinned, true, `Review scrollytelling must pin at ${width}px`);
      assert.equal(layout.reviewStagePosition, "sticky");
    } else {
      assert.equal(layout.reviewPinned, false, `Review pin must remain disabled below 1200px (${width}px)`);
    }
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

  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.waitForTimeout(80);
  assert.equal(await page.locator("#avaliacoes").evaluate((element) => element.classList.contains("is-pinned")), true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForTimeout(100);
  const reducedState = await page.evaluate(() => ({
    pinned: document.querySelector("#avaliacoes").classList.contains("is-pinned"),
    scrollBehavior: getComputedStyle(document.documentElement).scrollBehavior,
    heroTransform: getComputedStyle(document.querySelector(".hero-bg")).transform,
    heroMask: getComputedStyle(document.querySelector(".hero-copy h1")).clipPath,
    heroOpacity: getComputedStyle(document.querySelector(".hero-copy h1")).opacity,
  }));
  assert.equal(reducedState.pinned, false, "Reduced motion must disable the pinned story");
  assert.equal(reducedState.scrollBehavior, "auto");
  assert.equal(reducedState.heroTransform, "none");
  assert.equal(reducedState.heroMask, "none");
  assert.equal(reducedState.heroOpacity, "1");

  const reducedMotion = await page.locator("#srail > .card").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  assert.equal(reducedMotion, "0s", "Service cards must respect prefers-reduced-motion");

  assert.deepEqual(pageErrors, [], "The V2 non-fleet page must not emit runtime errors");
  assert.deepEqual(consoleErrors, [], "The V2 non-fleet page must not emit console errors");
  assert.deepEqual(failedRequests, [], "The V2 non-fleet page must not contain failed asset requests");
  console.log("MotoristaOPS V2 non-fleet and motion browser QA: PASS");
  console.log("Viewports: 1440, 1280, 1024 and 768 CSS px; fleet section excluded.");
  console.log("Motion: inertial wheel, mask reveal, Hero parallax, pinned reviews and View Transitions; reduced motion verified.");
  console.log("Screenshots: header, hero, services, pinned reviews start/middle/end, FAQ, footer, 1024px and 768px services.");
} finally {
  await browser.close();
}
