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
for (const [lang, href] of [
  ["pt-BR", "https://www.motoristaops.com.br/"],
  ["en", "https://www.motoristaops.com.br/en/"],
  ["es", "https://www.motoristaops.com.br/es/"],
  ["x-default", "https://www.motoristaops.com.br/"],
]) {
  assert.ok(
    head.includes(`rel="alternate" hreflang="${lang}" href="${href}"`),
    `V2 missing reciprocal hreflang=${lang}`
  );
}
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
const serviceSection=body.match(/<section class="light" id="servicos">[\s\S]*?<\/section>/)?.[0]||"";
const serviceLinks=[...serviceSection.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>/g)];
assert.equal(serviceLinks.length,8,"Eight desktop service cards are required");
assert.equal(new Set(serviceLinks.map(m=>m[1])).size,8,"Every service has a distinct direct request");
for(const [tag,href] of serviceLinks){
 const url=new URL(href);assert.equal(url.origin,"https://wa.me");assert.equal(url.pathname,"/5511988329725");assert.ok(url.searchParams.get("text"));
 assert.match(tag,/target="_blank"/);assert.match(tag,/rel="noopener noreferrer"/);
}
assert.doesNotMatch(serviceSection,/href="\/servicos\//);
assert.equal((serviceSection.match(/>Falar pelo WhatsApp<\/span>/g)||[]).length,8);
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
// Operator RC-20261211-004/005 refinements: rounded always-visible floating WA pill (`data-l="219"` + `data-l="220"`), removed back-to-top and Services submenu.
assert.ok(body.includes('data-l="219"') && body.includes('data-l="220"'), "Floating contact 24h & attendants copy is missing");
assert.ok(!body.includes('id="back-to-top"'), "Removed back-to-top button must not be present");
assert.ok(!body.includes('id="nav-services-menu"'), "Removed Services submenu must not be present");
assert.doesNotMatch(html, /Mario Latorre|69\.099\.839|henrico\.works|class="foot-business"/i, "Discreet Apple footer must not expose cadastral address, CNPJ, or external credit");
assert.ok(head.includes('href="/v2/assets/apple-experience.css?v=20261211-v3"'), "Apple experience stylesheet is missing");
assert.ok(body.includes('src="/assets/site-preferences.js?v=20261123"'), "Standard web cookie consent script is missing");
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
const fleetSection=body.match(/<section\b[^>]*\bid="veiculos"[^>]*>[\s\S]*?<\/section>/)?.[0]||"";
assert.equal((fleetSection.match(/data-fleet-image-label/g)||[]).length,10,"Digital illustration labels required");
assert.doesNotMatch(fleetSection,/class="fleet-(?:disclaimer|photo-credit|model-reference)"/,"Removed model labels and text blocks must stay absent");
assert.doesNotMatch(fleetSection,/[♢☆▱♧ϟ⌁❉⌑]/,"Fleet section must use Lucide SVG icons instead of Unicode pictographs");
assert.equal((fleetSection.match(/data-fleet-metric=/g)||[]).length,20,"Each category exposes passenger and luggage facts");
assert.ok(motionCss.includes('#vrail.fleet-track'), "Fleet carousel stylesheet missing");
const appSource = fs.readFileSync(new URL("../app.js",import.meta.url),"utf8");
assert.doesNotMatch(appSource,/\$\$\$\(/,"Invalid carousel helper must not reach production");
assert.ok(appSource.includes('initUnifiedCarousel'), "Unified carousel controller missing");
console.log("MotoristaOPS V2 SEO + Hallmark design gate: PASS");
