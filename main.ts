// The Funniest One-Line Excuse for Falling Asleep in a Meeting
// A tiny zero-dependency Node program that writes one clean, funny
// excuse line (at most 160 characters) to entry.txt in the output dir.

import { mkdirSync, writeFileSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

// The excuse, blurted the moment the sleeper's forehead hits the table:
// the thud is reframed as a vote, and the vote is for escaping before
// the dreaded "circle back" can be uttered.
const LINE =
  'Sorry, that thud was me voting with my forehead — I second whatever gets us out of here before someone says "circle back."';

// Safety guard: refuse to emit anything that breaks the contest cap,
// contains a newline, or is empty, so a future edit cannot silently
// produce an invalid entry.
function validate(line: string): string {
  const trimmed = line.trim();
  if (trimmed.length === 0) {
    throw new Error("entry line must not be empty");
  }
  if (trimmed.length > 160) {
    throw new Error(`entry line is ${trimmed.length} chars, over the 160 cap`);
  }
  if (/[\r\n]/.test(trimmed)) {
    throw new Error("entry line must be a single line");
  }
  return trimmed;
}

// Resolve where the grader expects the artifact. In the grader sandbox
// MAKEFUN_OUTPUT_DIR points at a writable mount while the program dir
// itself is read-only, so that variable must win; locally we fall back
// to an output/ folder next to this file.
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv && fromEnv.trim().length > 0) {
    return fromEnv;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  return join(here, "output");
}

function main(): void {
  const line = validate(LINE);
  const dir = outputDir();

  // Create the output directory if needed. Never remove or chmod the
  // directory itself: the grader owns it and may mount it specially.
  mkdirSync(dir, { recursive: true });

  // Write exactly one line plus a trailing newline, deterministically,
  // so repeated runs produce byte-identical output.
  const target = join(dir, "entry.txt");
  writeFileSync(target, line + "\n", "utf8");
  chmodSync(target, 0o644);

  console.log(`wrote ${target} (${line.length}/160 chars)`);
  console.log(line);
}

main();
