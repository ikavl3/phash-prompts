export interface NormalizeOptions {
  frontMatter: boolean;
  collapseBlank: boolean;
  trimLines: boolean;
}

export const defaultOptions: NormalizeOptions = {
  frontMatter: true,
  collapseBlank: true,
  trimLines: true,
};

export interface SplitResult {
  meta: string;
  body: string;
}

const NEWLINE = /\r\n?/g;
const TRAILING = /[ \t]+$/;
const BLANK_RUN = /\n{3,}/g;

export function splitFrontMatter(raw: string): SplitResult {
  const text = raw.replace(NEWLINE, "\n");
  if (!text.startsWith("---\n")) return { meta: "", body: text };
  const end = text.indexOf("\n---\n", 3);
  if (end === -1) return { meta: "", body: text };
  return { meta: text.slice(4, end), body: text.slice(end + 5) };
}

export function trimLines(body: string): string {
  return body
    .split("\n")
    .map((line) => line.replace(TRAILING, ""))
    .join("\n");
}

export function collapseBlankLines(body: string): string {
  return body.replace(BLANK_RUN, "\n\n");
}

export function trimEdges(body: string): string {
  return body.replace(/^\n+/, "").replace(/\n+$/, "");
}

export function normalize(raw: string, options: NormalizeOptions = defaultOptions): string {
  const parts = options.frontMatter ? splitFrontMatter(raw) : { meta: "", body: raw };
  let body = parts.body.replace(NEWLINE, "\n");
  if (options.trimLines) body = trimLines(body);
  if (options.collapseBlank) body = collapseBlankLines(body);
  return trimEdges(body);
}

export function fingerprint(body: string): string {
  return body
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\s+/g, " ")
    .trim();
}

export function lineCount(body: string): number {
  if (body.length === 0) return 0;
  return body.split("\n").length;
}
