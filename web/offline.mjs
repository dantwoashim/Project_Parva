import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const files = [
  "/index.html",
  "/valley.svg",
  "/mark.svg",
  "/parva-192.png",
  "/parva-512.png",
  "/manifest.webmanifest",
  ...readdirSync("dist/assets")
    .filter((x) => /\.(woff2|js|css)$/.test(x))
    .map((x) => "/assets/" + x),
];
const worker = readFileSync("offline-worker.js", "utf8");
const hash = createHash("sha256").update(worker);
for (const f of files) hash.update(readFileSync("dist" + f));
writeFileSync(
  "dist/sw.js",
  'const CACHE="parva-' +
    hash.digest("hex").slice(0, 16) +
    '", FILES=' +
    JSON.stringify(files) +
    ";\n" +
    worker,
);
