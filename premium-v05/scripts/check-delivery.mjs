/** Delivery gate catches missing assets, broken anchors and portable-script corruption. */
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const portable = fs.readFileSync(
  path.join(root, "MotoristaOPS-Premium-V05.html"),
  "utf8",
);
const sourceScript = fs.readFileSync(path.join(root, "app.js"), "utf8");
const scripts = [
  ...portable.matchAll(
    /<script(?![^>]*type="application\/json")[^>]*>([\s\S]*?)<\/script>/g,
  ),
].map((m) => m[1]);
if (scripts.length !== 1) throw Error("Expected one portable runtime script.");
new vm.Script(scripts[0]);
if (scripts[0].trim() !== sourceScript.trim())
  throw Error("Portable JavaScript does not match source.");
if (
  portable.includes("assets/") ||
  /<(?:script|link)[^>]+(?:src|href)="https?:/i.test(portable)
)
  throw Error("Portable runtime is not self-contained.");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
if (new Set(ids).size !== ids.length) throw Error("Duplicate IDs.");
for (const m of html.matchAll(/href="#([^"]+)"/g))
  if (!ids.includes(m[1])) throw Error(`Broken anchor: ${m[1]}`);
for (const m of html.matchAll(/(?:src|href)="(assets\/[^\"]+)"/g))
  if (!fs.existsSync(path.join(root, m[1])))
    throw Error(`Missing asset: ${m[1]}`);
if ((html.match(/<h1\b/g) || []).length !== 1)
  throw Error("Expected exactly one h1.");
console.log(
  JSON.stringify(
    {
      status: "PASS",
      portableBytes: Buffer.byteLength(portable),
      portableScriptExact: true,
      selfContained: true,
      duplicateIDs: 0,
      brokenAnchors: 0,
    },
    null,
    2,
  ),
);
