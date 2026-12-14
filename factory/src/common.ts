// Shared plumbing for factory/bin/job, gate and route.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

export type Model = string;

export interface Config {
  concurrency: number;
  max_rounds: number;
  base_branch: string;
  merge_method: "merge" | "squash" | "rebase";
  labels: { queue: string; needs_info: string; needs_human: string };
  routing: Record<string, Record<string, Model>>;
  surface_reviewers: Record<string, Record<string, Model>>;
  protected_paths: string[];
  ports: { base: number; step: number };
  prices_usd_per_mtok: Record<string, Record<"input" | "output" | "cache_write_5m" | "cache_write_1h" | "cache_read", number>>;
}

export interface RunResult {
  code: number;
  stdout: string;
  stderr: string;
}

export type Runner = (cmd: string[], opts?: { cwd?: string; input?: string }) => RunResult;

export const realRunner: Runner = (cmd, opts = {}) => {
  try {
    const p = Bun.spawnSync(cmd, {
      cwd: opts.cwd,
      stdin: opts.input === undefined ? "ignore" : Buffer.from(opts.input),
      stdout: "pipe",
      stderr: "pipe",
    });
    return { code: p.exitCode ?? 1, stdout: p.stdout.toString(), stderr: p.stderr.toString() };
  } catch (e) {
    return { code: 127, stdout: "", stderr: String(e) };
  }
};

/** A refused move or a failed command; the CLI prints it and exits non-zero. */
export class Refused extends Error {}

export function require_(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Refused(msg);
}

/** The main checkout: factory/src/../.. */
export const REPO = resolve(import.meta.dir, "../..");

export function loadConfig(factory: string): Config {
  return JSON.parse(readFileSync(`${factory}/config.json`, "utf8"));
}

export function firstLine(path: string): string | null {
  return existsSync(path) ? readFileSync(path, "utf8").split("\n", 1)[0]!.trim() : null;
}

/** KEY: value lines at the top of an agent's file, up to the first blank line. */
export function header(path: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    if (!line.trim()) break;
    const i = line.indexOf(":");
    const key = i < 0 ? line : line.slice(0, i);
    fields[key.trim().toUpperCase()] = i < 0 ? "" : line.slice(i + 1).trim();
  }
  return fields;
}

/** Body of a `## heading` section, or null. */
export function section(path: string, heading: string): string | null {
  const lines = readFileSync(path, "utf8").split("\n");
  const start = lines.indexOf(`## ${heading}`);
  if (start < 0) return null;
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((l) => l.startsWith("## "));
  return (end < 0 ? rest : rest.slice(0, end)).join("\n").trim();
}

/** Everything after the first line, trimmed. */
export function afterFirstLine(text: string): string {
  const i = text.indexOf("\n");
  return i < 0 ? "" : text.slice(i + 1).trim();
}

/** Python's fnmatch.fnmatchcase: `*` matches anything, `/` included. */
export function fnmatch(name: string, pattern: string): boolean {
  let re = "";
  for (let i = 0; i < pattern.length; i++) {
    const c = pattern[i]!;
    if (c === "*") re += ".*";
    else if (c === "?") re += ".";
    else if (c === "[") {
      const close = pattern.indexOf("]", i + 2);
      if (close < 0) {
        re += "\\[";
        continue;
      }
      let body = pattern.slice(i + 1, close).replace(/\\/g, "\\\\");
      if (body.startsWith("!")) body = "^" + body.slice(1);
      re += `[${body}]`;
      i = close;
    } else re += c.replace(/[.+^${}()|\\\]]/g, "\\$&");
  }
  return new RegExp(`^${re}$`, "s").test(name);
}
