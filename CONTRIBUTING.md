# Contributing to JavaScript Password Generator

JavaScript Password Generator welcomes community contributions.

## Ways to Contribute

### 🐛 Report Bugs
Found a bug? [Create an issue](https://github.com/sebastienrousseau/jspassgen/issues/new/choose) with:
- Clear, descriptive title
- Steps to reproduce the issue
- Expected vs actual behavior
- Environment details (Node.js version, OS)
- Code samples if applicable

### 💡 Suggest Features
[Open a feature request](https://github.com/sebastienrousseau/jspassgen/issues/new/choose) with:
- Clear description of the proposed feature
- Use cases and benefits
- Implementation considerations

### 📝 Improve Documentation
- Fix typos or unclear explanations
- Add examples for complex use cases
- Improve API documentation
- Update installation guides

### 🔧 Submit Code Changes

## Development Setup

### Prerequisites
- Node.js >= 22.0.0
- Git

### Setup Steps
```bash
# 1. Fork the repository on GitHub
# 2. Clone your fork
git clone https://github.com/YOUR-USERNAME/jspassgen.git
cd jspassgen

# 3. Install dependencies
npm install

# 4. Create a feature branch
git checkout -b feature/your-feature-name

# 5. Make your changes
# Edit files in src/ directory only (dist/ is auto-generated)

# 6. Test your changes
npm test
npm run lint

# 7. Build to verify everything works
npm run build
```

## Code Guidelines

### Style Requirements
- Follow existing code style (ESLint configuration provided)
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Write tests for new features

### Testing
- Write tests for new features
- Ensure existing tests pass
- Run `npm test` before submitting

### Security Considerations
- Use cryptographically secure randomness (`crypto` module)
- Validate all inputs
- Follow secure coding practices

## Pull Request Process

### Before Submitting
- [ ] Tests pass (`npm test`)
- [ ] Linting passes (`npm run lint`)
- [ ] Build succeeds (`npm run build`)
- [ ] Documentation updated (if applicable)
- [ ] CHANGELOG updated (if applicable)
- [ ] Every commit is signed off (`git commit -s`), certifying the
  [Developer Certificate of Origin](https://developercertificate.org/)

### PR Requirements
1. **Clear title**: Describe what the PR does
2. **Detailed description**: Explain the changes and why they're needed
3. **Link related issues**: Reference any related GitHub issues
4. **Small, focused changes**: Keep PRs focused on a single concern

### Review Process
1. Automated checks run (tests, linting, security)
2. Code review by maintainers
3. Feedback incorporated
4. Final approval and merge

### What a reviewer checks
A reviewer approves a pull request only when every item below holds:

- **Tests**: new or changed behaviour has a test that fails without the
  change; `npm test`, `npm run test:core`, `npm run test:web` and
  `npm run test:parity` pass.
- **CSPRNG only**: every random draw goes through the
  `RandomGeneratorPort` (Node.js `crypto.randomInt` and `randomBytes`,
  Web Crypto `getRandomValues` with rejection sampling). No
  `Math.random()`, no modulo of raw bytes, and no fallback when no
  CSPRNG is available.
- **Entropy accounting**: the bits and strength reported for a result
  match how it was generated. A change to a generator updates its
  entropy calculation; a change to the order of random draws
  regenerates the conformance kit (`npm run conformance:generate`) and
  is a breaking change for the SDK ports (ADR 0001).
- **No new dependency**: `package.json` and `package-lock.json` gain
  no package without the maintainer's approval of it by name, and
  `packages/core` stays free of dependencies and platform imports
  (`npm run verify:core`).
- **Docs and changelog**: a user-visible change updates the README or
  `docs/` and adds an entry under `[Unreleased]` in `CHANGELOG.md`.
- **Security implications**: the change is weighed against the
  [assurance case](https://github.com/sebastienrousseau/jspassgen/blob/main/docs/ASSURANCE_CASE.md):
  what input it parses, what it logs, stores or copies, and whether a
  secret can leave the machine. The pull request description calls out
  anything security-relevant.
- **Complexity ceilings**: each function written or changed stays
  within cyclomatic complexity 10, cognitive complexity 15, Halstead
  difficulty 30 and 60 lines, and each file within 500 lines; a
  function already over a ceiling is not made worse.
- **Sign-off**: every commit carries `Signed-off-by:` (`git commit -s`).

## Project Structure

```
jspassgen/
├── packages/core/        # Zero-dependency core: generators, entropy, ports
│   ├── src/
│   └── test/
├── src/
│   ├── adapters/         # Node.js and web implementations of the ports
│   ├── bin/              # jspassgen command
│   ├── cli/              # CLI controller, clipboard, onboarding
│   ├── dictionaries/     # EFF Diceware word list
│   ├── presenters/
│   ├── services/
│   ├── ui/               # Terminal UI and the web demo (ui/web)
│   ├── utils/
│   └── workers/          # Web Worker pool for bulk generation
├── conformance/          # Conformance kit for the SDK ports
├── test/                 # Tests
├── docs/                 # Documentation and ADRs
└── .github/              # Workflows and templates
```

### File Naming
- Use kebab-case for files: `strong-password.js`
- Match test files to source: `strong-password.test.js`

## Community Guidelines

### Code of Conduct
Please read our [Code of Conduct](./.github/CODE-OF-CONDUCT.md). This project maintains a welcoming and inclusive environment.

### Communication
- Be respectful and constructive
- Ask questions if anything is unclear
- Help others when you can
- Stay focused on the issue at hand

## Recognition

Contributors are recognized in:
- GitHub contributors list
- Release notes for significant contributions
- Project documentation

## Questions?

- 💬 [GitHub Issues](https://github.com/sebastienrousseau/jspassgen/issues) for questions
- 🐛 [GitHub Issues](https://github.com/sebastienrousseau/jspassgen/issues) for bugs
- 📧 Contact: sebastienrousseau@users.noreply.github.com

Thank you for contributing to making JavaScript Password Generator better!

---

**Designed by Sebastien Rousseau - Engineered with Euxis**
