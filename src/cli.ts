import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { defaultOptions, fingerprint, lineCount, normalize } from "./normalize.ts";
import { digest, isAlgo, renderJson, renderRow } from "./hash.ts";
import type { HashRow } from "./hash.ts";
import type { Algo } from "./hash.ts";

export interface Options {
  algo: Algo;
  length: number;
  json: boolean;
  flatten: boolean;
  paths: string[];
}

export const USAGE = [
  "usage: phash [--algo sha256|sha1|md5] [--length N] [--json] [--flatten] <path...>",
  "",
  "  --algo     hash algorithm, default sha256",
  "  --length   hex prefix length, default 12",
  "  --json     emit newline-delimited JSON",
  "  --flatten  collapse whitespace runs before hashing",
].join("\n");

export function parseArgs(argv: string[]): Options {
  const options: Options = { algo: "sha256", length: 12, json: false, flatten: false, paths: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--json") {
      options.json = true;
    } else if (arg === "--flatten") {
      options.flatten = true;
    } else if (arg === "--algo") {
      const value = argv[i + 1] ?? "";
      if (!isAlgo(value)) throw new Error(`unknown algorithm: ${value}`);
      options.algo = value;
      i += 1;
    } else if (arg === "--length") {
      const value = Number(argv[i + 1]);
      if (!Number.isInteger(value) || value < 4 || value > 64) {
        throw new Error(`bad length: ${argv[i + 1]}`);
      }
      options.length = value;
      i += 1;
    } else if (arg.startsWith("-")) {
      throw new Error(`unknown flag: ${arg}`);
    } else {
      options.paths.push(arg);
    }
  }
  return options;
}

export function collectFiles(paths: string[]): string[] {
  const out: string[] = [];
  for (const path of paths) {
    if (statSync(path).isDirectory()) {
      for (const entry of readdirSync(path, { withFileTypes: true })) {
        if (entry.isFile() && entry.name.endsWith(".md")) out.push(join(path, entry.name));
      }
    } else {
      out.push(path);
    }
  }
  return out.sort();
}

export function hashFile(path: string, options: Options): HashRow {
  const body = normalize(readFileSync(path, "utf8"), defaultOptions);
  const target = options.flatten ? fingerprint(body) : body;
  return {
    path,
    hash: digest(target, options.algo).slice(0, options.length),
    bytes: Buffer.byteLength(body, "utf8"),
    lines: lineCount(body),
  };
}

export function main(argv: string[]): number {
  let options: Options;
  try {
    options = parseArgs(argv);
  } catch (error) {
    process.stderr.write(`${(error as Error).message}\n\n${USAGE}\n`);
    return 2;
  }
  if (options.paths.length === 0) {
    process.stderr.write(`${USAGE}\n`);
    return 2;
  }
  const files = collectFiles(options.paths);
  for (const file of files) {
    const row = hashFile(file, options);
    process.stdout.write(`${options.json ? renderJson(row) : renderRow(row)}\n`);
  }
  return files.length === 0 ? 1 : 0;
}

if (process.argv[1] && process.argv[1].endsWith("cli.ts")) {
  process.exitCode = main(process.argv.slice(2));
}
