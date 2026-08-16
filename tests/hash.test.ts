import test from "node:test";
import assert from "node:assert/strict";
import {
  collapseBlankLines,
  fingerprint,
  lineCount,
  normalize,
  splitFrontMatter,
  trimEdges,
  trimLines,
} from "../src/normalize.ts";
import { digest, isAlgo, shortDigest } from "../src/hash.ts";
import { collectFiles, hashFile, main, parseArgs } from "../src/cli.ts";

test("front matter is split from the body", () => {
  const parts = splitFrontMatter("---\ntags: a\n---\nbody text\n");
  assert.equal(parts.meta, "tags: a");
  assert.equal(parts.body, "body text\n");
});

test("missing front matter leaves the body intact", () => {
  const parts = splitFrontMatter("plain body\n");
  assert.equal(parts.meta, "");
  assert.equal(parts.body, "plain body\n");
});

test("unterminated front matter is not stripped", () => {
  const parts = splitFrontMatter("---\ntags: a\nbody\n");
  assert.equal(parts.meta, "");
});

test("crlf input normalizes to lf", () => {
  assert.equal(normalize("a\r\nb\r\n"), "a\nb");
});

test("trailing spaces are removed per line", () => {
  assert.equal(trimLines("one   \ntwo\t\n"), "one\ntwo\n");
});

test("blank runs collapse to a single gap", () => {
  assert.equal(collapseBlankLines("a\n\n\n\n b"), "a\n\n b");
});

test("edge newlines are trimmed", () => {
  assert.equal(trimEdges("\n\nbody\n\n"), "body");
});

test("normalization is stable across reflowed whitespace", () => {
  const a = normalize("---\ntags: x\n---\nHello   there\n\n\nworld\n");
  const b = normalize("Hello   there\r\n\r\nworld\r\n");
  assert.equal(digest(a), digest(b));
});

test("fingerprint ignores indentation changes", () => {
  assert.equal(fingerprint("  a\n\tb"), fingerprint("a\nb"));
});

test("line count handles empty bodies", () => {
  assert.equal(lineCount(""), 0);
  assert.equal(lineCount("a\nb"), 2);
});

test("algorithm guard rejects unknown names", () => {
  assert.equal(isAlgo("sha256"), true);
  assert.equal(isAlgo("sha512"), false);
});

test("short digest respects the prefix guard", () => {
  assert.equal(shortDigest("x", "sha256", 8).length, 8);
  assert.throws(() => shortDigest("x", "sha256", 2), RangeError);
});

test("parse args defaults", () => {
  const options = parseArgs(["prompts/a.md"]);
  assert.equal(options.algo, "sha256");
  assert.equal(options.length, 12);
  assert.deepEqual(options.paths, ["prompts/a.md"]);
});

test("parse args rejects unknown flags", () => {
  assert.throws(() => parseArgs(["--nope"]), /unknown flag/);
});

test("parse args rejects bad lengths", () => {
  assert.throws(() => parseArgs(["--length", "2"]), /bad length/);
});

test("missing paths exit with usage code", () => {
  assert.equal(main([]), 2);
});

test("collect files keeps only markdown", () => {
  const files = collectFiles(["src"]);
  assert.equal(files.length, 0);
});

test("hash file returns a fixed prefix", () => {
  const row = hashFile("README.md", parseArgs(["README.md", "--length", "10"]));
  assert.equal(row.hash.length, 10);
});
