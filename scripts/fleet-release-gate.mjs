import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";

const root = process.cwd();
const manifestPath = path.join(root, "source/landing/FLEET_PHOTO_MANIFEST.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
const desktopHtml = fs.readFileSync(path.join(root, "v2/index.html"), "utf8");
const mobileHtml = fs.readFileSync(path.join(root, "source/landing/public/mobile/index.html"), "utf8");
const expectedCategories = ["Sedã executivo","Sedã premium","Sedã blindado","SUV executivo","SUV premium","SUV blindada"];

assert.equal(manifest.schema, "motoristaops.fleet-photo-manifest.v1");
assert.equal(manifest.status, "APPROVED", "Fleet photo manifest must be approved before deployment");
assert.equal(manifest.entries.length, 6, "Exactly six model-specific photo records are required");
assert.deepEqual(manifest.entries.map(entry => entry.category), expectedCategories, "Photo manifest category order");

const pendingDesktop = (desktopHtml.match(/data-image-status="pending"/g) || []).length;
const pendingMobile = (mobileHtml.match(/data-image-status="pending"/g) || []).length;
assert.equal(pendingDesktop, 0, "Desktop still contains pending fleet photography");
assert.equal(pendingMobile, 0, "Mobile still contains pending fleet photography");

for (const entry of manifest.entries) {
  assert.equal(entry.status, "APPROVED", entry.category + " photo approval status");
  assert.ok(entry.source_url && /^https?:\/\//i.test(entry.source_url), entry.category + " source URL");
  assert.ok(entry.rights_holder, entry.category + " rights holder");
  assert.ok(entry.commercial_permission, entry.category + " commercial-use permission");
  assert.ok(entry.permission_evidence, entry.category + " permission evidence");
  assert.ok(Number.isInteger(entry.width_px) && entry.width_px >= manifest.minimum_dimensions_px.width, entry.category + " source width");
  assert.ok(Number.isInteger(entry.height_px) && entry.height_px >= manifest.minimum_dimensions_px.height, entry.category + " source height");
  assert.match(entry.sha256 || "", /^[a-f0-9]{64}$/i, entry.category + " SHA-256");
  const desktopPath = path.join(root, "v2/assets/fleet", entry.file);
  const mobilePath = path.join(root, "source/landing/public/assets/fleet", entry.file);
  for (const filePath of [desktopPath, mobilePath]) {
    assert.ok(fs.existsSync(filePath), entry.category + " photo file missing: " + filePath);
    const bytes = fs.readFileSync(filePath);
    assert.ok(bytes.length >= 50000, entry.category + " photo is unexpectedly small");
    assert.equal(bytes.subarray(0,4).toString("ascii"), "RIFF", entry.category + " WebP RIFF header");
    assert.equal(bytes.subarray(8,12).toString("ascii"), "WEBP", entry.category + " WebP signature");
    const hash = crypto.createHash("sha256").update(bytes).digest("hex");
    assert.equal(hash, entry.sha256.toLowerCase(), entry.category + " image hash");
  }
  assert.ok(desktopHtml.includes('/v2/assets/fleet/' + entry.file), entry.category + " desktop image reference");
  assert.ok(mobileHtml.includes('/assets/fleet/' + entry.file), entry.category + " mobile image reference");
}

console.log("MotoristaOPS fleet photography release gate: PASS — six authorized, hashed model images are present in desktop and mobile.");
