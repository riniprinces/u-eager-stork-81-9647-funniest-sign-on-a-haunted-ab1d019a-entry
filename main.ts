// Door-sign entry for the make.fun bounty
// "Funniest Sign on a Haunted Server Room Door".
//
// How it works: ten original one-line signs are drafted below, each
// graded on five axes — sign-likeness, humour, punch, originality of
// the haunting, and cleanliness. The highest total wins and is saved
// as the entry. A sign must be a single line of at most 120 chars.
//
// Write order is deliberate. The sandbox mounts the repo read-only
// and collects /output/entry.txt, so the graded file is produced
// before anything else touches the repo. The local copy beside this
// script is a convenience mirror: it is written last, wrapped so a
// read-only filesystem can never abort the run.
//
// Usage: node main.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const LIMIT = 120;
const GRADED_DIR = "/output";

type Marks = {
  onDoor: number; // believable as a sign on a haunted server room door
  laugh: number; // lands for a sleep-deprived sysadmin at 3am
  punch: number; // brief, sharp, readable in one glance
  novelty: number; // a haunting with a specific twist, not a generic ghost
  polish: number; // inside the limit, reads clean, nothing wasted
};

type Draft = {
  text: string;
  marks: Marks;
};

const folder = dirname(fileURLToPath(import.meta.url));

// Ten original signs, written for this bounty only.
const DRAFTS: Draft[] = [
  {
    text: "PLEASE DO NOT FEED THE GHOST IN RACK 4. He already ate the backup tapes.",
    marks: { onDoor: 9, laugh: 8, punch: 9, novelty: 8, polish: 8 },
  },
  {
    text: "HAUNTED: the last sysadmin died on call and still approves your change requests.",
    marks: { onDoor: 10, laugh: 9, punch: 9, novelty: 9, polish: 9 },
  },
  {
    text: "NO EXORCISMS DURING BUSINESS HOURS. THE GHOST HAS A CHANGE FREEZE TOO.",
    marks: { onDoor: 8, laugh: 7, punch: 8, novelty: 7, polish: 8 },
  },
  {
    text: "DO NOT REBOOT THE GHOST. He has been up since 1997 and he is very tired.",
    marks: { onDoor: 9, laugh: 8, punch: 9, novelty: 7, polish: 9 },
  },
  {
    text: "KNOCK FIRST — the ghost in rack 7 files the tickets now, and he never closes one.",
    marks: { onDoor: 9, laugh: 8, punch: 8, novelty: 8, polish: 8 },
  },
  {
    text: "WARNING: this server room is haunted. The ghost only unplugs the printer.",
    marks: { onDoor: 9, laugh: 7, punch: 9, novelty: 6, polish: 9 },
  },
  {
    text: "IF THE RACKS BEEP AT 3AM IT IS NOT AN ALERT. IT IS GARY. SAY HI TO GARY.",
    marks: { onDoor: 8, laugh: 7, punch: 8, novelty: 7, polish: 7 },
  },
  {
    text: "The ghost in the cold aisle just watches the blinking lights. Please let him.",
    marks: { onDoor: 8, laugh: 6, punch: 7, novelty: 7, polish: 8 },
  },
  {
    text: "THE GHOST MOVED THE STAGING SERVER AGAIN. DO NOT ASK WHERE PROD WENT.",
    marks: { onDoor: 7, laugh: 7, punch: 7, novelty: 6, polish: 7 },
  },
  {
    text: "THIS ROOM IS HAUNTED BY A SPIRIT WHO ONLY POSSESSES THE COFFEE MACHINE.",
    marks: { onDoor: 7, laugh: 6, punch: 8, novelty: 5, polish: 8 },
  },
];

// On-subject and funny matter most, then punch and novelty, then polish.
function totalMarks(m: Marks): number {
  return m.onDoor * 3 + m.laugh * 3 + m.punch * 2 + m.novelty * 2 + m.polish;
}

function rankedDrafts(drafts: Draft[]): Array<Draft & { total: number }> {
  const scored = drafts.map((d) => ({ ...d, total: totalMarks(d.marks) }));
  scored.sort((a, b) => b.total - a.total || a.text.length - b.text.length);
  return scored;
}

function checkLine(raw: string): string {
  const line = raw.trim();
  if (!line) throw new Error("sign is empty");
  if (line.length > LIMIT) {
    throw new Error(`sign is ${line.length} characters, over the ${LIMIT} limit`);
  }
  if (/[\r\n]/.test(line)) throw new Error("sign must be exactly one line");
  return line;
}

function main(): void {
  const ranked = rankedDrafts(DRAFTS);
  for (const d of ranked) {
    console.log(`${String(d.total).padStart(3)}  ${d.text}`);
  }

  const winner = checkLine(ranked[0].text);
  const out = `${winner}\n`;

  // 1. Graded output first: create /output and write the entry there.
  mkdirSync(GRADED_DIR, { recursive: true });
  writeFileSync(join(GRADED_DIR, "entry.txt"), out, "utf8");

  // 2. Local mirror last, best effort. The repo is read-only in the
  // grading sandbox, so this write is expected to fail there — the
  // try/catch keeps that failure from ever aborting the program.
  try {
    writeFileSync(join(folder, "entry.txt"), out, "utf8");
  } catch {
    // Read-only repo in the sandbox; the graded output is already saved.
  }

  console.log("---");
  console.log(`chosen (${winner.length} chars): ${winner}`);
}

main();
