// Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
// SPDX-License-Identifier: Apache-2.0 OR MIT

/**
 * The suite consistency check (scripts/check-ecosystem.mjs), one kind of
 * drift at a time: each change to a consistent, stubbed suite must fail
 * with its own line, and nothing else may fail with it.
 */

import { expect } from "chai";
import {
  CRATES,
  MAVEN,
  NPM,
  NUGET,
  PYPI,
  SITE,
  SITE_VERSION,
  VERSION,
  assetUrl,
  byName,
  failures,
  git,
  publishRelease,
  publishTag,
  releaseUrl,
  sumLines,
  world,
} from "./check-ecosystem/world.js";

/** Expect `change` to a consistent suite to fail with exactly `lines`. */
async function expectDrift(change, lines) {
  const w = world();
  change(w);
  expect(await failures(w)).to.deep.equal(lines);
}

describe("check-ecosystem: the tag", () => {
  const ref = `${git("core")}/ref/tags/v${VERSION}`;

  it("fails when the tag is missing", () =>
    expectDrift(
      (w) => w.routes.delete(ref),
      ["FAIL core 0.0.25: no tag v0.0.25"],
    ));

  it("fails a lightweight tag", () =>
    expectDrift(
      (w) => w.routes.set(ref, { object: { type: "commit", sha: "abc" } }),
      ["FAIL core 0.0.25: tag v0.0.25 is not an annotated tag"],
    ));

  it("fails a tag GitHub cannot verify", () =>
    expectDrift(
      (w) =>
        publishTag(w, byName(w, "rs"), {
          verification: { verified: false, reason: "unsigned" },
        }),
      [
        "FAIL rs 0.0.25: tag v0.0.25 has no signature GitHub verifies (unsigned)",
      ],
    ));

  it("fails a tag without a verification record", () =>
    expectDrift(
      (w) =>
        w.routes.set(`${git("rs")}/tags/sha-rs`, { message: "rs v0.0.25" }),
      [
        "FAIL rs 0.0.25: tag v0.0.25 has no signature GitHub verifies (no verification)",
      ],
    ));

  it("fails a tag whose message is not <name> v<version>", () =>
    expectDrift(
      (w) => publishTag(w, byName(w, "java"), { message: "v0.0.25\n" }),
      ['FAIL java 0.0.25: tag v0.0.25 says "v0.0.25", expected "java v0.0.25"'],
    ));
});

describe("check-ecosystem: the release", () => {
  it("fails when there is no published release", () =>
    expectDrift(
      (w) => w.routes.delete(releaseUrl("net")),
      ["FAIL net 0.0.25: no published release v0.0.25"],
    ));

  it("fails a release not titled <name> <version>", () =>
    expectDrift(
      (w) => publishRelease(w, byName(w, "site.test"), { title: "v0.0.25" }),
      [
        'FAIL site.test 0.0.25: release is titled "v0.0.25", expected "site.test 0.0.25"',
      ],
    ));

  it("fails a release without SHA256SUMS", () =>
    expectDrift(
      (w) => publishRelease(w, byName(w, "cpp"), { sums: null }),
      ["FAIL cpp 0.0.25: release has no SHA256SUMS"],
    ));

  it("fails when an asset cannot be downloaded", () => {
    const url = assetUrl("net", "net-0.0.25.tgz");
    return expectDrift(
      (w) => w.routes.set(url, () => new Response("", { status: 502 })),
      [`FAIL net 0.0.25: ${url} answered HTTP 502`],
    );
  });

  it("fails every asset when the notes have no Checksums block", () =>
    expectDrift(
      (w) => {
        const release = { ...w.routes.get(releaseUrl("cpp")) };
        release.body = "## Highlights ⭐️\n";
        w.routes.set(releaseUrl("cpp"), release);
      },
      [
        "FAIL cpp 0.0.25: release notes: no SHA-256 for cpp-0.0.25.tgz",
        "FAIL cpp 0.0.25: release notes: no SHA-256 for cpp-0.0.25.intoto.jsonl",
        "FAIL cpp 0.0.25: release notes: no SHA-256 for SHA256SUMS",
      ],
    ));
});

describe("check-ecosystem: the checksums", () => {
  it("fails an asset that differs from both checksum lists", () =>
    expectDrift(
      (w) => w.routes.set(assetUrl("core", "core-0.0.25.tgz"), "tampered"),
      [
        "FAIL core 0.0.25: release notes: wrong SHA-256 for core-0.0.25.tgz",
        "FAIL core 0.0.25: SHA256SUMS: wrong SHA-256 for core-0.0.25.tgz",
      ],
    ));

  it("fails an asset SHA256SUMS does not list", () =>
    expectDrift(
      (w) => publishRelease(w, byName(w, "py"), { sums: "" }),
      ["FAIL py 0.0.25: SHA256SUMS: no SHA-256 for py-0.0.25.tgz"],
    ));

  it("fails a SHA256SUMS line for a file not attached", () => {
    const sums = sumLines([
      ["py-0.0.25.tgz", "tarball of py"],
      ["py-0.0.25.whl", "wheel"],
    ]);
    return expectDrift(
      (w) => publishRelease(w, byName(w, "py"), { sums }),
      [
        "FAIL py 0.0.25: SHA256SUMS: lists py-0.0.25.whl, which is not attached",
      ],
    );
  });

  it("needs the provenance bundle in the release notes only", () => {
    const tarball = ["rs-0.0.25.tgz", "tarball of rs"];
    const notes = sumLines([tarball, ["SHA256SUMS", sumLines([tarball])]]);
    return expectDrift(
      (w) => publishRelease(w, byName(w, "rs"), { notes }),
      ["FAIL rs 0.0.25: release notes: no SHA-256 for rs-0.0.25.intoto.jsonl"],
    );
  });

  it("fails a release notes line for a file not attached", () => {
    const files = { "java-0.0.25.jar": "jar", "java-0.0.25.intoto.jsonl": "b" };
    const notes = sumLines([
      ...Object.entries(files),
      ["SHA256SUMS", sumLines([["java-0.0.25.jar", "jar"]])],
      ["java-0.0.25-sources.jar", "sources"],
    ]);
    return expectDrift(
      (w) => publishRelease(w, byName(w, "java"), { files, notes }),
      [
        "FAIL java 0.0.25: release notes: lists java-0.0.25-sources.jar, which is not attached",
      ],
    );
  });
});

describe("check-ecosystem: the registry", () => {
  for (const [type, url, id, name] of [
    ["npm", NPM, "@acme/core", "core"],
    ["pypi", PYPI, "py", "py"],
    ["crates", CRATES, "rs", "rs"],
    ["maven", MAVEN, "com.acme:java", "java"],
    ["nuget", NUGET, "Net", "net"],
  ]) {
    it(`fails a version missing from ${type}`, () =>
      expectDrift(
        (w) => w.routes.delete(url),
        [`FAIL ${name} 0.0.25: ${type} has no ${id} 0.0.25`],
      ));
  }

  it("fails a version yanked from PyPI", () =>
    expectDrift(
      (w) => w.routes.set(PYPI, { info: { yanked: true } }),
      ["FAIL py 0.0.25: pypi has py 0.0.25 yanked"],
    ));

  it("fails a version yanked from crates.io", () =>
    expectDrift(
      (w) => w.routes.set(CRATES, { version: { yanked: true } }),
      ["FAIL rs 0.0.25: crates has rs 0.0.25 yanked"],
    ));

  it("fails a registry type it does not know", () =>
    expectDrift(
      (w) => {
        byName(w, "net").registry.type = "gems";
      },
      ['FAIL net 0.0.25: unknown registry type "gems"'],
    ));
});

describe("check-ecosystem: the site", () => {
  it("fails when VERSION on main is another version", () =>
    expectDrift(
      (w) => w.routes.set(SITE_VERSION, "0.0.24\n"),
      ["FAIL site.test 0.0.25: VERSION on main is 0.0.24"],
    ));

  it("fails when the site has no VERSION on main", () =>
    expectDrift(
      (w) => w.routes.delete(SITE_VERSION),
      ["FAIL site.test 0.0.25: no VERSION on main"],
    ));

  it("fails when the live site declares another version", () =>
    expectDrift(
      (w) => w.routes.set(SITE, '{"softwareVersion": "0.0.24"}'),
      [
        "FAIL site.test 0.0.25: https://site.test declares softwareVersion 0.0.24",
      ],
    ));

  it("fails when the live site declares no version", () =>
    expectDrift(
      (w) => w.routes.set(SITE, "<html></html>"),
      ["FAIL site.test 0.0.25: https://site.test declares no softwareVersion"],
    ));
});
