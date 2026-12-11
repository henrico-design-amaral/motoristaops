/** Extract supplied media and copy without executing the attached page. */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const input = process.argv[2];
if (!input) throw new Error("Pass the V04 source HTML path.");
const source = fs.readFileSync(input, "utf8");
fs.mkdirSync(path.join(root, "assets"), { recursive: true });
const assets = [];
const seen = new Map();
const html = source.replace(
  /data:([^;]+);base64,([A-Za-z0-9+/=]+)/g,
  (uri, mime, base64) => {
    if (seen.has(uri)) return seen.get(uri);
    const ext =
      {
        "font/woff2": "woff2",
        "application/font-woff2": "woff2",
        "image/png": "png",
        "image/webp": "webp",
        "image/jpeg": "jpg",
        "image/avif": "avif",
      }[mime] || "bin";
    const name = `assets/source-${String(assets.length).padStart(2, "0")}.${ext}`;
    const bytes = Buffer.from(base64, "base64");
    fs.writeFileSync(path.join(root, name), bytes);
    seen.set(uri, name);
    assets.push({
      name,
      mime,
      bytes: bytes.length,
      sha256: crypto.createHash("sha256").update(bytes).digest("hex"),
    });
    return name;
  },
);
const script = [...source.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)][0][1];
const copy = JSON.parse(
  script.slice(
    script.indexOf("const copy=") + 11,
    script.indexOf(", selectCopy="),
  ),
);
const selectCopy = JSON.parse(
  script.slice(script.indexOf("selectCopy=") + 11, script.indexOf(", waURL=")),
);
const sections = [
  ...html.matchAll(/<section\b[^>]*id="([^"]+)"[^>]*>[\s\S]*?<\/section>/g),
];
// Some source sections place id after class; the general pattern handles both.
const sectionMap = Object.fromEntries(
  [...html.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/g)].map((m) => [
    m[1].match(/id="([^"]+)"/)?.[1],
    m[0],
  ]),
);
const cards = (id) =>
  [
    ...sectionMap[id].matchAll(
      /<a\b[^>]*class="[^"]*card[^\"]*"[^>]*>[\s\S]*?<\/a>/g,
    ),
  ].map((m) => m[0]);
const image = (text) => text.match(/<img[^>]*src="([^"]+)"/)?.[1];
const label = (text) => [...text.matchAll(/data-l="(\d+)"/g)].map((m) => +m[1]);
const services = cards("servicos").map((card) => ({
  image: image(card),
  keys: label(card),
  service: +(card.match(/data-svc="(\d+)"/)?.[1] || 0),
}));
const vehicles = cards("veiculos").map((card) => ({
  image: image(card),
  keys: label(card),
  vehicle: +(card.match(/data-veh="(\d+)"/)?.[1] || 0),
}));
const reviews = [
  ...sectionMap.avaliacoes.matchAll(/<figure\b[\s\S]*?<\/figure>/g),
]
  .map((m) => m[0])
  .filter((x) => x.includes("<blockquote"));
const faq = [
  ...sectionMap.duvidas.matchAll(/<details>[\s\S]*?<\/details>/g),
].map((m) => m[0]);
const data = {
  copy,
  selectCopy,
  services,
  vehicles,
  reviews,
  faq,
  hero: image(sectionMap.inicio),
  portrait: image(sectionMap.atendimento),
  logo: image(html.slice(html.indexOf("<body"), html.indexOf("<main"))),
  assets,
};
fs.writeFileSync(
  path.join(root, "source-data.json"),
  JSON.stringify(data, null, 2),
);
fs.writeFileSync(
  path.join(root, "ASSETS.json"),
  JSON.stringify(
    {
      source: input,
      sha256: crypto.createHash("sha256").update(source).digest("hex"),
      assets,
    },
    null,
    2,
  ),
);
console.log(
  JSON.stringify(
    {
      services,
      vehicles,
      hero: data.hero,
      portrait: data.portrait,
      logo: data.logo,
      assets,
    },
    null,
    2,
  ),
);
