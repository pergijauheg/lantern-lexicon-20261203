// Lantern Lexicon — the hand-in script.
//
// This is the entrypoint the bounty runs: it gathers the finished game and
// its screenshots into one output folder and asks the house dossier library
// to describe that folder. The grader then re-builds the same description
// from the same files and compares the two byte for byte, so this script
// must not add, drop or rename anything on the way — it mirrors the two
// folders exactly and lets the library do the describing.
//
// Run it from anywhere; it finds the repository from its own location:
//   MAKEFUN_OUTPUT_DIR=/tmp/out-test node main.ts
// Without that variable it writes to /output, which is where the grader
// looks. It needs nothing installed: node plus the standard library only.

import { buildDossier } from "./vendor/makefun-game.ts";
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// The house gate's limits for this bounty (best-game-01's gate.json):
// at most 160 KiB of source text in the dossier, at most 4 screenshots of
// at most 256 KiB each, and a game tree of at most 993 entries / 48 MiB.
const DOSSIER_LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
};

// The dossier the gate accepts is at most 1.5 MiB.
const DOSSIER_MAX_BYTES = 1572864;

// The two folders this script mirrors into the output folder.
const HANDED_IN = ["game", "screenshots"] as const;

/** The repository root: the folder holding this script. */
function repoRoot(): string {
  return dirname(fileURLToPath(import.meta.url));
}

/** Where the hand-in goes: the environment's folder, or /output. */
function outputDir(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv !== undefined && fromEnv !== "") return resolve(fromEnv);
  return "/output";
}

/**
 * Copy a folder tree exactly: every plain file copied byte for byte, every
 * subfolder recreated. A symbolic link or anything stranger stops the run,
 * because the gate refuses those in game/ anyway. Returns how many files
 * were copied.
 */
function mirrorDir(source: string, target: string): number {
  let copied = 0;
  mkdirSync(target, { recursive: true });
  for (const entry of readdirSync(source, { withFileTypes: true })) {
    const from = join(source, entry.name);
    const to = join(target, entry.name);
    if (entry.isDirectory()) {
      copied += mirrorDir(from, to);
    } else if (entry.isFile()) {
      copyFileSync(from, to);
      copied += 1;
    } else {
      throw new Error(`cannot hand in ${from}: not a plain file or folder`);
    }
  }
  return copied;
}

/** Empty a folder (or make it) so no stale file from an earlier run stays. */
function emptyDir(dir: string): void {
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
}

/** Mirror game/ and screenshots/ out, then write the dossier beside them. */
function handIn(): void {
  const root = repoRoot();
  const out = outputDir();
  if (resolve(out) === resolve(root)) {
    throw new Error("the output folder must not be the repository itself");
  }
  if (resolve(out).startsWith(`${resolve(root)}/`)) {
    throw new Error("the output folder must not sit inside the repository");
  }

  for (const name of HANDED_IN) {
    const folder = join(root, name);
    if (!statSync(folder, { throwIfNoEntry: false })?.isDirectory()) {
      throw new Error(`missing folder to hand in: ${folder}`);
    }
  }

  emptyDir(out);
  let files = 0;
  for (const name of HANDED_IN) {
    files += mirrorDir(join(root, name), join(out, name));
  }

  const dossier = buildDossier(out, DOSSIER_LIMITS);
  if (dossier.length > DOSSIER_MAX_BYTES) {
    throw new Error(`dossier.json is ${dossier.length} bytes, over the ${DOSSIER_MAX_BYTES} the gate accepts`);
  }
  writeFileSync(join(out, "dossier.json"), dossier);

  console.log(`handed in ${files} files to ${out}`);
  console.log(`dossier.json: ${dossier.length} bytes`);
}

handIn();
