# phash-prompts

Stable content hashes for prompt files. Normalize first, hash second, so a reworded
sentence changes the digest and a reflowed one does not.

```
git clone https://github.com/ikavl3/phash-prompts
cd phash-prompts
node --experimental-strip-types src/cli.ts prompts/*.md
```

```
9c1f0ab34d22  prompts/classify.md
3f2a91c0d4b1  prompts/summarize.md
b70de5512ac9  prompts/translate.md
```

## What gets normalized

Before hashing, each file is rewritten in memory:

1. CRLF becomes LF.
2. A leading `---` front matter block is dropped.
3. Trailing spaces and tabs are removed from every line.
4. Runs of three or more newlines collapse to one blank line.
5. Leading and trailing blank lines are trimmed.

The digest is then taken over that exact text, so two machines agree as long as
they run the same algorithm.

## Options

| flag | default | meaning |
| --- | --- | --- |
| `--algo` | `sha256` | one of `sha256`, `sha1`, `md5` |
| `--length` | `12` | hex prefix length, 4 to 64 |
| `--json` | off | one JSON object per line |
| `--flatten` | off | collapse all whitespace runs before hashing |

Directories are expanded one level deep and only `*.md` files are picked up.
Results are sorted by path.

## Output

Default output is `<prefix>  <path>`. With `--json` each line carries the extra
fields used for diffing manifests:

```
{"path":"prompts/summarize.md","hash":"3f2a91c0d4b1","bytes":412,"lines":18}
```

## Exit codes

- `0` at least one file hashed
- `1` nothing matched the given paths
- `2` bad flags or no paths at all

## Layout

```
src/normalize.ts   text cleanup and fingerprinting
src/hash.ts        digest helpers and row rendering
src/cli.ts         argument parsing, file walk, output
tests/hash.test.ts node:test coverage
```

## Development

```
npm test
node --experimental-strip-types --check src/cli.ts
```

No dependencies. Node 22 with type stripping is the only requirement. Hashes are
content-only: file names never feed the digest, so renaming a prompt keeps it.
