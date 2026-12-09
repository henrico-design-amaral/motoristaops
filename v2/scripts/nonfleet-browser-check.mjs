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
page.on("pageerror", (error) => pageErrors.push(error.message));

try {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const response = await page.goto(`${baseUrl}/v2/`, { waitUntil: "domcontentloaded" });
  assert.equal(response?.status(), 200, "V2 desktop preview must return HTTP 200");

  await page.waitForFunction(
    () => Boolean(window.MotoristaIconSystem) &&
      document.querySelectorAll("svg[data-mo-icon] > path, svg[data-mo-icon] > rect, svg[data-mo-icon] > circle").length > 0,
    null,
    { timeout: 10000 },
  );

  const runtime = await page.evaluate(() => {
    const icons = [...document.querySelectorAll("svg[data-mo-icon]")];
    const serviceCards = [...document.querySelectorAll("#srail > .card")];
    const serviceIcon = document.querySelector("#srail .service-symbol");
    return {
      iconSystemVersion: window.MotoristaIconSystem?.version,
      iconCount: icons.length,
      allIconsRendered: icons.every((icon) => icon.children.length > 0 && icon.getAttribute("stroke-width") === "1.75"),
      serviceCards: serviceCards.length,
      serviceIconWidth: serviceIcon ? getComputedStyle(serviceIcon).width : null,
      serviceIconColor: serviceIcon ? getComputedStyle(serviceIcon).color : null,
    };
  });
  assert.equal(runtime.iconSystemVersion, "0.574.0");
  assert.equal(runtime.iconCount, 31);
  assert.equal(runtime.allIconsRendered, true, "Every non-fleet icon must render through MotoristaIconSystem");
  assert.equal(runtime.serviceCards, 8);
  assert.equal(runtime.serviceIconWidth, "32px");
  assert.equal(runtime.serviceIconColor, "rgb(21, 21, 24)");

  await page.locator("#inicio").screenshot({ path: `${artifactDir}/nonfleet-hero-1440.png` });
  await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1440.png` });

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
    if (width >= 901) {
      assert.equal(layout.gridColumns, 5, `Desktop grid must have five columns at ${width}px`);
      assert.deepEqual(layout.lastRowColumns, ["2", "3", "4"], `Final service row must be centered at ${width}px`);
    }
    if (width === 1024) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-1024.png` });
    }
    if (width === 768) {
      await page.locator("#servicos").screenshot({ path: `${artifactDir}/nonfleet-services-768.png` });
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

  const reducedMotion = await page.locator("#srail > .card").first().evaluate((element) => getComputedStyle(element).transitionDuration);
  assert.equal(reducedMotion, "0s", "Service cards must respect prefers-reduced-motion");

  await page.evaluate(() => document.activeElement?.blur());
  await page.locator("#avaliacoes").screenshot({ path: `${artifactDir}/nonfleet-reviews-1440.png` });
  await page.locator("#duvidas").screenshot({ path: `${artifactDir}/nonfleet-faq-1440.png` });

  assert.deepEqual(pageErrors, [], "The V2 non-fleet page must not emit runtime errors");
  console.log("MotoristaOPS V2 non-fleet browser QA: PASS");
  console.log("Viewports: 1440, 1280, 1024 and 768 CSS px; fleet section excluded.");
} finally {
  await browser.close();
}
