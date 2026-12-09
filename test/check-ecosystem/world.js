// Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * A stubbed suite for the tests of scripts/check-ecosystem.mjs: one member
 * per registry type and one planned member, every active member released
 * at `VERSION`, served by a fetch that never reaches the network. Tests
 * change one route to make one kind of drift.
 */

import { createHash } from "node:crypto";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  API,
  checkSuite,
  createGet,
  main,
  reportLines,
} from "../../scripts/check-ecosystem.mjs";

export const OWNER = "acme";
export const VERSION = "0.0.25";
export const SITE = "https://site.test";
export const NPM = "https://registry.npmjs.org/%40acme%2Fcore/0.0.25";
export const PYPI = "https://pypi.org/pypi/py/0.0.25/json";
export const CRATES = "https://crates.io/api/v1/crates/rs/0.0.25";
export const MAVEN =
  "https://repo1.maven.org/maven2/com/acme/java/0.0.25/java-0.0.25.pom";
export const NUGET =
  "https://api.nuget.org/v3-flatcontainer/net/0.0.25/net.nuspec";
export const SITE_VERSION = `${API}/repos/acme/site.github.io/contents/VERSION?ref=main`;
export const LATEST = `${API}/repos/acme/core/releases/latest`;

const hex = (text) => createHash("sha256").update(text).digest("hex");

/** `sha256sum` lines for `[name, content]` entries. */
export const sumLines = (entries) =>
  entries.map(([name, content]) => `${hex(content)}  ${name}\n`).join("");
export const git = (repo) => `${API}/repos/${OWNER}/${repo}/git`;
export const releaseUrl = (repo) =>
  `${API}/repos/${OWNER}/${repo}/releases/tags/v${VERSION}`;
export const assetUrl = (repo, name) =>
  `https://github.com/${OWNER}/${repo}/releases/download/v${VERSION}/${name}`;

const member = (name, kind, type, ids, extra = {}) => ({
  name,
  kind,
  repo: name,
  registry: { type, ids },
  versionFile: "VERSION",
  releaseAssets: ["SHA256SUMS"],
  status: "active",
  ...extra,
});

const suite = () => ({
  owner: OWNER,
  site: SITE,
  members: [
    member("core", "core", "npm", ["@acme/core"]),
    member("py", "sdk", "pypi", ["py"]),
    member("rs", "sdk", "crates", ["rs"]),
    member("java", "sdk", "maven", ["com.acme:java"]),
    member("net", "sdk", "nuget", ["Net"]),
    member("cpp", "sdk", "github-release", ["cpp"]),
    member("site.test", "site", "none", [], { repo: "site.github.io" }),
    member("later", "tool", "npm", ["@acme/later"], { status: "planned" }),
  ],
});

/**
 * Serve a release for `m`: `files` (a tarball and the provenance bundle by
 * default), SHA256SUMS (`sums`, or the lines for every file but the bundle;
 * null for none) and notes whose Checksums block covers every asset
 * (`notes` replaces the block's lines).
 */
export function publishRelease(world, m, { sums, notes, title, files } = {}) {
  const attached = {
    ...(files ?? {
      [`${m.name}-${VERSION}.tgz`]: `tarball of ${m.name}`,
      [`${m.name}-${VERSION}.intoto.jsonl`]: `bundle of ${m.name}`,
    }),
  };
  const built = Object.entries(attached).filter(
    ([name]) => !name.endsWith(".intoto.jsonl"),
  );
  const listed = sums === undefined ? sumLines(built) : sums;
  if (listed !== null) {
    attached.SHA256SUMS = listed;
  }
  const block = notes ?? sumLines(Object.entries(attached));
  world.routes.set(releaseUrl(m.repo), {
    name: title ?? `${m.name} ${VERSION}`,
    body: `## Highlights ⭐️\n\n## Checksums\n\nSHA-256 of every asset attached to this release:\n\n\`\`\`text\n${block}\`\`\`\n`,
    assets: Object.keys(attached).map((name) => ({
      name,
      browser_download_url: assetUrl(m.repo, name),
    })),
  });
  for (const [name, content] of Object.entries(attached)) {
    world.routes.set(assetUrl(m.repo, name), content);
  }
}

/** Serve a signed annotated tag for `m`. */
export function publishTag(world, m, { message, verification } = {}) {
  world.routes.set(`${git(m.repo)}/ref/tags/v${VERSION}`, {
    object: { type: "tag", sha: `sha-${m.repo}` },
  });
  world.routes.set(`${git(m.repo)}/tags/sha-${m.repo}`, {
    message: message ?? `${m.name} v${VERSION}\n\nRelease notes.\n`,
    verification: verification ?? { verified: true, reason: "valid" },
  });
}

/** A suite in which every active member has released `VERSION`. */
export function world() {
  const result = { manifest: suite(), routes: new Map(), calls: [] };
  for (const m of result.manifest.members.slice(0, 7)) {
    publishTag(result, m);
    publishRelease(result, m);
  }
  result.routes.set(NPM, { name: "@acme/core" });
  result.routes.set(PYPI, { info: { yanked: false } });
  result.routes.set(CRATES, { version: { yanked: false } });
  result.routes.set(MAVEN, "<project/>");
  result.routes.set(NUGET, "<package/>");
  result.routes.set(SITE_VERSION, `${VERSION}\n`);
  result.routes.set(
    SITE,
    `<script type="application/ld+json">{"softwareVersion": "${VERSION}"}</script>`,
  );
  result.routes.set(LATEST, { tag_name: `v${VERSION}` });
  return result;
}

export const byName = (w, name) =>
  w.manifest.members.find((m) => m.name === name);

/**
 * A fetch that answers from `w.routes` and records every request. A route
 * is a JSON value, a string, or a function returning a Response (or
 * throwing); an unknown URL answers 404.
 */
export function fakeFetch(w) {
  return async (url, init) => {
    w.calls.push({ url, headers: init.headers });
    const route = w.routes.get(url);
    if (route === undefined) {
      return new Response("Not Found", { status: 404 });
    }
    if (typeof route === "function") {
      return route();
    }
    const body = typeof route === "string" ? route : JSON.stringify(route);
    return new Response(body, { status: 200 });
  };
}

/** The FAIL lines the check reports for `w` at `VERSION`. */
export async function failures(w) {
  const results = await checkSuite(
    w.manifest,
    VERSION,
    createGet(fakeFetch(w)),
  );
  return reportLines(results, VERSION).filter((line) =>
    line.startsWith("FAIL"),
  );
}

/** Run `main` on `w`, its manifest written to a temporary file. */
export async function run(w, argv = [], env = {}) {
  const dir = mkdtempSync(join(tmpdir(), "check-ecosystem-"));
  const manifestPath = join(dir, "ecosystem.json");
  writeFileSync(manifestPath, JSON.stringify(w.manifest));
  const lines = [];
  try {
    const code = await main({
      argv,
      env,
      fetchImpl: fakeFetch(w),
      print: (line) => lines.push(line),
      manifestPath,
    });
    return { code, lines };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
