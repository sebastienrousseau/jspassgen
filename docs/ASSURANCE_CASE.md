<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Assurance Case

Why jspassgen meets its security requirements: what it must guarantee,
what it defends against, where its trust boundaries are, which design
principles it applies, and which common weaknesses it counters, with the
evidence for each claim.

This is the maintainer's own review, last revised on 2026-12-08 for
0.0.26. No third party has audited the project
([SECURITY.md](../SECURITY.md#audit-history)).

## Security requirements

| Id  | Requirement                                                                                                                     |
| :-- | :------------------------------------------------------------------------------------------------------------------------------ |
| SR1 | Every random choice comes from the platform CSPRNG.                                                                             |
| SR2 | Every character or word is chosen uniformly, with no modulo bias.                                                               |
| SR3 | The reported entropy is the entropy of the generation process, never more.                                                     |
| SR4 | A generated password is not stored, logged or sent anywhere by jspassgen, and does not outlive its use where jspassgen holds it. |
| SR5 | Users can verify that a release is the one built by CI from the tagged source.                                                 |
| SR6 | The web UI runs only its own code.                                                                                              |
| SR7 | Options the generator cannot honour (unknown type, length or count below 1) are rejected before any password is generated.   |

## Threat model

Assets: the generated passwords, and the integrity of the code that makes
them.

| Threat                                                         | Affects  | Counter                                                                                                                       |
| :------------------------------------------------------------- | :------- | :---------------------------------------------------------------------------------------------------------------------------- |
| Offline guessing of a generated password                       | SR1-SR3  | CSPRNG only, uniform selection, entropy reported from the generation process so users can choose enough of it.               |
| A predictable or biased random source                          | SR1, SR2 | `crypto.randomInt`, or `crypto.getRandomValues` with rejection sampling; `Math.random` is never used.                          |
| Another local process reading the clipboard                    | SR4      | `--clipboard` clears the clipboard after 45 seconds (GHSA-w3f5-33xf-fq99).                                                   |
| Secrets left in browser storage                                | SR4      | The web history stays in memory only (GHSA-mhc2-hmv6-4fc9).                                                                  |
| Script injection into the web UI                               | SR6      | Content-Security-Policy `script-src 'self'`, no inline scripts or styles.                                                     |
| Framing of the web UI (clickjacking)                           | SR6      | `frame-ancestors 'none'` and `X-Frame-Options: DENY`.                                                                         |
| Tampered package or release (registry, mirror or CI)           | SR5      | npm provenance, Sigstore attestation, `SHA256SUMS`, signed tags and a reproducible build.                                     |
| A vulnerable or malicious dependency                           | SR1, SR5 | The core has no dependencies; Dependabot, `npm audit` and lockfile overrides cover the rest; actions are pinned by commit SHA. |
| A strength label that overstates a weak password               | SR3      | One entropy calculation (`normalizeEntropy`) for every output path, tested per type.                                         |

Out of scope: an attacker who already controls the user's machine, runtime
or browser, and how users store the passwords they generate.

## Trust boundaries

1. **Platform CSPRNG.** jspassgen trusts the operating system and runtime
   random source (Node.js `crypto`, Web Crypto). It reaches it only
   through adapters behind `RandomGeneratorPort`.
2. **User input to the core.** CLI arguments and web form values cross
   into `packages/core`, which rejects options it cannot honour
   (`validateOptions`) before generating anything (SR7).
3. **CLI to the clipboard clearer.** The detached `clipboard-clear.js`
   process receives only a salted scrypt fingerprint of the password, over
   stdin rather than its command line, so the password never appears in a
   process list.
4. **Web page to Web Worker.** Generation requests and results cross by
   `postMessage`; the worker uses the same core and the same Web Crypto
   adapter.
5. **Repository to consumers.** CI builds the release from a signed tag;
   npm and GitHub deliver it over HTTPS with provenance.

## Secure design principles

| Principle (Saltzer and Schroeder) | How jspassgen applies it                                                                                                          |
| :-------------------------------- | :-------------------------------------------------------------------------------------------------------------------------------- |
| Economy of mechanism              | A small core with no dependencies; generation, entropy and validation live in one place.                                         |
| Fail-safe defaults                | Defaults produce 288 bits (`strong`, 16 characters, 3 chunks); invalid options throw; short settings are allowed but labelled with their true entropy. |
| Complete mediation                | Every entry point (library, CLI, web UI, worker) goes through the core's validation.                                             |
| Open design                       | Public source, published algorithms, no secret parameters.                                                                       |
| Separation of privilege           | The core has no I/O; platform access is injected through ports (`npm run verify:core` checks this in CI).                         |
| Least privilege                   | Workflows default to read-only tokens; the web UI's Permissions-Policy denies camera, microphone, location and payment.            |
| Least common mechanism            | No server and no shared state: each password is made in the user's own process.                                                   |
| Psychological acceptability       | Presets, an entropy figure and a strength label on every result.                                                                  |

## Common weaknesses countered

| CWE                                                       | Counter                                                                 |
| :-------------------------------------------------------- | :---------------------------------------------------------------------- |
| CWE-338 Cryptographically weak PRNG                       | CSPRNG only (SR1).                                                      |
| CWE-330 Insufficiently random values                      | Rejection sampling and `crypto.randomInt` (SR2).                        |
| CWE-20 Improper input validation                          | Core validation of every option (SR7).                                  |
| CWE-312 Cleartext storage of sensitive information        | No password is persisted; web history in memory only.                   |
| CWE-200 Exposure of sensitive information                 | Clipboard cleared after 45 seconds; passwords go only to the requested output. |
| CWE-214 Sensitive information in process arguments        | The clipboard clearer gets a fingerprint over stdin.                    |
| CWE-79 Cross-site scripting                               | Content-Security-Policy with `script-src 'self'`.                       |
| CWE-1021 Improper restriction of rendered UI layers       | `frame-ancestors 'none'`, `X-Frame-Options: DENY`.                      |
| CWE-319 Cleartext transmission                            | No network use by the generator; HTTPS with HSTS for the sites.         |
| CWE-494 Download of code without integrity check          | Provenance, attestation, checksums, reproducible build (SR5).           |
| CWE-1395 Dependency on vulnerable third-party component   | Zero-dependency core; Dependabot and `npm audit` with zero findings.    |

## Evidence

- Tests: `npm test`, `npm run test:core`, `npm run test:web` and
  `npm run test:parity`, about 94.5% statement coverage, run in CI on
  every push and pull request.
- Property tests with fast-check (`test/properties`) and the conformance
  vectors (`conformance`).
- Static analysis: CodeQL, Codacy (ESLint, Opengrep, Trivy, ShellCheck)
  and OpenSSF Scorecard on every push.
- Core isolation: `npm run verify:core`.
- Advisories found and fixed: GHSA-8q9w-f94p-vxg8, GHSA-w3f5-33xf-fq99 and
  GHSA-mhc2-hmv6-4fc9.

## Residual risks

- A password stays in process memory until garbage collection.
- During the 45 seconds before it is cleared, any local process can read
  the clipboard.
- A password passed on a shell command line can land in shell history.
- jspassgen is only as strong as the platform CSPRNG it calls.
- One maintainer holds every credential ([GOVERNANCE.md](../GOVERNANCE.md#continuity)).
