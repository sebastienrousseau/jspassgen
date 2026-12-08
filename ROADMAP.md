<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Roadmap

What jspassgen intends to do, and not do, from December 2026 through
December 2027. It changes through pull requests, like the code.

## The promise that does not change

A password is made on the user's machine from the platform CSPRNG
(`crypto.randomInt` in Node.js, `crypto.getRandomValues` in browsers and
Workers), its entropy is reported from how it was generated, and it never
leaves that machine.

## Planned

### Ecosystem in lockstep

[ADR 0001](docs/adr/0001-ecosystem-lockstep.md) defines ten repositories
that release the same `0.0.x` version: this core, a CLI, an MCP server, a
language server, SDKs for Python, Rust, Java, .NET and C++, and the site.
The JavaScript tools get the generation rules, entropy accounting and
EFF word list by depending on this core. Each SDK is a native port that
must pass the shared conformance kit in [`conformance`](conformance),
which is committed here and replayed against this core on every test
run. So far each SDK implements only the random source port; vendoring
the kit (with `ci/core.ref`) and porting the generators against it is
each SDK's next step.

### Security and assurance

- Keep the OpenSSF Best Practices passing badge, and reach silver and gold.
  Both need a second maintainer with release rights and review of changes
  by a second person (see [GOVERNANCE.md](GOVERNANCE.md#continuity)).
- Keep the [assurance case](docs/ASSURANCE_CASE.md) current with every
  change to the threat model.
- Keep every release reproducible from its signed tag, with npm
  provenance and a Sigstore attestation.
- Keep code scanning (CodeQL, Codacy, Scorecard) free of open findings.

### Maintenance

- Releases move by `0.0.1`, with a CHANGELOG entry for every change.
- Dependencies stay current through Dependabot, folded into the release
  branch after a seven-day age check.
- Supported runtime: Node.js 22 and newer, and evergreen browsers with
  Web Crypto and Web Workers.

## Not planned

jspassgen will not:

- generate secrets on a server or send them over a network;
- collect telemetry or analytics;
- store generated passwords, or become a password manager;
- implement its own cryptographic primitives, or use `Math.random`;
- add runtime dependencies to the core package (`packages/core`).
