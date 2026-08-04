import { createHash } from "node:crypto";

export type Algo = "sha256" | "sha1" | "md5";

export const ALGOS: Algo[] = ["sha256", "sha1", "md5"];

export const MIN_PREFIX = 4;
export const MAX_PREFIX = 64;

export function isAlgo(value: string): value is Algo {
  return (ALGOS as string[]).includes(value);
}

export function digest(body: string, algo: Algo = "sha256"): string {
  return createHash(algo).update(body, "utf8").digest("hex");
}

export function checkPrefixLength(length: number): number {
  if (!Number.isInteger(length) || length < MIN_PREFIX || length > MAX_PREFIX) {
    throw new RangeError(`prefix length must be ${MIN_PREFIX}..${MAX_PREFIX}`);
  }
  return length;
}

export function shortDigest(body: string, algo: Algo = "sha256", length = 12): string {
  return digest(body, algo).slice(0, checkPrefixLength(length));
}

export interface HashRow {
  path: string;
  hash: string;
  bytes: number;
  lines: number;
}

export function renderRow(row: HashRow): string {
  return `${row.hash}  ${row.path}`;
}

export function renderJson(row: HashRow): string {
  return JSON.stringify({ path: row.path, hash: row.hash, bytes: row.bytes, lines: row.lines });
}
