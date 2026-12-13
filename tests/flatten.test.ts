import test from "node:test";
import assert from "node:assert/strict";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { hashFile, parseArgs } from "../src/cli.ts";

function fixture(body: string): string {
  const dir = mkdtempSync(join(tmpdir(), "phash-"));
  const file = join(dir, "prompt.md");
  writeFileSync(file, body, "utf8");
  return file;
}

test("flatten equalizes indentation", () => {
  const a = fixture("alpha\n  beta\n");
  const b = fixture("alpha beta\n");
  const flat = parseArgs([a, "--flatten"]);
  assert.equal(hashFile(a, flat).hash, hashFile(b, flat).hash);
});

test("default mode keeps indentation significant", () => {
  const a = fixture("alpha\n  beta\n");
  const b = fixture("alpha beta\n");
  const plain = parseArgs([a]);
  assert.notEqual(hashFile(a, plain).hash, hashFile(b, plain).hash);
});
