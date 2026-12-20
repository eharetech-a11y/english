#!/usr/bin/env node
/**
 * Validates /content before a build: run `npm run validate:content`.
 * Checks structure, exercise answers, duplicate ids and level/lesson consistency.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = path.join(process.cwd(), "content");
const LEVELS = ["a0-a1", "a2", "b1", "b2"];
const SKILLS = ["grammar", "vocabulary", "listening", "speaking", "reading", "writing", "shadowing"];
const ARABIC = /[\u0600-\u06FF]/;
const errors = [];
const warnings = [];

const read = (p) => JSON.parse(readFileSync(p, "utf8"));
const err = (where, msg) => errors.push(`✗ ${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`! ${where}: ${msg}`);

function checkExercise(where, ex, ids) {
  if (!ex.id) err(where, "exercise without id");
  else if (ids.has(ex.id)) err(where, `duplicate exercise id "${ex.id}"`);
  ids.add(ex.id);
  const w = `${where} [${ex.id}]`;
  if (!ex.prompt) err(w, "missing prompt");
  switch (ex.type) {
    case "mcq":
      if (!Array.isArray(ex.options) || ex.options.length < 2) err(w, "mcq needs 2+ options");
      else if (!(ex.answer >= 0 && ex.answer < ex.options.length)) err(w, `answer index ${ex.answer} out of range`);
      if (new Set(ex.options).size !== ex.options?.length) err(w, "duplicate options");
      break;
    case "fill":
      if ((ex.sentence.match(/___/g) ?? []).length !== 1) err(w, "sentence must contain exactly one ___");
      if (!ex.answers?.length) err(w, "fill needs answers");
      if (ex.bank && !ex.bank.some((b) => ex.answers.map((a) => a.toLowerCase()).includes(b.toLowerCase())))
        err(w, "word bank does not contain a correct answer");
      break;
    case "match": {
      const rights = ex.pairs?.map((p) => p.right) ?? [];
      const lefts = ex.pairs?.map((p) => p.left) ?? [];
      if (rights.length < 2) err(w, "match needs 2+ pairs");
      if (new Set(rights).size !== rights.length) err(w, "right-hand items must be unique");
      if (new Set(lefts).size !== lefts.length) err(w, "left-hand items must be unique");
      break;
    }
    case "order":
      if (!ex.sentence || ex.sentence.split(" ").length < 2) err(w, "order needs a sentence of 2+ words");
      break;
    default:
      err(w, `unknown exercise type "${ex.type}"`);
  }
}

function checkLesson(file, level, listed) {
  const where = path.relative(process.cwd(), file);
  let l;
  try {
    l = read(file);
  } catch (e) {
    return err(where, `invalid JSON: ${e.message}`);
  }
  const slug = path.basename(file, ".json");
  if (l.slug !== slug) err(where, `slug "${l.slug}" does not match file name`);
  if (l.level !== level) err(where, `level "${l.level}" should be "${level}"`);
  if (!listed.has(slug)) warn(where, "lesson is not listed in level.json (it won't appear in the level page)");
  for (const key of ["title", "description", "explanationLang", "objectives", "grammar", "vocabulary", "listening", "reading", "speaking", "shadowing", "writing", "practice", "test", "summary"]) {
    if (l[key] === undefined) err(where, `missing "${key}"`);
  }
  // Arabic is used only for A0–A1. Everything else must be English only.
  const expectedLang = level === "a0-a1" ? "ar" : "en";
  if (l.explanationLang !== expectedLang) err(where, `explanationLang should be "${expectedLang}" for ${level}`);
  if (expectedLang === "en" && ARABIC.test(JSON.stringify(l))) err(where, "contains Arabic text, but only A0–A1 may use Arabic");
  for (const s of l.skills ?? []) if (!SKILLS.includes(s)) err(where, `unknown skill "${s}"`);
  if ((l.vocabulary ?? []).length < 6) warn(where, "fewer than 6 vocabulary items");
  const words = new Set();
  for (const v of l.vocabulary ?? []) {
    if (words.has(v.word.toLowerCase())) err(where, `duplicate vocabulary word "${v.word}"`);
    words.add(v.word.toLowerCase());
    if (!v.example?.en) err(where, `vocabulary "${v.word}" needs an English example`);
    if (expectedLang === "ar" && (!v.ar || !v.example?.ar)) err(where, `vocabulary "${v.word}" needs an Arabic meaning and example translation`);
    if (expectedLang === "en" && !v.definition) err(where, `vocabulary "${v.word}" needs an English definition`);
  }
  if ((l.test ?? []).length < 5) warn(where, "end-of-lesson test has fewer than 5 items");
  const ids = new Set();
  for (const ex of l.practice ?? []) checkExercise(`${where} practice`, ex, ids);
  const testIds = new Set();
  for (const ex of l.test ?? []) checkExercise(`${where} test`, ex, testIds);
  const qIds = new Set();
  for (const ex of [...(l.listening?.questions ?? []), ...(l.reading?.questions ?? [])]) checkExercise(`${where} questions`, ex, qIds);
  // Unbalanced inline markup breaks rendering.
  const text = JSON.stringify(l);
  if ((text.match(/`/g) ?? []).length % 2) err(where, "odd number of ` characters (unclosed English chip)");
}

for (const level of LEVELS) {
  const dir = path.join(ROOT, "levels", level);
  const metaFile = path.join(dir, "level.json");
  if (!existsSync(metaFile)) {
    err(level, "missing level.json");
    continue;
  }
  const meta = read(metaFile);
  if (meta.id !== level) err(metaFile, `id should be "${level}"`);
  if (meta.weeklyPlan?.length !== 7) err(metaFile, "weeklyPlan must have 7 days");
  if (level !== "a0-a1" && ARABIC.test(JSON.stringify(meta))) err(metaFile, "contains Arabic text, but only A0–A1 may use Arabic");
  if ((level === "a0-a1") !== (meta.explanationLang === "ar")) err(metaFile, "explanationLang must be \"ar\" for a0-a1 and \"en\" otherwise");
  const listed = new Set(meta.units.flatMap((u) => u.lessons.map((x) => x.slug)));
  const lessonsDir = path.join(dir, "lessons");
  const files = existsSync(lessonsDir) ? readdirSync(lessonsDir).filter((f) => f.endsWith(".json")) : [];
  for (const f of files) checkLesson(path.join(lessonsDir, f), level, listed);
  console.log(`${level}: ${files.length} lesson file(s), ${listed.size} listed`);
}

const placement = read(path.join(ROOT, "placement.json"));
const pIds = new Set();
for (const q of placement) checkExercise("placement.json", { ...q, type: "mcq", prompt: "-" }, pIds);
for (const level of LEVELS) {
  const n = placement.filter((q) => q.level === level).length;
  if (n < 4) warn("placement.json", `only ${n} questions for ${level} (4+ recommended)`);
}

warnings.forEach((w) => console.warn(w));
if (errors.length) {
  errors.forEach((e) => console.error(e));
  console.error(`\n${errors.length} error(s).`);
  process.exit(1);
}
console.log(`\nContent OK (${warnings.length} warning(s)).`);
