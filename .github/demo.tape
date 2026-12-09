# Copyright © 2022-2026 JavaScript Password Generator (jspassgen). All rights reserved.
# SPDX-License-Identifier: Apache-2.0 OR MIT
#
# Rendered by `make demo` (vhs, https://github.com/charmbracelet/vhs) from
# the repository root after `npm ci`. On screen, the CLI from the
# checkout: the `quick` preset and a six-word diceware passphrase, as in
# the README's Quick Start, then three `secure` passwords as CSV, each
# with its strength and entropy. Every password shown is generated live
# from the CSPRNG and used nowhere. No network.
#
# Then publish the new .github/demo.gif to cloudcdn.pro as
# clients/jspassgen/v1/images/demo-<version>.gif and point the README's
# demo image at it: cloudcdn.pro serves /jspassgen/v1/ as immutable, so
# a published image never changes and each render gets a new name.
Output .github/demo.gif

Set Shell "bash"
Set FontSize 14
Set Width 1200
Set Height 520
Set Padding 20
Set Theme "Catppuccin Mocha"
Set WaitTimeout 30s
Set WaitPattern /^\$ ?$/

Hide
Type `export PS1='$ ' && clear`
Enter
Sleep 1s
Show

Type "node index.js -p quick"
Sleep 500ms
Enter
Wait
Sleep 3s

Type "node index.js -t diceware -i 6 -s -"
Sleep 500ms
Enter
Wait
Sleep 3s

Type "node index.js -p secure -n 3 -f csv"
Sleep 500ms
Enter
Wait
Sleep 4s
