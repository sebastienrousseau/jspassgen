<!-- SPDX-License-Identifier: Apache-2.0 OR MIT -->

# Getting support

## Read first

- [README.md](README.md): install, Quick Start, configuration and when
  not to use jspassgen.
- [docs/API.md](docs/API.md): the library API.
- [docs/RECIPES.md](docs/RECIPES.md): CLI commands for common password
  policies.
- [DEVELOPMENT.md](DEVELOPMENT.md): setup, testing and every CI gate.

## Supported versions

The latest release, `0.0.25`, receives fixes, and `main` is where they
land; older `0.0.x` versions do not, as [SECURITY.md](SECURITY.md#supported-versions)
states. The unscoped `jspassgen` package stopped at 0.0.19: use
`@sebastienrousseau/jspassgen`.

| Version    | Status         | Supported |
| :--------- | :------------- | :-------- |
| `0.0.25`   | Latest release | Yes       |
| `< 0.0.25` | Superseded     | No        |
| `main`     | In development | Yes       |

## Questions and bugs

Open an [issue](https://github.com/sebastienrousseau/jspassgen/issues/new/choose).
For a bug, include the jspassgen version (the CLI prints it above each
password), your Node.js version or browser, the operating system, and
the command or code you ran with its output. Never paste a password you
use.

A problem in another member of the suite (the separate CLI, the MCP
server, the language server, an SDK or the site) belongs in that
member's repository, listed in [docs/ecosystem.json](docs/ecosystem.json).

## Security

Never report a vulnerability in a public issue; follow
[SECURITY.md](SECURITY.md).

## Response times

One person maintains the project ([GOVERNANCE.md](GOVERNANCE.md)), with
no service-level agreement for questions and bugs. Vulnerability reports
follow the timeline in [SECURITY.md](SECURITY.md#response-timeline).
