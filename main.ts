// Black Friday Deal Finder entry (Node 22, standard library only).
// The site is plain static files in app/ (index.html, style.css, app.js,
// deals.js) — no build step, nothing loads over the network at runtime.
// This program hands it in: it copies app/ and screenshots/ from beside
// this file to /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with buildDossier from the vendored
// make.fun library. vendor/makefun-frontend.ts must stay unchanged:
// the scorer rebuilds the dossier with its own copy and compares bytes.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Serve locally: node serve.ts  (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function countFiles(dir) {
  let n = 0;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(join(dir, e.name)) : 1;
  }
  return n;
}

mkdirSync(out, { recursive: true });
if (!existsSync(join(here, "app", "index.html"))) {
  throw new Error("app/index.html missing — nothing to hand in");
}
cpSync(join(here, "app"), join(out, "app"), { recursive: true });
if (!existsSync(join(here, "screenshots")) || readdirSync(join(here, "screenshots")).length === 0) {
  throw new Error("screenshots/ missing or empty — the entry needs 3–4 screenshots");
}
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });

const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(out, "dossier.json"), dossier);

// The dossier must be valid JSON or the grader cannot read the hand-in.
JSON.parse(readFileSync(join(out, "dossier.json"), "utf8"));
console.log(
  `hand-in ready: ${countFiles(join(out, "app"))} app files, ` +
  `${readdirSync(join(out, "screenshots")).length} screenshots, ` +
  `dossier.json ${statSync(join(out, "dossier.json")).size} bytes -> ${out}`,
);
