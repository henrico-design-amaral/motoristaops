import fs from "node:fs";
import assert from "node:assert/strict";

const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8");
const count = (pattern) => [...html.matchAll(pattern)].length;
const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] ?? "";
const body = html.match(/<body[\s\S]*?<\/body>/i)?.[0] ?? "";
const title = head.match(/<title>([^<]+)<\/title>/i)?.[1] ?? "";
const description = head.match(/<meta\s+name="description"\s+content="([^"]+)"/i)?.[1] ?? "";
const canonical = head.match(/<link\s+rel="canonical"\s+href="([^"]+)"/i)?.[1] ?? "";
const robots = head.match(/<meta\s+name="robots"\s+content="([^"]+)"/i)?.[1] ?? "";

assert.ok(title.length >= 20, "V2 title missing or too short");
assert.ok(description.length >= 70, "V2 meta description missing or too short");
assert.equal(canonical, "https://www.motoristaops.com.br/", "Desktop V2 must canonicalize to the official root URL");
assert.ok(head.includes('name="motoristaops-desktop-release" content="v2-desktop-2026-12-05"'), "Desktop release marker missing");
assert.ok(head.includes('property="og:url" content="https://www.motoristaops.com.br/"'), "Desktop Open Graph URL must be the official root URL");
assert.doesNotMatch(head, /fonts.googleapis.com|fonts.gstatic.com/, "Instrument Serif must be self-hosted");
assert.match(robots, /index,follow/i, "V2 must remain indexable");
assert.doesNotMatch(head, /noindex/i, "V2 must not contain noindex");
assert.equal(count(/<h1(?:\s|>)/gi), 1, "V2 must contain exactly one H1");
for (const tag of ['og:title','og:description','og:url','og:image','og:image:alt','twitter:card','twitter:title','twitter:description','twitter:image']) {
  assert.ok(head.includes('property="'+tag+'"') || head.includes('name="'+tag+'"'), "Missing "+tag);
}
const image = head.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1] ?? "";
assert.equal(image, "https://www.motoristaops.com.br/assets/og-motoristaops-2026-12.jpg", "OG image must use the approved public asset");
const ld = head.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i)?.[1];
assert.ok(ld, "JSON-LD missing");
const graph = JSON.parse(ld);
assert.ok(graph["@graph"].some(node => node["@type"] === "Organization"), "Organization schema missing");
assert.ok(graph["@graph"].some(node => node["@type"] === "Person"), "Person schema missing");
assert.ok(graph["@graph"].some(node => node["@type"] === "Service"), "Service schema missing");
assert.ok(graph["@graph"].some(node => node["@type"] === "WebPage"), "WebPage schema missing");
assert.ok(graph["@graph"].some(node => node["@type"] === "ImageObject" && node.width === 1200 && node.height === 630), "Primary OG ImageObject missing");
for (const url of ["/servicos/transfer-aeroportos/","/servicos/transporte-corporativo/","/servicos/motorista-por-hora/","/servicos/transporte-eventos/"]) {
  assert.ok(body.includes('href="'+url+'"'), "Missing internal service link "+url);
}
assert.doesNotMatch(html, /lorem ipsum|placeholder text|your title here/i, "Placeholder copy found");
assert.doesNotMatch(html, /sourceMappingURL=/i, "Source map reference found");
for (const file of ["app.js","content.js"]) {
  const source = fs.readFileSync(new URL("../"+file, import.meta.url), "utf8");
  assert.doesNotMatch(source, /sourceMappingURL=/i, file+" source map reference found");
  assert.ok(fs.statSync(new URL("../"+file, import.meta.url)).size < 150000, file+" exceeded the public JS size budget");
}
assert.equal((html.match(/<html\b/gi)||[]).length,1);
const referenceCss = fs.readFileSync(new URL("../reference.css", import.meta.url), "utf8");
const motionCss = fs.readFileSync(new URL("../motion.css", import.meta.url), "utf8");
assert.doesNotMatch(referenceCss + motionCss, /Cormorant Garamond|Bebas Neue/i, "Only approved Instrument families may be used");
assert.match(motionCss, /font-family:\s*"Instrument Serif"/, "V2 hero must use the approved Instrument Serif exception");
assert.match(motionCss, /background:\s*rgba\(7,7,9,\.60\)/, "V2 hero needs the approved 60% Noite veil");
assert.match(motionCss, /min-height:\s*80px/, "V2 header must remain at least 80px high");
assert.ok(html.includes("logo-main-original-4k.webp"), "V2 must retain the exact official logo asset");
assert.ok(html.includes("logo-main-approved.webp"), "V2 footer must use the approved principal signature");
assert.ok(head.includes('href="/v2/assets/favicon.svg?v=20261205"'), "V2 must use the current crest favicon");
assert.ok(!body.includes('id="atendimento"') && !body.includes('href="#atendimento"'), "The removed atendimento section and anchor must not return");
assert.ok(body.includes('class="foot v2-footer"'), "The responsive V2 footer is missing");
assert.ok(body.includes('href="/privacidade/"') && body.includes('href="/termos-de-uso/"') && body.includes('href="/cancelamento/"'), "V2 footer legal links are incomplete");
assert.ok(body.includes('href="https://wa.me/5511988329725?text='), "WhatsApp contact link is missing");
assert.doesNotMatch(body, /<form\b/i, "V2 must not contain any quote form");
assert.doesNotMatch(body, /id="orcamento"|href="#orcamento"/i, "Removed quote section must not be referenced");
assert.ok(body.includes('class="v04-hero-cta"') && body.includes('data-l="217"'), "Direct hero quote CTA is missing");
assert.ok(body.includes('class="v04-nav-contact"') && body.includes('data-l="218"'), "Header contact CTA is missing");
assert.ok(body.includes('data-l="219"') && body.includes('data-l="220"'), "Floating contact availability copy is missing");
assert.ok(!body.includes('hero-orcamento') && !body.includes('class="formbox"') && !body.includes('class="v04-form"'), "Legacy quote forms remain in V2");
assert.ok(!body.includes('places-autocomplete.css') && !body.includes('places-v2.js'), "Unused Google Places form runtime remains in V2");
assert.ok(motionCss.includes('border-block: 0 !important;'), "Header horizontal borders must be removed");
assert.match(motionCss, /\.wa-float\s*\{[\s\S]*?display:\s*flex;/, "Floating WhatsApp must be visible");

assert.ok(!/Cormorant Garamond|Garamond|Bebas Neue/i.test(referenceCss + motionCss), "Legacy display fonts must not be active in V2");
assert.ok((referenceCss + motionCss).includes('font-family: "Instrument Serif", Georgia, serif'), "Instrument Serif must use Georgia as its serif fallback");
assert.ok(referenceCss.includes('url("assets/InstrumentSerif-Regular.ttf")'), "Regular Instrument Serif must be self-hosted");
assert.ok(referenceCss.includes('url("assets/InstrumentSerif-Italic.ttf")'), "Italic Instrument Serif must be self-hosted");
assert.match(motionCss, /prefers-reduced-motion:\s*reduce/, "Reduced motion support missing");
assert.match(motionCss, /:focus-visible/, "Visible keyboard focus missing");
assert.doesNotMatch(motionCss, /transition\s*:\s*all\b/i, "Broad transition:all is prohibited");
assert.match(motionCss, /box-shadow:\s*none !important/, "Decorative component shadows are prohibited");


assert.equal(count(/data-fleet-card/g), 10, "Premium fleet must have ten categories");
assert.ok(body.includes('id="vrail"') && body.includes('fleet-board'), "Premium fleet controls or amenities missing");
assert.ok(body.includes('Você escolhe a categoria, não um modelo específico.'), "Category-not-model disclosure missing");
assert.ok(motionCss.includes('#vrail.fleet-track'), "Fleet carousel stylesheet missing");
const fleetStart = body.indexOf('id="veiculos"');
const fleetEnd = body.indexOf("</section>", fleetStart);
assert.ok(fleetStart >= 0 && fleetEnd > fleetStart, "Fleet section boundaries missing");
const fleetSectionHtml = body.slice(fleetStart, fleetEnd);
const expectedFleetCategories = ["Sedã executivo","Sedã premium","Sedã blindado","SUV executivo","SUV premium","SUV blindada","Minivan executiva","Van executiva","Ônibus executivo","Helicóptero"];
const actualFleetCategories = [...fleetSectionHtml.matchAll(/data-category="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(actualFleetCategories, expectedFleetCategories, "Fleet categories and order must match the approved sequence");
assert.equal((fleetSectionHtml.match(/data-image-status="pending"/g)||[]).length, 0, "Fleet photo placeholders must be replaced with authorized images before desktop deployment");
for (const model of ["Toyota Corolla Hybrid Altis Hybrid Premium 2025/2025 — Preto.","Mercedes-Benz C180 W206 2025 — Preto.","Chery Arrizo 6 Pro Max Drive 2025 — Preto.","Chery Tiggo 8 Pro 2025.","Jeep Commander 2025 — Preto.","Volvo XC90 2025 — Preto."]) {
  assert.ok(fleetSectionHtml.includes(model), "Missing approved fleet model reference: "+model);
}
assert.doesNotMatch(fleetSectionHtml, /♙|▣|◇|⬡/, "Fleet facts must not use pictographic glyphs");
const fleetCss = motionCss.slice(motionCss.indexOf("/* Fleet V2 desktop"));
assert.ok(fleetCss.length > 0, "Dedicated fleet CSS block missing");
assert.doesNotMatch(fleetCss, /Instrument Serif/, "Instrument Serif is restricted to the approved V2 hero H1");
assert.match(fleetCss, /prefers-reduced-motion:\s*reduce/, "Fleet reduced-motion support missing");
const expectedFleetCategories = ["Sedã executivo","Sedã premium","Sedã blindado","SUV executivo","SUV premium","SUV blindada","Minivan executiva","Van executiva","Ônibus executivo","Helicóptero"];
const actualFleetCategories = [...body.matchAll(/data-category="([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(actualFleetCategories, expectedFleetCategories, "Fleet categories and order must match the approved sequence");
assert.equal(count(/data-image-status="pending"/g), 0, "Fleet photo placeholders must be replaced with authorized images before desktop deployment");
for (const model of ["Toyota Corolla Hybrid Altis Hybrid Premium 2025/2025 — Preto.","Mercedes-Benz C180 W206 2025 — Preto.","Chery Arrizo 6 Pro Max Drive 2025 — Preto.","Chery Tiggo 8 Pro 2025.","Jeep Commander 2025 — Preto.","Volvo XC90 2025 — Preto."]) {
  assert.ok(body.includes(model), "Missing approved fleet model reference: "+model);
}
assert.doesNotMatch(body, /♙|▣|◇|⬡/, "Fleet facts must not use pictographic glyphs");
const fleetCss = motionCss.slice(motionCss.indexOf("/* Fleet V2 desktop"));
assert.ok(fleetCss.length > 0, "Dedicated fleet CSS block missing");
assert.doesNotMatch(fleetCss, /Instrument Serif/, "Instrument Serif is restricted to the approved V2 hero H1");
assert.match(fleetCss, /prefers-reduced-motion:\s*reduce/, "Fleet reduced-motion support missing");
const appSource = fs.readFileSync(new URL("../app.js",import.meta.url),"utf8");
assert.doesNotMatch(appSource,/\$\$\$\(/,"Invalid carousel helper must not reach production");
assert.ok(appSource.includes('$$("[data-review]").forEach'),"Review navigation iterator missing");
console.log("MotoristaOPS V2 SEO + Hallmark design gate: PASS");
