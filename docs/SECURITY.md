# Security Documentation

How strong jspassgen's passwords are, how it counts that strength, and
how to use them safely. For reporting a vulnerability, see the
[security policy](../SECURITY.md); for why the design meets its security
requirements, see the [assurance case](ASSURANCE_CASE.md).

## Where the randomness comes from

Every character and word is chosen with the platform CSPRNG:

- Node.js: `crypto.randomInt`, which is free of modulo bias.
- Browsers and Web Workers: `crypto.getRandomValues`, with rejection
  sampling so every choice is uniform.

`Math.random` is never used. jspassgen implements no cryptographic
primitive of its own and derives no keys.

## How entropy is counted

The entropy jspassgen reports is the entropy of the generation process:
the number of equally likely outcomes, in bits. It depends on the type,
the length and the number of chunks or words, never on which characters
happen to appear in one result.

| Type                | Alphabet                     | Bits per unit         |
| :------------------ | :--------------------------- | :-------------------- |
| `strong`, `base64`  | 64-character base64 alphabet | 6 per character       |
| `quantum-resistant` | 64-character base64 alphabet | 6 per character       |
| `memorable`         | EFF large word list          | about 12.9 per word   |
| `diceware`          | EFF large word list          | about 12.9 per word   |

Measured with the CLI (`--format json`) for 0.0.26:

| Settings                                | Entropy  | Label     |
| :-------------------------------------- | :------- | :-------- |
| `strong`, 16 characters, 1 chunk        | 96 bits  | strong    |
| `strong`, 16 characters, 3 chunks       | 288 bits | maximum   |
| `strong`, 32 characters, 1 chunk        | 192 bits | maximum   |
| `quantum-resistant`, 43 characters      | 258 bits | maximum   |
| `memorable`, 4 words                    | 52 bits  | medium    |
| `diceware`, 6 words                     | 78 bits  | medium    |
| `pronounceable`, 12 characters, 3 chunks | 40 bits  | weak      |

Labels: below 50 bits `weak`, from 50 `medium`, from 80 `strong`, from
128 `maximum`.

## The quantum preset

`-p quantum` generates one 43-character `quantum-resistant` password,
258 bits. Grover's algorithm at most halves the bits of a brute-force
search, which leaves about 129 bits. Below 43 characters the CLI warns
that the password falls short of 256 bits.

jspassgen does not implement post-quantum cryptography: the name refers
only to the size of the search space.

## Using the passwords safely

- Choose at least 80 bits for an account password and 128 bits for a
  secret that can be attacked offline.
- Store passwords in a password manager. A service that stores them
  should hash them with a password hashing function such as Argon2id,
  scrypt or bcrypt; jspassgen does not do this.
- Prefer `--clipboard`, which clears the clipboard after 45 seconds, to
  copying from the terminal, and avoid putting passwords on a shell
  command line, where they can land in shell history.

## What jspassgen does not do

- It does not store, log or transmit the passwords it generates.
- It makes no network requests to generate a password.
- It does not hash, encrypt or derive keys from passwords, except that
  `--clipboard` hands a salted scrypt fingerprint, never the password,
  to the process that later clears the clipboard, so it can recognise
  the copied text.
