// Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * The suite consistency check (scripts/check-ecosystem.mjs) against a
 * stubbed fetch: a consistent suite, the version it checks, network
 * failures and checksum parsing. Each kind of release drift is in
 * check-ecosystem-drift.test.js. No test reaches the network.
 */

import { expect } from "chai";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  API,
  checkRegistry,
  headersFor,
  notesSums,
  parseSums,
  parseVersion,
} from "../scripts/check-ecosystem.mjs";
import {
  LATEST,
  NPM,
  NUGET,
  VERSION,
  failures,
  git,
  run,
  world,
} from "./check-ecosystem/world.js";

const SCRIPT = fileURLToPath(
  new URL("../scripts/check-ecosystem.mjs", import.meta.url),
);
const MANIFEST = fileURLToPath(
  new URL("../docs/ecosystem.json", import.meta.url),
);

describe("check-ecosystem: a consistent suite", () => {
  it("prints one line per member and exits 0", async () => {
    const { code, lines } = await run(world(), [VERSION]);
    const ok = (rest) => `ok   ${rest}: signed tag, release, checksums`;
    expect(lines).to.deep.equal([
      `${ok("core 0.0.25")}, npm @acme/core`,
      `${ok("py 0.0.25")}, pypi py`,
      `${ok("rs 0.0.25")}, crates rs`,
      `${ok("java 0.0.25")}, maven com.acme:java`,
      `${ok("net 0.0.25")}, nuget Net`,
      `${ok("cpp 0.0.25")}, GitHub release`,
      `${ok("site.test 0.0.25")}, VERSION and softwareVersion`,
      "skip later: status is planned",
    ]);
    expect(code).to.equal(0);
  });

  it("requests nothing for a member that is not active", async () => {
    const w = world();
    await run(w, [VERSION]);
    const urls = w.calls.map((call) => call.url);
    expect(urls.filter((url) => url.includes("later"))).to.deep.equal([]);
  });

  it("sends GITHUB_TOKEN to api.github.com and nowhere else", async () => {
    const w = world();
    await run(w, [VERSION], { GITHUB_TOKEN: "t0ken" });
    for (const { url, headers } of w.calls) {
      const expected = url.startsWith(`${API}/`) ? "Bearer t0ken" : undefined;
      expect(headers.Authorization, url).to.equal(expected);
      expect(headers["User-Agent"], url).to.be.a("string");
    }
  });

  it("sends no Authorization header without a token", () => {
    const headers = headersFor(`${API}/x`, "*/*");
    expect(headers).to.not.have.property("Authorization");
  });

  it("knows every registry type in docs/ecosystem.json", async () => {
    const manifest = JSON.parse(readFileSync(MANIFEST, "utf8"));
    const get = async () => new Response("{}", { status: 200 });
    for (const m of manifest.members) {
      const problems = await checkRegistry({ get, member: m, version: "1" });
      expect(problems, m.name).to.deep.equal([]);
      expect(m.releaseAssets, m.name).to.include("SHA256SUMS");
    }
  });
});

describe("check-ecosystem: the version", () => {
  it("checks the latest core release when no version is given", async () => {
    const w = world();
    const { code } = await run(w);
    expect(code).to.equal(0);
    expect(w.calls.map((call) => call.url)).to.include(LATEST);
  });

  it("accepts a version with or without the leading v", () => {
    expect(parseVersion("v0.0.26")).to.equal("0.0.26");
    expect(parseVersion("0.0.26")).to.equal("0.0.26");
  });

  it("fails every member that has not released the version", async () => {
    const { code, lines } = await run(world(), ["v0.0.26"]);
    expect(code).to.equal(1);
    expect(lines).to.include("FAIL core 0.0.26: no tag v0.0.26");
    expect(lines).to.include("FAIL py 0.0.26: pypi has no py 0.0.26");
  });

  it("exits 2 on an argument that is not a version", async () => {
    const { code, lines } = await run(world(), ["next"]);
    expect(code).to.equal(2);
    expect(lines).to.deep.equal([
      'check-ecosystem: "next" is not a version such as 0.0.26',
    ]);
  });

  it("exits 2 when the core has no published release", async () => {
    const w = world();
    w.routes.delete(LATEST);
    const { code, lines } = await run(w);
    expect(code).to.equal(2);
    expect(lines).to.deep.equal(["check-ecosystem: core has no release"]);
  });

  it("exits 2 from the command line before any request", () => {
    const result = spawnSync(process.execPath, [SCRIPT, "next"], {
      encoding: "utf8",
    });
    expect(result.status).to.equal(2);
    expect(result.stdout).to.equal(
      'check-ecosystem: "next" is not a version such as 0.0.26\n',
    );
  });
});

describe("check-ecosystem: the network", () => {
  it("names the URL and the cause when a request fails", async () => {
    const w = world();
    w.routes.set(NPM, () => {
      throw new TypeError("fetch failed", {
        cause: new Error("getaddrinfo ENOTFOUND registry.npmjs.org"),
      });
    });
    expect(await failures(w)).to.deep.equal([
      `FAIL core 0.0.25: ${NPM}: getaddrinfo ENOTFOUND registry.npmjs.org`,
    ]);
  });

  it("names the error when a request fails without a cause", async () => {
    const w = world();
    w.routes.set(NUGET, () => {
      throw new Error("The operation was aborted due to timeout");
    });
    expect(await failures(w)).to.deep.equal([
      `FAIL net 0.0.25: ${NUGET}: The operation was aborted due to timeout`,
    ]);
  });

  it("says when the GitHub API rate limit is reached", async () => {
    const w = world();
    const url = `${git("core")}/ref/tags/v${VERSION}`;
    const headers = { "x-ratelimit-remaining": "0" };
    w.routes.set(url, () => new Response("", { status: 403, headers }));
    expect(await failures(w)).to.deep.equal([
      `FAIL core 0.0.25: ${url} answered HTTP 403 (GitHub API rate limit: set GITHUB_TOKEN)`,
    ]);
  });
});

describe("check-ecosystem: checksum parsing", () => {
  const a = "a".repeat(64);
  const b = "b".repeat(64);

  it("reads text and binary mode sha256sum lines and skips the rest", () => {
    const sums = parseSums(`${a}  one.tgz\r\n${b} *two.bin\nnot a line\n`);
    expect([...sums]).to.deep.equal([
      ["one.tgz", a],
      ["two.bin", b],
    ]);
  });

  it("reads only the block under ## Checksums", () => {
    const fence = "```";
    const body = `${fence}text\n${a}  early.tgz\n${fence}\n## Checksums\n\n${fence}text\n${b}  late.tgz\n${fence}\n`;
    expect([...notesSums(body)]).to.deep.equal([["late.tgz", b]]);
    expect(notesSums(null).size).to.equal(0);
  });
});
