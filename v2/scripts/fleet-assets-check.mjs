import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "../..");
const read = (relative) => readFileSync(resolve(root, relative));
const manifest = JSON.parse(read("source/landing/FLEET_GENERATED_ASSETS_MANIFEST.json").toString("utf8"));
const desktop = read("v2/index.html").toString("utf8");
const mobile = read("source/landing/public/mobile/index.html").toString("utf8");
const section = (html, marker) => {
 const from = html.indexOf(marker);
 assert.ok(from >= 0, "Missing fleet section "+marker);
 const to = html.indexOf("</section>", from);
 assert.ok(to > from, "Missing fleet section closing tag");
 return html.slice(from,to+10);
};
const d = section(desktop, '<section class="dark fleet-premium"');
const m = section(mobile, '<section class="compact-section compact-fleet"');
assert.equal(manifest.files.length,10, "Exactly 10 fleet assets must be present");
assert.equal((d.match(/data-fleet-card/g)||[]).length,10);
assert.equal((m.match(/data-fleet-card/g)||[]).length,10);
assert.ok(!d.includes('data-image-status="pending"') && !m.includes('data-image-status="pending"'),"Unfilled fleet placeholders");
for(const fleet of [d,m]){
 assert.equal((fleet.match(/data-fleet-image-label/g)||[]).length,10);
 assert.equal((fleet.match(/data-fleet-metric="passengers"/g)||[]).length,10);
 assert.equal((fleet.match(/data-fleet-metric="luggage"/g)||[]).length,10);
 assert.doesNotMatch(fleet,/class="fleet-(?:disclaimer|photo-credit|mobile-credit|model-reference|mobile-examples)"/);
 assert.doesNotMatch(fleet.replace(/src="[^"]+"/g,""),/Toyota Corolla|Mercedes-Benz|Chery Arrizo|Chery Tiggo|Jeep Commander|Volvo XC90|Omoda 5/);
}
assert.equal(read("v2/assets/motorista-icons.js").toString("utf8"),read("source/landing/public/assets/motorista-icons.js").toString("utf8"),"Both surfaces must use byte-identical canonical icon renderer");

let cumulative = 0;
for (const [index,asset] of manifest.files.entries()) {
 assert.equal(asset.position,index+1,"Fleet category order must be canonical");
 assert.equal(asset.media_type,"image/webp");
 assert.equal(asset.generated,true);
 assert.equal(asset.documentary,false);
 const paths = [asset.desktop_path,asset.mobile_path];
 const digests=[];
 for (const path of paths) {
  const bytes=read(path);
  cumulative+=bytes.length;
  assert.equal(bytes.length,asset.bytes,"Unexpected size: "+path);
  assert.equal(bytes.toString("ascii",0,4),"RIFF",path+" must be RIFF");
  assert.equal(bytes.toString("ascii",8,12),"WEBP",path+" must be WebP");
  const digest=createHash("sha256").update(bytes).digest("hex");
  assert.equal(digest,asset.sha256,"Asset integrity mismatch: "+path);
  digests.push(digest);
 }
 assert.equal(digests[0],digests[1],"Desktop and mobile assets differ: "+asset.filename);
 assert.ok(d.includes('/v2/assets/fleet/'+asset.filename),"Desktop image reference missing: "+asset.filename);
 assert.ok(m.includes('/assets/fleet/'+asset.filename),"Mobile image reference missing: "+asset.filename);
}
assert.ok(d.includes('data-fleet-revision="fleet-final-generated-2026-12-09"'));
assert.ok(m.includes('data-fleet-dot="9"'));
assert.ok(desktop.includes("fleet-live") && mobile.includes("hallmark-mobile.css?v=20261211-mobile-layout-r3"),"Fleet stylesheet cache keys missing");
console.log("Fleet asset gate PASS: 10 WebP illustrations, identical desktop/mobile bytes, "+Math.round(cumulative/1024)+" KiB across both copies.");
