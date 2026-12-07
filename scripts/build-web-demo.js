#!/usr/bin/env node
// Copyright © 2022-2024 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * Build script for Web Demo - bundles for Cloudflare Workers static assets
 * (wrangler.jsonc), served at https://docs.jspassgen.com/.
 *
 * Output: dist/web/
 *   - index.html (with bundled JS reference)
 *   - styles/ (copied CSS)
 *   - bundle.js (all JS bundled)
 *   - 404.html (served with status 404 for a missing path)
 *   - _headers (security headers, read by Workers and not published)
 */

import { build } from "esbuild";
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  readdirSync,
} from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const SRC = join(ROOT, "src/ui/web/demo");
const DIST = join(ROOT, "dist/web");

// Ensure dist directory exists
mkdirSync(join(DIST, "styles"), { recursive: true });

console.log("Building Web Demo for docs.jspassgen.com...\n");

// 1. Bundle JavaScript
console.log("  [1/4] Bundling JavaScript...");
await build({
  entryPoints: [join(SRC, "scripts/main.js")],
  bundle: true,
  minify: true,
  format: "esm",
  target: ["es2020"],
  outfile: join(DIST, "bundle.js"),
  sourcemap: true,
});

// 2. Copy and modify HTML
console.log("  [2/4] Processing HTML...");
let html = readFileSync(join(SRC, "index.html"), "utf-8");

// Update script reference to bundled version
html = html.replace(
  '<script type="module" src="scripts/main.js"></script>',
  '<script type="module" src="bundle.js"></script>',
);

writeFileSync(join(DIST, "index.html"), html);

// 3. Copy CSS files
console.log("  [3/4] Copying styles...");
const stylesDir = join(SRC, "styles");
for (const file of readdirSync(stylesDir)) {
  if (file.endsWith(".css")) {
    copyFileSync(join(stylesDir, file), join(DIST, "styles", file));
  }
}

// 4. Copy the host files
console.log("  [4/4] Copying the 404 page and headers...");
for (const file of ["404.html", "_headers"]) {
  copyFileSync(join(SRC, file), join(DIST, file));
}

console.log("\n✓ Build complete: dist/web/");
console.log("  To preview: npm run web:preview");
console.log("  Deployed by .github/workflows/docs.yml from main");
