#!/usr/bin/env node
// Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * Suite consistency check (docs/adr/0001-ecosystem-lockstep.md, section 7).
 *
 * For every member of docs/ecosystem.json whose status is "active", at one
 * version (the first argument, or else the latest published release of the
 * core), it checks:
 *
 * - the tag `v<version>`: annotated, its signature verified by GitHub, its
 *   message starting `<name> v<version>`;
 * - the GitHub release of that tag: published and titled
 *   `<name> <version>`;
 * - the release assets: every asset the manifest requires (SHA256SUMS);
 *   every asset's SHA-256 in the release notes' Checksums block; and every
 *   asset's SHA-256 in SHA256SUMS, except the provenance bundle
 *   `<name>-<version>.intoto.jsonl`, which is signed over the files
 *   SHA256SUMS lists after SHA256SUMS is written, so only the notes can
 *   give its digest;
 * - the registry: the version published, and not yanked, on npm, PyPI,
 *   crates.io, Maven Central or NuGet. A "github-release" member publishes
 *   through the release checked above; "none" has no registry;
 * - the site: the `VERSION` file on its main branch, and the
 *   `softwareVersion` the live site declares.
 *
 * It prints one line per member that passes and one line per failure, and
 * exits 1 on any failure (2 when it cannot run). Node.js built-ins only.
 * GITHUB_TOKEN, when set, is sent to api.github.com and nowhere else.
 *
 * Usage: node scripts/check-ecosystem.mjs [version]
 */

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const API = "https://api.github.com";
const GITHUB_JSON = "application/vnd.github+json";
const GITHUB_RAW = "application/vnd.github.raw+json";
const SUMS = "SHA256SUMS";
const TIMEOUT_MS = 60000;
const USER_AGENT = "jspassgen-suite-consistency";
const MANIFEST = fileURLToPath(
  new URL("../docs/ecosystem.json", import.meta.url),
);
const VERSION_PATTERN = /^\d+\.\d+\.\d+$/;
const SUM_LINE = /^([0-9a-f]{64}) [ *](.+)$/;
const SOFTWARE_VERSION = /"softwareVersion"\s*:\s*"([^"]*)"/g;

/** Where each registry answers for one version of one package. */
const REGISTRIES = {
  npm: (id, version) =>
    `https://registry.npmjs.org/${encodeURIComponent(id)}/${version}`,
  pypi: (id, version) => `https://pypi.org/pypi/${id}/${version}/json`,
  crates: (id, version) => `https://crates.io/api/v1/crates/${id}/${version}`,
  maven: (id, version) => {
    const [group, artifact] = id.split(":");
    const path = `${group.replaceAll(".", "/")}/${artifact}/${version}`;
    return `https://repo1.maven.org/maven2/${path}/${artifact}-${version}.pom`;
  },
  nuget: (id, version) => {
    const lower = id.toLowerCase();
    return `https://api.nuget.org/v3-flatcontainer/${lower}/${version}/${lower}.nuspec`;
  },
};

/** Registries that mark a yanked version in their answer. */
const YANKED = {
  pypi: (body) => JSON.parse(body).info?.yanked === true,
  crates: (body) => JSON.parse(body).version?.yanked === true,
};

/** Registry types with nothing to fetch: the release is the publication. */
const NO_REGISTRY = new Set(["github-release", "none"]);

/**
 * The request headers for `url`: the token goes to api.github.com only.
 *
 * @param {string} url - The URL requested.
 * @param {string} accept - The Accept header.
 * @param {string} [token] - A GitHub token.
 * @returns {Object} The headers.
 */
export function headersFor(url, accept, token) {
  const headers = { Accept: accept, "User-Agent": USER_AGENT };
  if (token && url.startsWith(`${API}/`)) {
    headers.Authorization = `Bearer ${token}`;
    headers["X-GitHub-Api-Version"] = "2022-11-28";
  }
  return headers;
}

/** The message for a failed response: `missing` for a 404 if given. */
function failure(url, response, missing) {
  if (response.status === 404 && missing) {
    return missing;
  }
  const limited = response.headers.get("x-ratelimit-remaining") === "0";
  const hint = limited ? " (GitHub API rate limit: set GITHUB_TOKEN)" : "";
  return `${url} answered HTTP ${response.status}${hint}`;
}

/**
 * A GET over `fetchImpl` that throws one readable error for a failed
 * request: `missing` for a 404, the URL and status otherwise.
 *
 * @param {Function} fetchImpl - A `fetch` implementation.
 * @param {string} [token] - A GitHub token for api.github.com.
 * @returns {Function} `get(url, { accept, missing })`, resolving to a Response.
 */
export function createGet(fetchImpl, token) {
  return async function get(url, { accept = "*/*", missing } = {}) {
    let response;
    try {
      response = await fetchImpl(url, {
        headers: headersFor(url, accept, token),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
    } catch (error) {
      throw new Error(`${url}: ${error.cause?.message ?? error.message}`);
    }
    if (!response.ok) {
      throw new Error(failure(url, response, missing));
    }
    return response;
  };
}

/** GET a GitHub API path and parse the JSON answer. */
async function github(get, path, missing) {
  const response = await get(`${API}${path}`, { accept: GITHUB_JSON, missing });
  return response.json();
}

/**
 * The tag: annotated, signature verified by GitHub, `<name> v<version>`.
 *
 * @param {Object} context - `{ get, owner, member, version }`.
 * @returns {Promise<string[]>} The problems found.
 */
export async function checkTag({ get, owner, member, version }) {
  const tag = `v${version}`;
  const base = `/repos/${owner}/${member.repo}/git`;
  const ref = await github(get, `${base}/ref/tags/${tag}`, `no tag ${tag}`);
  if (ref.object.type !== "tag") {
    return [`tag ${tag} is not an annotated tag`];
  }
  const object = await github(get, `${base}/tags/${ref.object.sha}`);
  const problems = [];
  const subject = object.message.split("\n")[0].trim();
  const expected = `${member.name} v${version}`;
  if (subject !== expected) {
    problems.push(`tag ${tag} says "${subject}", expected "${expected}"`);
  }
  if (object.verification?.verified !== true) {
    const reason = object.verification?.reason ?? "no verification";
    problems.push(`tag ${tag} has no signature GitHub verifies (${reason})`);
  }
  return problems;
}

/**
 * The SHA-256 of `bytes`, in hex.
 *
 * @param {Uint8Array} bytes - The content.
 * @returns {string} The digest.
 */
export function sha256(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

/**
 * Parse `sha256sum` output into a map of file name to digest.
 *
 * @param {string} text - Lines of `<digest>  <name>` or `<digest> *<name>`.
 * @returns {Map<string, string>} File name to digest.
 */
export function parseSums(text) {
  const sums = new Map();
  for (const line of text.split("\n")) {
    const match = SUM_LINE.exec(line.trim());
    if (match) {
      sums.set(match[2], match[1]);
    }
  }
  return sums;
}

/**
 * The fenced block under `## Checksums` in release notes, parsed.
 *
 * @param {string} [body] - The release notes.
 * @returns {Map<string, string>} File name to digest.
 */
export function notesSums(body) {
  const section = (body ?? "").split(/^## Checksums[ \t]*$/m)[1] ?? "";
  const block = /```text\r?\n([\s\S]*?)```/.exec(section);
  return parseSums(block ? block[1] : "");
}

/** The problems with each of `names` whose digest `sums` does not give. */
function compareSums(source, sums, names, digests) {
  return names
    .filter((name) => sums.get(name) !== digests.get(name))
    .map((name) =>
      sums.has(name)
        ? `${source}: wrong SHA-256 for ${name}`
        : `${source}: no SHA-256 for ${name}`,
    );
}

/** The problems with each name `sums` lists that is not attached. */
function unattached(source, sums, digests) {
  return [...sums.keys()]
    .filter((name) => !digests.has(name))
    .map((name) => `${source}: lists ${name}, which is not attached`);
}

/**
 * Check a release's assets against the manifest, its release notes and
 * SHA256SUMS.
 *
 * @param {Object} member - The manifest entry.
 * @param {string} version - The version checked.
 * @param {Map<string, Uint8Array>} files - Asset name to content.
 * @param {string} body - The release notes.
 * @returns {string[]} The problems found.
 */
export function assetProblems(member, version, files, body) {
  const digests = new Map(
    [...files].map(([name, bytes]) => [name, sha256(bytes)]),
  );
  const names = [...digests.keys()];
  const notes = notesSums(body);
  const problems = [
    ...member.releaseAssets
      .filter((name) => !digests.has(name))
      .map((name) => `release has no ${name}`),
    ...compareSums("release notes", notes, names, digests),
    ...unattached("release notes", notes, digests),
  ];
  if (!files.has(SUMS)) {
    return problems;
  }
  const listed = parseSums(Buffer.from(files.get(SUMS)).toString("utf8"));
  const provenance = `${member.name}-${version}.intoto.jsonl`;
  const covered = names.filter((name) => name !== SUMS && name !== provenance);
  return problems.concat(
    compareSums(SUMS, listed, covered, digests),
    unattached(SUMS, listed, digests),
  );
}

/** Download every asset of a release. */
async function downloadAssets(get, assets) {
  const entries = await Promise.all(
    assets.map(async (asset) => {
      const response = await get(asset.browser_download_url);
      return [asset.name, new Uint8Array(await response.arrayBuffer())];
    }),
  );
  return new Map(entries);
}

/**
 * The release: published, titled `<name> <version>`, its assets matching
 * their checksums.
 *
 * @param {Object} context - `{ get, owner, member, version }`.
 * @returns {Promise<string[]>} The problems found.
 */
export async function checkRelease({ get, owner, member, version }) {
  const path = `/repos/${owner}/${member.repo}/releases/tags/v${version}`;
  const release = await github(get, path, `no published release v${version}`);
  const title = `${member.name} ${version}`;
  const problems =
    release.name === title
      ? []
      : [`release is titled "${release.name}", expected "${title}"`];
  const files = await downloadAssets(get, release.assets);
  return problems.concat(assetProblems(member, version, files, release.body));
}

/** One package on one registry: published, and not yanked. */
async function checkPackage(get, type, id, version) {
  const response = await get(REGISTRIES[type](id, version), {
    missing: `${type} has no ${id} ${version}`,
  });
  const yanked = YANKED[type];
  if (yanked && yanked(await response.text())) {
    return [`${type} has ${id} ${version} yanked`];
  }
  return [];
}

/**
 * The registry publication of every package the member names.
 *
 * @param {Object} context - `{ get, member, version }`.
 * @returns {Promise<string[]>} The problems found.
 */
export async function checkRegistry({ get, member, version }) {
  const { type, ids } = member.registry;
  if (NO_REGISTRY.has(type)) {
    return [];
  }
  if (!REGISTRIES[type]) {
    return [`unknown registry type "${type}"`];
  }
  const results = await Promise.all(
    ids.map((id) => checkPackage(get, type, id, version)),
  );
  return results.flat();
}

/**
 * The site: the version file on main, and the live `softwareVersion`.
 *
 * @param {Object} context - `{ get, owner, site, member, version }`.
 * @returns {Promise<string[]>} The problems found.
 */
export async function checkSite({ get, owner, site, member, version }) {
  if (member.kind !== "site") {
    return [];
  }
  const { repo, versionFile } = member;
  const response = await get(
    `${API}/repos/${owner}/${repo}/contents/${versionFile}?ref=main`,
    { accept: GITHUB_RAW, missing: `no ${versionFile} on main` },
  );
  const fileVersion = (await response.text()).trim();
  const page = await (await get(site, { accept: "text/html" })).text();
  const declared = [...page.matchAll(SOFTWARE_VERSION)].map((m) => m[1]);
  const problems = [];
  if (fileVersion !== version) {
    problems.push(`${versionFile} on main is ${fileVersion}`);
  }
  if (declared.length === 0) {
    problems.push(`${site} declares no softwareVersion`);
  }
  for (const found of declared.filter((value) => value !== version)) {
    problems.push(`${site} declares softwareVersion ${found}`);
  }
  return problems;
}

const CHECKS = [checkTag, checkRelease, checkRegistry, checkSite];

/** Run one check; an error it throws becomes its one problem. */
async function attempt(check, context) {
  try {
    return await check(context);
  } catch (error) {
    return [error.message];
  }
}

/**
 * Every check for one member.
 *
 * @param {Object} member - The manifest entry.
 * @param {Object} context - `{ get, owner, site, version }`.
 * @returns {Promise<string[]>} The problems found.
 */
export async function checkMember(member, context) {
  const results = await Promise.all(
    CHECKS.map((check) => attempt(check, { ...context, member })),
  );
  return results.flat();
}

/**
 * Check every active member; others are skipped.
 *
 * @param {Object} manifest - docs/ecosystem.json.
 * @param {string} version - The version every member must have released.
 * @param {Function} get - From `createGet`.
 * @returns {Promise<Array<{member: Object, problems: ?string[]}>>} One
 *   result per member; `problems` is null for a member not checked.
 */
export async function checkSuite(manifest, version, get) {
  const context = { get, owner: manifest.owner, site: manifest.site, version };
  return Promise.all(
    manifest.members.map(async (member) => ({
      member,
      problems:
        member.status === "active" ? await checkMember(member, context) : null,
    })),
  );
}

/** What a passing member has published, for its line. */
function publication({ kind, registry }) {
  if (kind === "site") {
    return "VERSION and softwareVersion";
  }
  if (NO_REGISTRY.has(registry.type)) {
    return "GitHub release";
  }
  return `${registry.type} ${registry.ids.join(", ")}`;
}

/**
 * The report: one line per passing or skipped member, one per failure.
 *
 * @param {Array<Object>} results - From `checkSuite`.
 * @param {string} version - The version checked.
 * @returns {string[]} The lines, in manifest order.
 */
export function reportLines(results, version) {
  return results.flatMap(({ member, problems }) => {
    if (problems === null) {
      return [`skip ${member.name}: status is ${member.status}`];
    }
    if (problems.length === 0) {
      const checked = `signed tag, release, checksums, ${publication(member)}`;
      return [`ok   ${member.name} ${version}: ${checked}`];
    }
    return problems.map((p) => `FAIL ${member.name} ${version}: ${p}`);
  });
}

/**
 * `v0.0.26` or `0.0.26` as `0.0.26`.
 *
 * @param {string} text - A version or tag.
 * @returns {string} The version.
 * @throws {Error} When `text` is not a version.
 */
export function parseVersion(text) {
  const version = String(text).replace(/^v/, "");
  if (!VERSION_PATTERN.test(version)) {
    throw new Error(`"${text}" is not a version such as 0.0.26`);
  }
  return version;
}

/**
 * The version to check: the argument, or the latest published core
 * release.
 *
 * @param {string} [argument] - The version given on the command line.
 * @param {Object} manifest - docs/ecosystem.json.
 * @param {Function} get - From `createGet`.
 * @returns {Promise<string>} The version.
 */
export async function resolveVersion(argument, manifest, get) {
  if (argument) {
    return parseVersion(argument);
  }
  const core = manifest.members.find((member) => member.kind === "core");
  const path = `/repos/${manifest.owner}/${core.repo}/releases/latest`;
  const latest = await github(get, path, `${core.repo} has no release`);
  return parseVersion(latest.tag_name);
}

/**
 * Run the check and print the report.
 *
 * @param {Object} [options] - Overrides for tests.
 * @returns {Promise<number>} The exit code: 0, 1 on drift, 2 on error.
 */
export async function main({
  argv = process.argv.slice(2),
  env = process.env,
  fetchImpl = globalThis.fetch,
  print = console.log,
  manifestPath = MANIFEST,
} = {}) {
  try {
    const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
    const get = createGet(fetchImpl, env.GITHUB_TOKEN);
    const version = await resolveVersion(argv[0], manifest, get);
    const results = await checkSuite(manifest, version, get);
    reportLines(results, version).forEach((line) => print(line));
    return results.some((result) => result.problems?.length) ? 1 : 0;
  } catch (error) {
    print(`check-ecosystem: ${error.message}`);
    return 2;
  }
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = await main();
}
