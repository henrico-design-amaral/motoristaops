/** Build both deliverables from the same reviewed source. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Source assets are immutable: never silently recompress the attachment.
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "SOURCE.json"), "utf8"),
);
for (const asset of manifest.assets) {
  const bytes = fs.readFileSync(path.join(root, asset.name));
  if (crypto.createHash("sha256").update(bytes).digest("hex") !== asset.sha256)
    throw Error("Source asset changed: " + asset.name);
}
const html = fs.readFileSync(path.join(root, "template.html"), "utf8");
const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
new vm.Script(app);
fs.writeFileSync(path.join(root, "index.html"), html);
let portable = html
  .replace(
    /<link\b[^>]*href="reference\.css"[^>]*>/,
    () =>
      `<style>${fs.readFileSync(path.join(root, "reference.css"), "utf8")}</style>`,
  )
  .replace(
    /<link\b[^>]*href="motion\.css"[^>]*>/,
    () =>
      `<style>${fs.readFileSync(path.join(root, "motion.css"), "utf8")}</style>`,
  )
  .replace(
    '<script src="content.js"></script>',
    () =>
      `<script>${fs.readFileSync(path.join(root, "content.js"), "utf8")}</script>`,
  )
  .replace('<script src="app.js"></script>', () => `<script>${app}</script>`);
const mime = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".ttf": "font/ttf",
};
portable = portable.replace(
  /assets\/[\w.-]+/g,
  (file) =>
    `data:${mime[path.extname(file)]};base64,${fs.readFileSync(path.join(root, file)).toString("base64")}`,
);
const portableApp = [
  ...portable.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g),
].at(-1)[1];
if (portableApp !== app) throw Error("Portable script corruption");
new vm.Script(portableApp);
fs.writeFileSync(path.join(root, "MotoristaOPS-Motion-V06.html"), portable);
console.log(
  JSON.stringify(
    {
      status: "PASS",
      htmlBytes: Buffer.byteLength(html),
      portableBytes: Buffer.byteLength(portable),
      sourceAssetsUnmodified: true,
      fonts: ["Instrument Sans", "Instrument Serif"],
    },
    null,
    2,
  ),
);
