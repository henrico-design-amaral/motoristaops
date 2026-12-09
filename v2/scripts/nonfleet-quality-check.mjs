import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");

const html = read("v2/index.html");
const css = read("v2/assets/nonfleet-polish.css");
const motionCss = read("v2/assets/motion-system.css");
const motionSource = read("v2/assets/motion-system.js");
const iconSource = read("v2/assets/motorista-icons.js");
const contentSource = read("v2/content.js");
const appSource = read("v2/app.js");

const fleetStartMarker = '<section class="dark fleet-premium" id="veiculos"';
const fleetStart = html.indexOf(fleetStartMarker);
assert.notEqual(fleetStart, -1, "Fleet section boundary must remain identifiable");
const fleetEndMarker = "</section>";
const fleetEnd = html.indexOf(fleetEndMarker, fleetStart);
assert.notEqual(fleetEnd, -1, "Fleet section closing tag must exist");
const nonFleetHtml = html.slice(0, fleetStart) + html.slice(fleetEnd + fleetEndMarker.length);

const servicesStart = nonFleetHtml.indexOf('<section class="light" id="servicos">');
const servicesEnd = nonFleetHtml.indexOf('<section class="reviews', servicesStart);
assert.ok(servicesStart >= 0 && servicesEnd > servicesStart, "Services section must be present");
const services = nonFleetHtml.slice(servicesStart, servicesEnd);

assert.equal((services.match(/data-svc="/g) || []).length, 8, "V2 services must retain eight service cards");
assert.equal((services.match(/class="icon mo-icon service-symbol"/g) || []).length, 8, "Every service card must use the canonical icon renderer");
assert.equal((services.match(/data-mo-icon="next"/g) || []).length, 8, "Every service card must retain its next-action icon");

const serviceImages = [...services.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
assert.equal(serviceImages.length, 8, "Every service card must retain its image");
for (const image of serviceImages) {
  assert.match(image, /loading="lazy"/, "Below-the-fold service images must load lazily");
  assert.match(image, /decoding="async"/, "Service images must decode asynchronously");
  assert.match(image, /alt=""/, "Service imagery remains decorative beside the card's text link");
}

for (const tagMatch of nonFleetHtml.matchAll(/<a\b[^>]*>/gi)) {
  const tag = tagMatch[0];
  const attributes = [...tag.matchAll(/([^\s=<>/]+)\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/g)].map((match) => match[1].toLowerCase());
  for (const attribute of ["target", "rel"]) {
    const count = attributes.filter((name) => name === attribute).length;
    assert.ok(count <= 1, `Duplicate ${attribute} attribute in link: ${tag.slice(0, 180)}`);
  }
}

const svgTags = [...nonFleetHtml.matchAll(/<svg\b[^>]*>/gi)].map((match) => match[0]);
const brandGlyphs = svgTags.filter((tag) => /\bclass="brandglyph"/.test(tag));
const functionalSvgs = svgTags.filter((tag) => !/\bclass="brandglyph"/.test(tag));
assert.equal(brandGlyphs.length, 1, "The official WhatsApp brand glyph must remain separate from Lucide");
assert.equal(functionalSvgs.length, 31, "All non-fleet functional icons must be accounted for");
assert.ok(functionalSvgs.every((tag) => /data-mo-icon=/.test(tag)), "Every non-fleet functional SVG must resolve through MotoristaIconSystem");
assert.ok(functionalSvgs.every((tag) => /aria-hidden="true"/.test(tag)), "Decorative functional icons must be hidden from assistive technology");

const iconSandbox = { window: {}, document: { querySelectorAll: () => [] } };
vm.runInNewContext(iconSource, iconSandbox, { timeout: 1000 });
const iconSystem = iconSandbox.window.MotoristaIconSystem;
assert.ok(iconSystem, "MotoristaIconSystem must expose its runtime contract");
assert.equal(iconSystem.version, "0.574.0", "Lucide source version must remain pinned");
assert.equal(iconSystem.strokeWidth, 1.75, "Icon stroke must match the canonical 1.75 contract");
const semanticKeys = [...nonFleetHtml.matchAll(/data-mo-icon="([^"]+)"/g)].map((match) => match[1]);
const unknownSemantics = [...new Set(semanticKeys)].filter((key) => !iconSystem.semanticMap[key]);
assert.deepEqual(unknownSemantics, [], "Every semantic icon key must resolve through MotoristaIconSystem");
for (const iconName of Object.values(iconSystem.semanticMap)) {
  assert.ok(iconSystem.lucideNames.includes(iconName), `Missing Lucide source icon: ${iconName}`);
}

const contentSandbox = { window: {} };
vm.runInNewContext(contentSource, contentSandbox, { timeout: 1000 });
const translations = contentSandbox.window.MOPS_CONTENT?.copy;
assert.ok(Array.isArray(translations), "V2 translation dictionary must be available");
const translationIds = [...new Set([...nonFleetHtml.matchAll(/\bdata-l="(\d+)"/g)].map((match) => Number(match[1])))];
const missingTranslations = translationIds.filter((index) => {
  const entry = translations[index];
  return !Array.isArray(entry) || entry.length !== 3 || entry.some((value) => typeof value !== "string" || !value.trim());
});
assert.deepEqual(missingTranslations, [], "Every non-fleet PT/EN/ES content key must have three complete translations");

const cssRules = css.replace(/\/\*[\s\S]*?\*\//g, "");
assert.match(cssRules, /#srail\s*>\s*\.card\s*\{[^}]*border-radius:\s*12px/i, "Service cards must use the approved 12px radius");
assert.match(cssRules, /#srail\s*>\s*\.card\s*\{[^}]*box-shadow:\s*none/i, "Service cards must not introduce shadows");
assert.match(cssRules, /#srail\s*\.service-symbol\s*\{[^}]*width:\s*32px/i, "Service icons must use the canonical 32px size");
assert.match(cssRules, /#srail\s*\.service-symbol\s*\{[^}]*color:\s*var\(--ink\)/i, "Service icons on Marfim must use Graphite");
assert.ok(cssRules.includes('main section:not(#veiculos) .section-heading h2,\n#srail .card-body h3 {\n  font-family: "Instrument Serif", Georgia, serif;'), "Non-fleet editorial section and service-card headings must use Instrument Serif");

assert.match(cssRules, /#srail\s*>\s*\.card:focus-visible\s*,\s*#duvidas\s+summary:focus-visible\s*\{[^}]*outline:\s*3px solid var\(--ink\)/i, "Focus indicators on light surfaces must use a high-contrast outline");
assert.match(cssRules, /\.wa-float:focus-visible/i, "Floating WhatsApp focus state must remain explicit");
assert.ok(appSource.includes('const floatingContact = $(".wa-float");'), "Floating WhatsApp must have a runtime visibility controller");
assert.ok(appSource.includes('$(".v04-hero-cta")') && appSource.includes('$(".v2-footer")') && appSource.includes("main section:not(#veiculos) a") && !appSource.includes('$("#orcamento")'), "Floating WhatsApp exclusions must use non-fleet interactive controls and current contact areas, not the removed form or fleet");
assert.ok(appSource.includes("getBoundingClientRect") && appSource.includes("is-hidden") && appSource.includes("aria-hidden") && appSource.includes("tabIndex"), "Floating WhatsApp overlap must be measured and removed from keyboard navigation");

assert.match(cssRules, /@media\s*\(min-width:\s*901px\)[\s\S]*nth-child\(6\)[\s\S]*grid-column:\s*2[\s\S]*nth-child\(7\)[\s\S]*grid-column:\s*3[\s\S]*nth-child\(8\)[\s\S]*grid-column:\s*4/i, "The final three service cards must be centered in the five-column desktop grid");
assert.doesNotMatch(cssRules, /linear-gradient|transition\s*:\s*all/i, "Non-fleet refinements must not add gradients or transition-all");
assert.doesNotMatch(cssRules, /#vrail|fleet-premium|fleet-card|data-fleet/i, "This stylesheet must not touch the separately managed fleet section");

assert.ok(html.includes('/v2/assets/nonfleet-polish.css?v=20261208-nonfleet'), "Non-fleet CSS must be loaded after the V2 motion stylesheet");
assert.ok(html.includes('/v2/assets/motion-system.css?v=20261209-editorial-motion'), "Editorial motion CSS must be loaded after the non-fleet polish layer");
assert.ok(html.includes('/v2/assets/motion-system.js?v=20261209-editorial-motion'), "Editorial motion JS must be loaded after the base V2 app");
assert.ok(motionCss.includes("#avaliacoes.reviews") && motionCss.includes("var(--review-pin-distance"), "Pinned scrollytelling must use the measured review rail distance");
assert.ok(motionCss.includes("#avaliacoes .review-grid") && motionCss.includes("position: sticky"), "Review narrative must use a sticky pinned frame");
assert.ok(motionCss.includes("::view-transition-old(v2-editorial-heading)"), "View Transition heading choreography must be defined");
assert.ok(motionSource.includes("event.preventDefault();") && motionSource.includes("targetY") && motionSource.includes("requestAnimationFrame(tick)"), "Desktop wheel scrolling must use an interruptible inertial animation loop");
assert.ok(motionSource.includes("pointermove") && motionSource.includes("scale(1.085)"), "Hero photography must respond to pointer movement with restrained scale");
assert.ok(motionSource.includes("startViewTransition"), "In-page navigation must use the View Transition API when available");
assert.ok(appSource.includes('clipPath: "inset(0 0 100% 0)"'), "Editorial text must reveal through a vertical mask");
assert.doesNotMatch(motionCss, /fleet-premium|fleet-card|#vrail|data-fleet/i, "Editorial motion CSS must not alter the separately managed fleet");
assert.doesNotMatch(motionSource, /fleet-premium|fleet-card|#vrail|data-fleet/i, "Editorial motion JS must not alter the separately managed fleet");

assert.ok(html.includes('/v2/assets/motorista-icons.js?v=20261208-icons'), "Canonical icon system must be loaded before V2 content scripts");

function luminance(hex) {
  const channels = hex.match(/[a-f0-9]{2}/gi).map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}
function contrastRatio(a, b) {
  const first = luminance(a);
  const second = luminance(b);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
assert.ok(contrastRatio("#151518", "#F3EFE4") >= 4.5, "Graphite on Marfim must meet normal-text contrast");
assert.ok(contrastRatio("#947546", "#F3EFE4") >= 3, "Champagne Sombra on Marfim must meet non-text contrast");

console.log("MotoristaOPS V2 non-fleet quality gate: PASS");
console.log(`Services: 8 cards, 8 lazy images, 16 service/next icons; non-fleet functional icons: ${functionalSvgs.length}; PT/EN/ES keys: ${translationIds.length}.`);
