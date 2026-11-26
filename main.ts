// make.fun — "Funniest Sign on a Haunted Server Room Door"
// One-line door sign, at most 120 characters. This script invents a
// shortlist of original signs, ranks them with the judge's rubric
// (on-subject first, then the laugh, then sign-likeness, freshness and
// polish), and writes the winning line to entry.txt and /output/entry.txt.
// Run it with: node main.ts

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CHAR_LIMIT = 120;

type Grades = {
  doorSign: number; // reads as a sign taped to a haunted server room door
  laugh: number; // a tired sysadmin laughs at 3am, no second read needed
  punchy: number; // short, sharp, readable at a glance
  freshHaunt: number; // the haunting is specific and new, not a stock ghost
  cleanRead: number; // in limit, clean aloud, zero filler
};

type SignEntry = {
  text: string;
  grades: Grades;
};

const scriptDir = dirname(fileURLToPath(import.meta.url));

// Original lines, written for this bounty only.
const SHORTLIST: SignEntry[] = [
  {
    text: "PLEASE DO NOT FEED THE GHOST IN RACK 4. He already ate the backup tapes.",
    grades: { doorSign: 9, laugh: 8, punchy: 9, freshHaunt: 8, cleanRead: 8 },
  },
  {
    text: "HAUNTED: the last sysadmin died on call and still approves your change requests.",
    grades: { doorSign: 10, laugh: 9, punchy: 9, freshHaunt: 9, cleanRead: 9 },
  },
  {
    text: "NO EXORCISMS DURING BUSINESS HOURS. THE GHOST HAS A CHANGE FREEZE TOO.",
    grades: { doorSign: 8, laugh: 7, punchy: 8, freshHaunt: 7, cleanRead: 8 },
  },
  {
    text: "DO NOT REBOOT THE GHOST. He has been up since 1997 and he is very tired.",
    grades: { doorSign: 9, laugh: 8, punchy: 9, freshHaunt: 7, cleanRead: 9 },
  },
  {
    text: "KNOCK FIRST — the ghost in rack 7 files the tickets now, and he never closes one.",
    grades: { doorSign: 9, laugh: 8, punchy: 8, freshHaunt: 8, cleanRead: 8 },
  },
  {
    text: "WARNING: this server room is haunted. The ghost only unplugs the printer.",
    grades: { doorSign: 9, laugh: 7, punchy: 9, freshHaunt: 6, cleanRead: 9 },
  },
  {
    text: "IF THE RACKS BEEP AT 3AM IT IS NOT AN ALERT. IT IS GARY. SAY HI TO GARY.",
    grades: { doorSign: 8, laugh: 7, punchy: 8, freshHaunt: 7, cleanRead: 7 },
  },
  {
    text: "The ghost in the cold aisle just watches the blinking lights. Please let him.",
    grades: { doorSign: 8, laugh: 6, punchy: 7, freshHaunt: 7, cleanRead: 8 },
  },
  {
    text: "THE GHOST MOVED THE STAGING SERVER AGAIN. DO NOT ASK WHERE PROD WENT.",
    grades: { doorSign: 7, laugh: 7, punchy: 7, freshHaunt: 6, cleanRead: 7 },
  },
  {
    text: "THIS ROOM IS HAUNTED BY A SPIRIT WHO ONLY POSSESSES THE COFFEE MACHINE.",
    grades: { doorSign: 7, laugh: 6, punchy: 8, freshHaunt: 5, cleanRead: 8 },
  },
];

// Judge's priorities, in order: the sign must be on-subject, then funny,
// then punchy, then fresh, then clean. Weights encode that order.
function rubricTotal(g: Grades): number {
  return g.doorSign * 3 + g.laugh * 3 + g.punchy * 2 + g.freshHaunt * 2 + g.cleanRead;
}

function rankSigns(entries: SignEntry[]): Array<SignEntry & { total: number }> {
  return entries
    .map((entry) => ({ ...entry, total: rubricTotal(entry.grades) }))
    .sort((a, b) => b.total - a.total || a.text.length - b.text.length);
}

function checkSign(text: string): string {
  const line = text.trim();
  if (line.length === 0) throw new Error("sign is empty");
  if (line.length > CHAR_LIMIT) {
    throw new Error(`sign is ${line.length} characters, over the ${CHAR_LIMIT} limit`);
  }
  if (/\r|\n/.test(line)) throw new Error("sign must be exactly one line");
  return line;
}

function main(): void {
  const ranked = rankSigns(SHORTLIST);
  for (const entry of ranked) {
    console.log(`${String(entry.total).padStart(3)}  ${entry.text}`);
  }
  const winner = checkSign(ranked[0].text);
  const payload = `${winner}\n`;
  writeFileSync(join(scriptDir, "entry.txt"), payload, "utf8");
  mkdirSync("/output", { recursive: true });
  writeFileSync(join("/output", "entry.txt"), payload, "utf8");
  console.log("---");
  console.log(`chosen (${winner.length} chars): ${winner}`);
}

main();
