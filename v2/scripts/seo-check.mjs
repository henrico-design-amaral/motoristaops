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
assert.equal(canonical, "https://www.motoristaops.com.br/v2/", "V2 canonical mismatch");
assert.match(robots, /index,follow/i, "V2 must remain indexable");
assert.doesNotMatch(head, /noindex/i, "V2 must not contain noindex");
assert.equal(count(/<h1(?:\s|>)/gi), 1, "V2 must contain exactly one H1");
for (const tag of ['og:title','og:description','og:url','og:image','og:image:alt','twitter:card','twitter:title','twitter:description','twitter:image']) {
  assert.ok(head.includes('property="'+tag+'"') || head.includes('name="'+tag+'"'), "Missing "+tag);
}
const image = head.match(/<meta\s+property="og:image"\s+content="([^"]+)"/i)?.[1] ?? "";
assert.equal(image, "https://fb44fdf0-179a-4085-9bf3-4bf38bc6efa6.sandbox.floot.app/_cdn/static/6ed3b04d-0acc-4fe6-9120-96d529f17370-og-motoristaops-2026-12.jpg", "OG image must use the approved public asset");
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
console.log("MotoristaOPS V2 SEO gate: PASS");
