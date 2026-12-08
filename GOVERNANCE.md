<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Governance

jspassgen is a single-maintainer open source project. This document says
who decides what, how changes are accepted, and what happens if the
maintainer becomes unavailable.

## Model

The project follows a maintainer-led model. The maintainer, Sebastien
Rousseau ([@sebastienrousseau](https://github.com/sebastienrousseau)),
owns the repository, the npm package `@sebastienrousseau/jspassgen`, the
domains `jspassgen.com` and `docs.jspassgen.com`, and the release process.

Decisions are made in public: in GitHub issues, pull requests and
Architecture Decision Records under [`docs/adr`](docs/adr). A decision
that changes the architecture, the security model or the ecosystem is
recorded as an ADR before it is implemented.

## Roles and responsibilities

| Role        | Who                                    | Responsibilities                                                                                                                                                                 |
| :---------- | :------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Maintainer  | @sebastienrousseau                     | Sets direction and the [roadmap](ROADMAP.md); reviews and merges pull requests; triages issues; handles vulnerability reports under [SECURITY.md](SECURITY.md); cuts releases. |
| Contributor | Anyone who opens an issue or pull request | Follows [CONTRIBUTING.md](CONTRIBUTING.md) and the [Code of Conduct](CODE_OF_CONDUCT.md); signs off every commit (`git commit -s`, Developer Certificate of Origin).          |
| Automation  | Dependabot, GitHub Actions             | Proposes dependency updates; runs tests, linters, CodeQL, Codacy and OpenSSF Scorecard on every push; builds and publishes releases from signed tags.                          |

## How changes are accepted

1. Every change to `main` goes through a pull request. Branch protection
   requires signed commits, passing status checks, resolved review threads
   and code-owner review ([CODEOWNERS](CODEOWNERS)).
2. Work for the next release collects on one branch, `feat/v<next>`, with
   one open release pull request at a time. Dependency updates are folded
   into it.
3. The maintainer merges once CI is green.
4. A release is a signed tag. CI builds, tests and packs it, publishes the
   same tarball to npm with provenance, and attaches it to the GitHub
   release with its checksums.

## Continuity

Today one person holds every credential the project needs: GitHub admin,
npm publish and the domains. The project does not yet meet the OpenSSF
goal that another person could create and close issues, accept changes
and publish a release within a week of losing that person. Adding a
second maintainer with those rights is on the [roadmap](ROADMAP.md).

Until then, the code stays available under Apache-2.0 OR MIT, so anyone
can fork it, and every release can be rebuilt bit for bit from its tag
([SECURITY.md](SECURITY.md#verifying-a-release)).

## Changing this document

Changes to governance go through a pull request like any other change,
and are noted in the [CHANGELOG](CHANGELOG.md).
