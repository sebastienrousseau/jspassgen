<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.0.28] - Unreleased

### Security

- Move the development tools off versions with published advisories:
  `js-yaml` 4.3.3 (GHSA-2xrw-5p2q-h55j), `glob` 15.0.10
  (GHSA-ph72-6qx5-m2gq, GHSA-c2rc-mfgr-7g6v, GHSA-hp5p-9wvv-f553) and
  `minimatch` 11.0.22 (GHSA-49wm-jrhm-7jr8, GHSA-2mvf-44v5-7m6v,
  GHSA-x3pc-7mcg-p4r2). The npm package does not contain them.
- Still open: GHSA-p9q2-3w37-w9wr and GHSA-69rp-mmxg-f33g (`minimatch`)
  and GHSA-w4g8-mp59-hhc3 (`glob`). Their fixes, `minimatch` 11.0.25 and
  `glob` 15.0.14, are younger than the seven days this repository waits.

### Changed

- Update `rimraf` to 6.1.6 and `@babel/core` to 8.1.9.

## [0.0.27] - 2026-12-13

### Fixed

- Fix the broken relative `CONTRIBUTING.md` link in `docs/ARCHITECTURE.md`, clarify in `docs/ecosystem.json` that `packages/core` is the zero-dependency layer while the root CLI package carries three runtime dependencies, and update `README.md` so ecosystem publication claims match live registry state.
- Update SHA-pinned GitHub Actions (`codeql-action` v4.39.6, `setup-node` v7.2.0, and `scorecard-action` v2.6.0) and regenerate the `conformance/` kit metadata for `0.0.27`.

## [0.0.26] - 2026-12-10

### Added

- README badge for the OpenSSF Best Practices entry (project 17738).
- `GOVERNANCE.md` (decision making, roles, how changes are accepted,
  continuity), `ROADMAP.md` (what the project will and will not do
  through 2027) and `docs/ASSURANCE_CASE.md` (security requirements,
  threat model, trust boundaries, design principles and the CWEs
  countered), linked from the README.
- `SECURITY.md` "Verifying a Release": checksums, `gh attestation
  verify`, `npm audit signatures`, the tag signature against the
  maintainer's GitHub signing keys, and a bit-for-bit rebuild from the
  tag (checked for 0.0.25).
- `CITATION.cff` (the latest release, 0.0.26 of 2026-12-10),
  `SUPPORT.md` (where to ask, the supported versions SECURITY.md gives,
  response times) and `KEYS.asc` (the maintainer's SSH signing keys in
  allowed-signers format; every tag from v0.0.1 to v0.0.25 verifies
  against them), as ADR 0001 section 5 requires of every member.
- `REUSE.toml`, `DCO.txt` and `LICENSES/`: every file's copyright and
  licence is machine-readable, and `reuse lint` passes (REUSE 3.3). The
  EFF Large Wordlist (`src/dictionaries/eff-diceware.json` and its
  conformance copy) is recorded as the Electronic Frontier Foundation's
  under CC BY 4.0, the licence EFF's copyright policy gives its
  original material, not under the project's licence.
- `mise.toml` pins the local toolchain to Node.js 24.23.0 (2026-11-30),
  whose npm 11.21.3 honours `min-release-age`; the npm of Node.js 22
  (10.x) and of Node.js 24.14.0 (11.9.0) ignore it. The supported
  runtime stays Node.js 22 and newer, and CI keeps building on 22 and
  testing on 22 and 24. `DEVELOPMENT.md` names the toolchain.
- `scripts/check-ecosystem.mjs` and the Suite Consistency workflow, as
  ADR 0001 section 7 specifies. For every active member of
  `docs/ecosystem.json` at one version (the latest core release, or the
  version given), it checks the tag is annotated, signed and verified
  by GitHub, with the message `<name> v<version>`; the GitHub release
  is published and titled `<name> <version>`; SHA256SUMS lists every
  asset with its SHA-256, except the provenance bundle, which is signed
  over SHA256SUMS and so can only be listed in the release notes, whose
  Checksums block must list every asset; the version is on npm, PyPI,
  crates.io, Maven Central or NuGet and not yanked; and the site's
  `VERSION` on main and jspassgen.com's `softwareVersion` match. It
  prints one line per member, or per failure, and fails on any drift.
  The workflow runs daily, when a core release is published (checking
  its tag) and on demand, with read-only permissions; the script uses
  Node.js built-ins only.
  Its tests stub `fetch` and cover each failure; it is linted and
  counted in coverage.
- `NOTICE` credits the EFF Large Wordlist as CC BY 4.0 section 3(a)
  asks: copyright 2016 Electronic Frontier Foundation, the source
  (<https://www.eff.org/dice>), the licence and its URI, and the
  changes (the 7,776 words kept in order, the dice numbers removed, the
  list converted to JSON with descriptive fields), and states that the
  rest of the project is Apache-2.0 OR MIT. The npm package ships it,
  the README's License section credits the list, and the web UI footer
  credits it with links to EFF and the licence, since its passphrases
  draw from the list.
- `docs/ecosystem.json` requires SHA256SUMS on the site's releases, as
  ADR 0001 section 5 requires of every member; every site release from
  0.0.22 has one.
- A terminal demo under the README badges: `.github/demo.gif`, rendered
  by `make demo` (vhs) from `.github/demo.tape`. It runs the CLI from the
  checkout: the `quick` preset, a six-word diceware passphrase and three
  `secure` passwords as CSV, each freshly generated and used nowhere.
  The README loads it from cloudcdn.pro as `demo-0.0.26.gif`: cloudcdn.pro
  serves `/jspassgen/v1/` as immutable for a year, so each render is
  published under a versioned name, and the README, `DEVELOPMENT.md`,
  the Makefile and the tape say to do so after `make demo`.

### Security

- The workflows pass zizmor 1.33.1 (offline, default persona), which
  found 4 high and 12 medium findings: the tag-triggered `release.yml`
  no longer restores an npm cache that other workflows write (cache
  poisoning); `coveralls.yml` drops a step that expanded `github.ref`
  into its shell script (template injection); every `actions/checkout`
  sets `persist-credentials: false`, since no job pushes (12 checkouts);
  and the suite check runs on a published release instead of
  `workflow_run`. One informational finding remains: the GitHub
  Packages publish authenticates with `GITHUB_TOKEN`, as that registry
  requires.
- `--format json|yaml|csv` reported entropy from the characters in each
  result instead of from how it was generated, as the default output
  does. Six diceware words showed about 269 bits instead of 78 and were
  rated `maximum` instead of `medium`; four memorable words showed
  about 164 bits instead of 52; strong passwords of one configuration
  showed different figures. `preparePasswordData` now uses the core
  `normalizeEntropy`, and falls back to the character estimate only
  when the type gives no figure.

### Fixed

- Codacy results now reach GitHub code scanning. The CLI writes one
  SARIF run per tool and upload-sarif rejects several runs under one
  category, so every upload had failed behind `continue-on-error`.
  The runs are merged into one before upload and failures fail the job.
- stylelint runs on the web UI: `.stylelintrc.json` named uninstalled
  plugins and rules stylelint 16 removed, so the CSS was never linted.
- `make test` and `make coverage` run again. The Makefile listed its
  phony targets with commas, so make took `test` and `coverage` for the
  `test/` and `coverage/` directories and reported them up to date.
  `make install` ran `install-deps` as a shell command, which does not
  exist; it is now a prerequisite.
- The README's release facts are current: every member has shipped
  each version from 0.0.22 to 0.0.26, and all of them released 0.0.26
  on 2026-12-10 in the ADR's release order, where it said only that
  every member shipped 0.0.22; and every release since 0.0.21 carries
  npm provenance, where it named 0.0.22 alone.
- The README, `ROADMAP.md` and the SDK entries in `docs/ecosystem.json`
  no longer say the SDKs are proven by, or checked against, the
  conformance kit. No SDK vendors the kit or ports the generators yet;
  each implements only the random source port. They now say so, and
  that vendoring the kit and passing it as the generators are ported is
  each SDK's next step, as ADR 0001 section 4 still requires.

### Changed

- Dependabot waits 7 days after a release before it proposes an update
  (`cooldown` `default-days: 7` on every ecosystem in
  `.github/dependabot.yml`), the minimum release age applied to every
  dependency. Security updates are not delayed. Dependabot now also
  updates the GitHub Actions (weekly, grouped), as in the other members:
  the core's SHA-pinned actions had no update source.
- The README links the OpenSSF Best Practices entry
  ([17738](https://www.bestpractices.dev/projects/17738)) from its
  Security section, as the standards repository does, instead of a
  seventh badge: the standard README template keeps the badge row to
  six.
- `docs/SECURITY.md` describes what the code does: it drops the
  Argon2id integration, salts, memory-hard functions and NIST SP 800-132
  compliance it claimed, none of which exist, and gives the entropy of
  each type as measured with the CLI.
- CONTRIBUTING asks for signed-off commits (Developer Certificate of
  Origin).
- CONTRIBUTING (and its `.github/` copy) says what a reviewer checks
  before approving: tests, CSPRNG-only randomness, entropy accounting,
  no new dependency, docs and changelog, security implications, the
  complexity ceilings and sign-off.
- Every tracked JavaScript, TypeScript, CSS, HTML and shell source file
  carries a copyright line and an SPDX licence identifier in its first
  lines: 31 files lacked one or both. Comments only; no behaviour
  changes.
- The Biome and Oxlint findings Codacy reported are fixed: `node:`
  imports, optional chaining, template literals, `**`, `Number.isNaN`,
  unused bindings. `CommandLearningPresenter` is a plain object.
- The Codacy ESLint findings are fixed: the abstract port methods and
  `ValidationViewModel.fromValidationResult` drop unused parameters,
  `usePasswordGenerator` creates its controller with lazy `useState`,
  and `package.json` declares a `browserslist` without Opera Mini,
  which lacks Web Crypto and Workers.

### Removed

- `ConfigurationService`, which nothing imported and the package
  exports did not reach, with its test.

## [0.0.25] - 2026-12-07

### Security

- npm override raises `minimatch` to ^11.0.10, moving the lockfile
  off 11.0.9 (GHSA-3924-r96c-gp9w).
- npm overrides raise `glob` to ^14.0.6 and `minimatch` to ^11.0.9 and
  add `cross-spawn` ^7.1.2, moving `package-lock.json` off glob 14.0.3
  (GHSA-qxr8-q827-836c), minimatch 11.0.3 (GHSA-cf2h-pxjq-68xw) and
  cross-spawn 7.0.6 (GHSA-m6qr-m48x-3xhh). minimatch 11.0.9 moves
  `@isaacs/nonrecursive-glob-match` from 1.0.3 to 1.1.0.

### Changed

- The web UI moves from GitHub Pages at doc.jspassgen.com to Cloudflare
  Workers static assets at docs.jspassgen.com (`wrangler.jsonc`,
  `.github/workflows/docs.yml`): main deploys production, a pushed
  `feat/**` branch the workers.dev preview. A missing path returns a
  `noindex` 404 page with status 404, and `_headers` sets the
  Content-Security-Policy, HSTS and the other security headers.
  doc.jspassgen.com redirects to the same path on the new host.
- The page's canonical, Open Graph and structured-data URLs name
  docs.jspassgen.com instead of the missing jspassgen.com/demo/, and
  the Open Graph and Twitter image tags name one 1200x630 card on
  cloudcdn.pro instead of missing files on jspassgen.com. The
  `<noscript>` rule moves to `styles/noscript.css`, so the page has no
  inline style.
- The README logo loads from cloudcdn.pro instead of
  raw.githubusercontent.com.
- Development dependencies: `@babel/cli` and `@babel/preset-env` move
  to 8.1.4, dropping four polyfill packages preset-env no longer uses,
  and `fast-check` to 4.11.0.

## [0.0.24] - 2026-11-21

### Added

- Releases carry their SLSA build provenance. The release workflow
  attests every release file with `actions/attest-build-provenance`,
  signed through Sigstore and stored as a GitHub attestation, and
  attaches the bundle, listed in the release checksums, as
  `jspassgen-<version>.intoto.jsonl`. Check a download with
  `gh attestation verify <file> --repo sebastienrousseau/jspassgen`.
  This answers the OpenSSF Scorecard Signed-Releases check.

### Changed

- Releases follow the suite's tag-driven flow. Pushing the signed tag
  `v<version>` runs the release workflow, which checks the tag, tests,
  builds and packs `dist/`, publishes that tarball to npmjs with
  provenance once the `npm` environment is approved, publishes to
  GitHub Packages, and drafts the GitHub release with the same tarball,
  `SHA256SUMS` and the provenance bundle. The release tarball is now the
  one npm serves; before, the maintainer packed and attached it locally,
  so its bytes differed from npm's and CI could not vouch for them. The
  `workflow_dispatch` fallback is gone: rerunning the failed job of the
  tag's run does the same.

## [0.0.23] - 2026-11-20

### Changed

- **Ecosystem inventory**: `docs/ecosystem.json` marks every member
  `active` (all ten shipped 0.0.22, the first suite release) and names the
  site `jspassgen.com`; the README's ecosystem section lists where each
  member is published instead of saying only the core is on a registry.

### Security

- **Workflow permissions**: every workflow defaults to `contents: read`;
  write scopes (`id-token`, `packages`, `security-events`) sit only on the
  jobs that use them, and every action is pinned to a commit SHA.
- **Security policy**: removed the stale `.github/SECURITY.md`, which had
  no reporting address and took precedence over `SECURITY.md` on GitHub's
  Security tab.
- **Static analysis**: CodeQL (`security-extended`) runs on the
  JavaScript sources and the workflows on every push, pull request and
  weekly.
- **Property-based tests**: fast-check checks the core generators'
  contracts (chunk count and length, alphabet, custom-set exclusions, the
  2-character minimum, entropy growth, length validation) over 200 drawn
  configurations each.
- **Log messages as data**: the Node.js console logger and the entropy
  normalizer pass the message as an argument to a fixed `%s` format, so a
  `%` in a message or a password type is printed, not interpreted
  (CodeQL `js/tainted-format-string`).
- **Owner-only storage files**: `NodeFsStorage` writes files with mode
  0600, and the tests create their directories with `mkdtemp` instead of
  a predictable name in the shared temp directory.
- **Clipboard fingerprint**: the detached clipboard clearer now receives
  a salted scrypt fingerprint of the password instead of an unsalted
  SHA-256 digest, so a leaked fingerprint is expensive to brute-force
  (CodeQL `js/insufficient-password-hash`).
- **Worker origin check**: the password worker ignores a message that
  names an origin other than its own (CodeQL `js/missing-origin-check`).
- **CSPRNG in the worker pool**: `BulkPatterns.mixed` chose the next
  password type with `Math.random()`; it now uses
  `crypto.getRandomValues`, so nothing in the library calls
  `Math.random()`.

### Removed

- `npm run web:deploy` and `scripts/deploy-gh-pages.js`, which pushed the
  web demo to a `gh-pages` branch with shell commands built from the
  environment. The Pages workflow deploys it from `main`.

### Fixed

- `SECURITY.md` names GitHub private vulnerability reporting, no longer
  claims 100 % core coverage or an unrecorded 2024 audit, and links the
  published advisories. `CONTRIBUTING.md` states Node.js 22 (as
  `engines` does), points questions to Issues (Discussions are off) and
  shows the current source tree. The 0.0.21 changelog entry cites
  GHSA-8q9w-f94p-vxg8.
- The Quality Gates Coveralls step ran only on Node.js 20, which the
  matrix no longer has, so it never ran; it is removed (coveralls.yml
  uploads coverage).
- `scripts/build-web-demo.js` had a CSS path replacement that replaced a
  string with itself; it is removed.

## [0.0.22] - 2026-11-18

### Security

- **Clipboard Clear** (GHSA-w3f5-33xf-fq99): `--clipboard` promised to wipe the copied password after 45 seconds, but scheduled the wipe on an unreferenced timer in a process that exits at once, so the password stayed on the clipboard. A detached process now does the wipe: it receives only a SHA-256 digest of the password over stdin and clears the clipboard after 45 seconds if it still holds that password.
- **Web Password History** (GHSA-mhc2-hmv6-4fc9): The web demo saved the last five generated passwords to `localStorage` in plain text, where they outlived the browser session. The history is now kept in memory only, and the demo deletes the `jspassgen_history` key earlier versions left behind.

### Fixed

- **npm Release Job**: The release workflow publishes to npmjs with `npm publish --provenance` inside an `npm` environment that a maintainer approves, the setup crypto-service releases with, instead of `npm stage publish`, which failed with E401 for 0.0.21 although a stage-only trusted publisher was configured. A manual run (`workflow_dispatch` with a `tag`) publishes an existing release tag to npmjs only.
- **Web Demo Deployment**: The Pages workflow now builds the web demo from `main` (`npm run web:build`) and deploys `dist/web`, instead of uploading the committed `gh-pages` branch unchanged. The site had kept serving an old bundle, so the 0.0.21 web word-list fix (GHSA-8q9w-f94p-vxg8) did not reach it.
- **Formatting**: `npm run build` ran Prettier and then `eslint --fix`, and three ESLint rules (`operator-linebreak`, `quotes` without `avoidEscape`, `indent` inside template literals) undid Prettier's layout, so the tree never matched either tool. ESLint now leaves layout to Prettier, `npm run format` covers the whole repository instead of `src/**/*.js`, `npm run format:check` checks it, and `.prettierignore` keeps generated output, word lists and Markdown out of Prettier's reach. The 163 drifted files are formatted, and the Quality Gates workflow's Lint job runs `npm run format:check`.
- **README**: Follows the family layout that every jspassgen repository now shares. Unsourced benchmark figures are replaced by the committed results, the CLI presets and defaults match the source, the 0.0.x stability policy replaces a 1.x one, the "WCAG 2.2 AAA" claim (which the accessibility audit records as failing) is dropped, and the full CLI flag table moves to `docs/README-REFERENCE.md`.
- **Security Policy**: `SECURITY.md` listed 1.1.x and 1.0.x as supported and everything below 1.0 as not, which excluded every release. It now states the family policy: the latest released `0.0.x` receives security fixes.
- **npm Release Check**: The release workflow's last step now polls npmjs for up to 10 minutes before failing. The 0.0.21 publish succeeded with provenance, but the check ran 0.2 seconds later, while npm was still processing the version, and failed the run.
- **Node Adapters**: `createNodeAdapters()` called `require()` inside an ES module and threw `ReferenceError` on every call, and `@sebastienrousseau/jspassgen/adapters/node` did not export the EFF word list, so a core service built from those adapters drew `memorable` words from a 48-word placeholder and could not make `diceware` passphrases. The entry point now exports `EFFDicewareDictionary`, and `createNodeAdapters()` works and includes it as `dictionary`.
- **Core Package Metadata**: `packages/core/package.json`, which ships inside the npm package, declared the MIT licence alone, Node.js 18 and version 0.0.1. It now declares `Apache-2.0 OR MIT`, Node.js 22 like the package around it, and the suite version.
- **Command Name**: The CLI's usage line, banners, tips and the commands it teaches now say `jspassgen`. `password-generator` still runs as an older alias. The package `homepage` points to jspassgen.com instead of password-generator.pro, and the docs name the real package (`@sebastienrousseau/jspassgen/core`) instead of `@password-generator/core`.
- **OpenSSF Scorecard**: The README showed a Scorecard badge with no data because the repository had no Scorecard workflow. `scorecard.yml` now publishes results weekly and on every push to `main`.

## [0.0.21] - 2026-11-18

### Added

- **Conformance Kit**: `conformance/` holds the contract every port must meet: draw-tape vectors for each password type, error, validation and entropy cases, and the EFF word list, with `SHA256SUMS`. It is generated from `packages/core` (`npm run conformance:generate`); `test/conformance.test.js` replays it through the core and fails if it drifts (`npm run conformance:check` does the same without mocha).
- **Ecosystem Design**: [ADR 0001](docs/adr/0001-ecosystem-lockstep.md) and `docs/ecosystem.json` define the jspassgen suite: this package, a CLI, MCP and LSP servers, native Python, Rust, Java, .NET and C++ ports proven by a shared conformance kit, and the site, all released at one version. The new members are planned; 0.0.21 ships as jspassgen alone.

### Changed

- **Dependencies**: commander ^15.1.0; development tooling @babel/cli ^8.1.0, @babel/core ^8.1.2, @babel/eslint-parser ^8.1.2, @babel/register ^8.1.2, esmock 3.0.0, jsdom 31.0.1, prettier 3.10.1 and rimraf ^6.1.4.
- **jshint Removed**: minimatch 11 breaks jshint 2, and no script or workflow ran it, so it and `.jshintrc` are gone.

### Security

- `package-lock.json` moves serialize-javascript 7.1.2 to 7.1.4 (Dependabot alert: low).
- **Web Word List** ([GHSA-8q9w-f94p-vxg8](https://github.com/sebastienrousseau/jspassgen/security/advisories/GHSA-8q9w-f94p-vxg8)): The web UI (`WebUIController`) and the Web Worker built the core service without a dictionary, so `memorable` passwords were drawn from the core's 48-word placeholder list (about 5.6 bits per word) while their strength was reported for the 7776-word EFF list (about 12.9 bits per word), and `diceware` failed. Both now load the EFF list, and the core reports word-based entropy from the size of the dictionary it was given.
- npm overrides force minimatch ^11.0.1 and glob ^14.0.2 across the dependency tree, since their dependants still request the vulnerable majors (Dependabot alert #107).

### Fixed

- **Release Workflow**: The workflow now starts when a release is published rather than created. 0.0.20's release was created as a draft while its tarball uploaded, and a draft's `created` event starts no workflow, so 0.0.20 was not published to GitHub Packages.

## [0.0.20] - 2026-10-22

### Changed

- **Package Name**: Published as `@sebastienrousseau/jspassgen`, in line with the author's other npm packages. The unscoped `jspassgen` package stops at 0.0.19 and is deprecated in favour of the new name. The `jspassgen` and `password-generator` commands are unchanged: `npm install -g @sebastienrousseau/jspassgen` or `npx @sebastienrousseau/jspassgen`.
- **Package Exports**: Added an `exports` map. The root, `core`, `adapters/node` and `workers` subpaths are the public entry points, and the import examples in the README and docs now resolve (`jspassgen/core` and `@jspassgen/core` never did). Deep imports of other files are no longer possible.
- **Release Workflow**: From 0.0.21, npmjs releases are staged through trusted publishing with provenance and made public by a maintainer with `npm stage approve`. npm attaches a trusted publisher only to a package that exists, so 0.0.20, the first version under the new name, is published by hand without provenance, and the workflow skips a version that is already on npmjs. The workflow uses the npm bundled with Node 24 instead of installing `npm@latest`.
- **Dependencies**: esmock 2.8.0, jsdom 30.1.3, prettier 3.9.10, react 19.3.1, @babel/preset-typescript 8.0.7 and eslint-plugin-prettier 5.5.7.

### Removed

- **Publishing Scripts**: Removed `scripts/publish-all-versions.sh`, which backfilled versions to the unscoped `jspassgen` name.

### Security

- **markdown-it**: Constrained to `^14.3.3` through `overrides` so the version behind Dependabot alert #103 cannot resolve.

### Fixed

- **CLI Compatibility**: Added explicit step to upgrade npm CLI to the latest version in the release workflow to guarantee native OIDC Trusted Publishing compatibility.

### Changed

- **Publishing Scripts**: Added version iterations through `0.0.20` across automated multi-version publishing scripts.

## [0.0.19] - 2026-10-10

### Fixed

- **Registry Resolution**: Removed scoped registry override from `.npmrc` to allow GitHub Packages publishing without registry collision.
- **Workflow Authentication**: Configured Node.js 24 with tokenless Trusted Publishing for npmjs and dedicated scoped registry targeting for GitHub Packages.

### Changed

- **Publishing Scripts**: Added version iterations through `0.0.19` across automated multi-version scripts.

## [0.0.18] - 2026-10-10

### Fixed

- **Release Workflow**: Configured explicit relative directory target (`./dist`) for `npm publish` in the release workflow to prevent registry lookup errors during dual publishing to npmjs and GitHub Packages.

### Changed

- **Publishing Scripts**: Added version iterations through `0.0.18` to automated publishing scripts (`publish-github-packages.sh` and `publish-all-versions.sh`).

## [0.0.12] - 2026-10-09

### Added

- **Packaging & Distribution**: Bundled `packages/core` and TypeScript declarations (`types/` and `index.d.ts`) into distribution artifacts.
- **Custom Character Set Flags**: Added `--allowed-chars` and `--forbidden-chars` options to configure character sets directly from the CLI.
- **Honeyword Reveal Flag**: Added `--reveal` option to identify real vs decoy honeywords in the output table.
- **Clipboard Scrubbing**: Implemented automated clipboard clearing with a 45-second time-to-live and signal handling.

### Fixed

- **Core Packaging**: Resolved module resolution errors (`ERR_MODULE_NOT_FOUND`) for package consumers by copying runtime-agnostic core into `dist/`.
- **Special Character Set Size**: Corrected `SPECIAL.size` to 26 and bit calculations in character set metadata.
- **Shannon Entropy Calculation**: Unified CLI entropy reporting with core theoretical entropy calculation.
- **Dependency Vulnerabilities**: Pruned unused runners and applied overrides for `chokidar`, `serialize-javascript`, and `brace-expansion`.

### Changed

- **Vectorized CSPRNG Sampling**: Optimized `NodeCryptoRandom` with batch random byte generation and rejection sampling for higher throughput.
- **Modernized Dependencies**: Upgraded `@babel` suite to 8.0.6, `jsdom` to 30.1.0, `mocha` to 12.0.2, `prettier` to 3.9.8, `react` to 19.3.0, and `undici` to 8.11.2.

## [0.0.11] - 2026-09-09

### Added

- **Quantum-Resistant Password Generation**: New password type (`-t quantum-resistant`) with enhanced entropy using quantum-safe algorithms following NIST Post-Quantum Cryptography standards.
- **KDF Configuration Options**: Configurable Argon2id key derivation parameters via CLI (`--kdf-memory`, `--kdf-time`, `--kdf-parallelism`) and programmatic API.
- **NIST SP 800-132 Compliance**: Key derivation using Argon2id with recommended parameters (64MB memory, 3 iterations, 4 threads).
- **Enhanced Character Sets**: Expanded symbol alphabet (94 printable ASCII characters) for quantum-resistant mode.
- **Minimum Entropy Threshold**: 256-bit entropy guarantee for quantum-resistant passwords.

### Security

- **Post-Quantum Ready**: Passwords resist both classical and quantum computing attacks.
- **Configurable KDF Parameters**: Enterprise-grade security with adjustable memory, time, and parallelism settings.
- **Enhanced Entropy Calculation**: Real-time entropy validation for quantum-resistant generation.

### Documentation

- Added comprehensive Quantum-Resistant Mode section to README.
- Added Key Derivation Functions (KDF) documentation with NIST SP 800-132 guidance.
- Added command-line and programmatic examples for quantum-resistant password generation.
- Updated password types table with quantum-resistant entry.

## [0.0.10] - 2026-02-07

### Added

- **Hexagonal Architecture**: Platform-agnostic core package (`@password-generator/core`) with zero dependencies.
- **Web UI Demo**: Browser-based password generator using the same core as CLI.
- **Port/Adapter Pattern**: Injectable ports for crypto, storage, logging, and dictionary.
- **Cross-Platform Parity Tests**: Ensure CLI and Web UI produce identical results.
- **Benchmarks**: Performance benchmarks for password generation and entropy calculation.

### Changed

- CLI refactored as thin adapter over `packages/core`.
- Web UI implemented as thin adapter over `packages/core`.
- Improved project structure with clear separation of concerns.

### Developer Experience

- 100% test coverage for core package.
- Isolation verification scripts to prevent dependency leakage.
- ESLint configurations for core and web packages.

## [0.0.9] - 2023-11-08

### Added

- Interactive onboarding flow for first-time users.
- Command learning presenter for CLI education.
- Accessibility improvements with proper ARIA support.
- Theming system with design tokens.

### Changed

- Modular architecture following SOLID principles.
- Unified onboarding implementation with consistent API.

### Security

- Hardened against insecure behavior patterns.
- Security audit utilities.

## [0.0.8] - 2023-09-09

### Added

- Enhanced code quality and security of base64 and memorable password generators.
- Expanded test coverage for string converters and array helpers.
- Auto-install-peers dependency configuration.

## [0.0.7] - 2022-09-30

### Changed

- Migrated CI package manager to pnpm.
- Workflow updates for Node.js matrix testing.

## [0.0.6] - 2022-04-26

### Fixed

- Resolved memorable password failure when loading dictionary data entries.

## [0.0.5] - 2022-04-26

### Fixed

- Resolved code scanning alert for missing newline at end of files.

## [0.0.4] - 2022-04-26

### Added

- Currency formatting helper utility (`toCurrency`).
- Unit tests for kebab-case transformation.

### Changed

- Reduced cyclomatic complexity across utility functions.

## [0.0.3] - 2022-04-26

### Added

- Integrated c8 for code coverage reporting.

### Changed

- Remark linting and Codacy style optimizations across documentation.

## [0.0.2] - 2022-04-20

### Added

- Random consonant, vowel, and syllable generators for phonetic passwords.
- String case converter functions (`toSnakeCase`, `toCamelCase`, `toTitleCase`).
- ECMAScript 6 refactoring with Babel support.

## [0.0.1] - 2022-04-10

### Added

- Initial release of `@sebastienrousseau/password-generator`.
- Strong, memorable, and base64 password generation.
- CLI with configurable length, iteration count, and separators.
