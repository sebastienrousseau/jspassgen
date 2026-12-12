#
#  ___                              _    ___                       _
# | _ \__ _ _______ __ _____ _ _ __| |  / __|___ _ _  ___ _ _ __ _| |_ ___ _ _
# |  _/ _` (_-<_-< V  V / _ \ '_/ _` | | (_ / -_) ' \/ -_) '_/ _` |  _/ _ \ '_|
# |_| \__,_/__/__/\_/\_/\___/_| \__,_|  \___\___|_||_\___|_| \__,_|\__\___/_|
#
# JavaScript Password Generator (jspassgen)
# https://jspassgen.com/
# Copyright (c) Sebastien Rousseau 2022 - 2026. All rights reserved
# Licensed under Apache-2.0 OR MIT
#

.DEFAULT_GOAL := help

#
# Build tasks
#

# @HELP Install.
install: install-deps

# @HELP Install npm dependencies.
install-deps:
	@echo
	@echo "Installing npm dependencies..."
	npm ci

# @HELP npm check updates.
update-deps:
	@echo
	@echo "Checking npm updates..."
	npx npm-check-updates -u

# @HELP Build.
build:
	@echo
	@echo "Building..."
	rm -rf dist
	npm run build

# @HELP Publish.
publish:
	@echo
	@echo "Publishing jspassgen..."
	npm publish


#
# Node Module
#

# @HELP node_modules.
node_modules: package.json
	@npm install


#
# Run tasks
#

# @HELP Run directory clean.
run: run-base64 run-strong run-memorable

# @HELP Run base64 jspassgen.
run-base64:
	@echo
	@echo "Running jspassgen with the base64 type..."
	node . -t base64 -l 8 -i 4 -s -

# @HELP Run strong jspassgen.
run-strong:
	@echo
	@echo "Running jspassgen with the strong type..."
	node . -t strong -l 8 -i 4 -s -

# @HELP Run memorable jspassgen.
run-memorable:
	@echo
	@echo "Running jspassgen with the memorable type..."
	node . -t memorable -i 4 -s -

# cloudcdn.pro serves /jspassgen/v1/ as immutable, so every render is
# published under a new, versioned name and the README pointed at it.
# @HELP Render .github/demo.gif from .github/demo.tape with vhs.
demo:
	@command -v vhs >/dev/null 2>&1 || { echo "demo: vhs not found (https://github.com/charmbracelet/vhs)"; exit 1; }
	vhs .github/demo.tape
	@echo "Next: publish .github/demo.gif to cloudcdn.pro as clients/jspassgen/v1/images/demo-<version>.gif"
	@echo "and point the README's demo image at https://cloudcdn.pro/jspassgen/v1/images/demo-<version>.gif."


#
# Clean up tasks
#

# @HELP Run directory clean.
clean: clean-node clean-cov

# @HELP Run node_modules clean.
clean-node:
	@rm -rf node_modules

# @HELP Run coverage coverage.
clean-cov:
	@rm -rf coverage


#
# Testing tasks
#

# @HELP Unit test.
test:
	@echo
	@echo "Checking Unit tests..."
	npx c8 mocha


# @HELP Unit test coverage.
coverage:
	@echo
	@echo "Checking Test Coverage..."
	npx c8 mocha \"test/*.js\" \"./test/**/*.js\"

# @HELP Run eslint.
lint:
	@echo
	@echo "Running eslint..."
	npx eslint .

# @HELP Display the help menu.
help:
	@ echo
	@ echo '  Usage:'
	@ echo ''
	@ echo '    make <target> [flags...]'
	@ echo ''
	@ echo '  Targets:'
	@ echo ''
	@ awk '/^#/{ comment = substr($$0,3) } comment && /^[a-zA-Z][a-zA-Z0-9_-]+ ?:/{ print "   ", $$1, comment }' $(MAKEFILE_LIST) | column -t -s ':' | sort
	@ echo ''
	@ echo '  Flags:'
	@ echo ''
	@ awk '/^#/{ comment = substr($$0,3) } comment && /^[a-zA-Z][a-zA-Z0-9_-]+ ?\?=/{ print "   ", $$1, $$2, comment }' $(MAKEFILE_LIST) | column -t -s '?=' | sort
	@ echo ''


.PHONY: build clean clean-cov clean-node coverage demo help install install-deps lint publish run run-base64 run-memorable run-strong test update-deps
