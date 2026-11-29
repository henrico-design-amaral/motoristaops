import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const portable = fs.readFileSync(
  path.join(root, "MotoristaOPS-Motion-V06.html"),
  "utf8",
);
for (const m of portable.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))
  new vm.Script(m[1]);
for (const m of html.matchAll(/(?:src|href)="(assets\/[^\"]+)"/g))
  if (!fs.existsSync(path.join(root, m[1]))) throw Error("Missing " + m[1]);
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
if (ids.length !== new Set(ids).size) throw Error("Duplicate IDs");
if ((html.match(/<h1\b/g) || []).length !== 1) throw Error("Expected one h1");
if (/role="tab"/.test(html)) throw Error("Services/fleet must not use tabs");
if (portable.includes("assets/")) throw Error("Portable asset path left over");
if (/<link\b[^>]*rel="stylesheet"/.test(portable))
  throw Error("Portable stylesheet left over");
if (/<script\b[^>]*src=/.test(portable))
  throw Error("Portable external script left over");
console.log(
  "PASS: source layout, assets, IDs, script syntax, portable embedding, no service/fleet tabs.",
);
