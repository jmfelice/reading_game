#!/usr/bin/env node
/**
 * Content check for Lantern Isles story, challenge, and skill records.
 * Fails if a question has no SOL code, a record is missing required tags,
 * or a K-2 passage uses a word outside the posted allowed set.
 *
 * Run: node content/check-content.mjs
 */

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { untaughtGradeTwoWords } from "./grade2-phonics.mjs";
import { untaughtGradeOneWords, untaughtKindergartenWords } from "./k2-phonics.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const errors = [];

const GRADES = ["K", "1", "2", "3", "4", "5"];
const GRADE_ISLANDS = {
  K: "letter-lagoon",
  1: "sound-shore",
  2: "blend-bay",
  3: "story-grove",
  4: "evidence-ridge",
  5: "theme-peak",
};
const ISLAND_BEATS = {
  "letter-lagoon": "letter-lagoon-first-marks",
  "sound-shore": "sound-shore-voices-return",
  "blend-bay": "blend-bay-washed-up-map",
  "story-grove": "story-grove-tangled-tales",
  "evidence-ridge": "evidence-ridge-two-accounts",
  "theme-peak": "theme-peak-why-keepers",
  "home-harbor": "harbor-library-free-page",
};
const CHALLENGE_TYPES = [
  "sound-trail",
  "words-falling",
  "page-read",
  "glow-read",
  "word-chest",
  "meaning-check",
  "review-gate",
  "library-page",
];
const SOL_PATTERN =
  /^(K|[1-5])\.(FFR\.[123]|DSR(\.1)?|RV\.1|RL\.[123]|RI\.[123])$|^[3-5]\.DSR\.E$/;

function load(rel) {
  return JSON.parse(readFileSync(join(root, rel), "utf8"));
}

function fail(message) {
  errors.push(message);
}

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean);
}

function requireFields(record, fields, label) {
  for (const field of fields) {
    if (record[field] === undefined || record[field] === null || record[field] === "") {
      if (field === "pageNumber" || field === "cluster") continue;
      fail(`${label} is missing ${field}`);
    }
  }
}

function checkSolCodes(codes, skillByCode, label) {
  if (!Array.isArray(codes) || codes.length === 0) {
    fail(`${label} has no SOL code`);
    return;
  }
  for (const code of codes) {
    if (!SOL_PATTERN.test(code)) {
      fail(`${label} has invalid 2024 SOL code ${code}`);
    } else if (!skillByCode.has(code)) {
      fail(`${label} uses SOL code ${code} that is not in the skill catalog`);
    }
  }
}

function checkSkillIds(ids, skillById, label) {
  if (!Array.isArray(ids) || ids.length === 0) {
    fail(`${label} has no skillIds`);
    return;
  }
  for (const id of ids) {
    if (!skillById.has(id)) fail(`${label} references unknown skill ${id}`);
  }
}

function checkK2Passage(story, text, label) {
  if (!["K", "1", "2"].includes(story.grade)) return;
  if (!story.decodable?.required) {
    fail(`${story.id} is grade ${story.grade} but decodable.required is not true`);
    return;
  }
  const allowed = new Set(
    (story.decodable.allowedWords || []).map((word) => String(word).toLowerCase()),
  );
  for (const word of tokens(text)) {
    if (!allowed.has(word)) {
      fail(`${label} uses untaught or unposted word "${word}"`);
    }
  }
}

const index = load("index.json");
const skillsPack = load("skills.json");
const storiesPack = {
  records: [
    ...(load("examples/stories.json").records || []),
    ...(load("blend-bay/stories.json").records || []),
    ...(load("letter-lagoon/stories.json").records || []),
    ...(load("sound-shore/stories.json").records || []),
    ...(load("story-grove/stories.json").records || []),
    ...(load("evidence-ridge/stories.json").records || []),
    ...(load("theme-peak/stories.json").records || []),
  ],
};
const challengesPack = {
  records: [
    ...(load("examples/challenges.json").records || []),
    ...(load("blend-bay/challenges.json").records || []),
    ...(load("letter-lagoon/challenges.json").records || []),
    ...(load("sound-shore/challenges.json").records || []),
    ...(load("story-grove/challenges.json").records || []),
    ...(load("evidence-ridge/challenges.json").records || []),
    ...(load("theme-peak/challenges.json").records || []),
  ],
};

function untaughtEarlyWords(grade, text) {
  if (grade === "K") return untaughtKindergartenWords(text, phonics);
  if (grade === "1") return untaughtGradeOneWords(text, phonics);
  return [];
}
const phonics = load("phonics-scope.json");

if (index.solYear !== 2024) fail("index.json must target the 2024 SOL");
if (skillsPack.solYear !== 2024) fail("skills.json must target the 2024 SOL");

const skills = skillsPack.records || [];
const stories = storiesPack.records || [];
const challenges = challengesPack.records || [];

const skillById = new Map();
const skillByCode = new Map();
for (const skill of skills) {
  requireFields(
    skill,
    [
      "id",
      "kind",
      "solYear",
      "solCode",
      "strand",
      "grade",
      "title",
      "summary",
      "learningGoals",
      "typicalChallengeTypes",
      "islands",
    ],
    `skill ${skill.id || "?"}`,
  );
  if (skill.kind !== "skill") fail(`skill ${skill.id} kind must be skill`);
  if (skill.solYear !== 2024) fail(`skill ${skill.id} solYear must be 2024`);
  if (skillById.has(skill.id)) fail(`duplicate skill id ${skill.id}`);
  if (skillByCode.has(skill.solCode)) fail(`duplicate SOL code ${skill.solCode}`);
  skillById.set(skill.id, skill);
  skillByCode.set(skill.solCode, skill);
  checkSolCodes([skill.solCode], new Map([[skill.solCode, skill]]), `skill ${skill.id}`);
  if (!GRADES.includes(skill.grade)) fail(`skill ${skill.id} has invalid grade`);
  if (GRADE_ISLANDS[skill.grade] && !skill.islands.includes(GRADE_ISLANDS[skill.grade])) {
    fail(`skill ${skill.id} is not tagged with its grade island`);
  }
}

for (const grade of GRADES) {
  if (!skills.some((skill) => skill.grade === grade)) {
    fail(`skill catalog is missing grade ${grade}`);
  }
}

const storyById = new Map();
for (const story of stories) {
  requireFields(
    story,
    [
      "id",
      "kind",
      "grade",
      "island",
      "chapter",
      "storyBeat",
      "pageBeat",
      "title",
      "textType",
      "genre",
      "passage",
      "vocabulary",
      "decodable",
      "audioCues",
      "challengeTypes",
      "solCodes",
      "skillIds",
    ],
    `story ${story.id || "?"}`,
  );
  if (story.kind !== "story") fail(`story ${story.id} kind must be story`);
  if (storyById.has(story.id)) fail(`duplicate story id ${story.id}`);
  storyById.set(story.id, story);
  if (!GRADES.includes(story.grade)) fail(`story ${story.id} has invalid grade`);
  if (story.island !== "home-harbor" && story.island !== GRADE_ISLANDS[story.grade]) {
    fail(`story ${story.id} island ${story.island} does not match grade ${story.grade}`);
  }
  if (story.storyBeat !== ISLAND_BEATS[story.island]) {
    fail(`story ${story.id} storyBeat does not match island ${story.island}`);
  }
  checkSolCodes(story.solCodes, skillByCode, `story ${story.id}`);
  checkSkillIds(story.skillIds, skillById, `story ${story.id}`);
  for (const item of [...(story.vocabulary || []), ...(story.passage?.tappableWords || [])]) {
    checkSolCodes(item.solCodes, skillByCode, `story ${story.id} word ${item.word}`);
  }
  if (!story.passage?.text) fail(`story ${story.id} has no passage text`);
  checkK2Passage(story, story.passage?.text, `story ${story.id} passage`);
  if (story.passage?.pairedText) {
    checkK2Passage(story, story.passage.pairedText, `story ${story.id} paired text`);
  }
  if (story.grade === "2") {
    for (const word of untaughtGradeTwoWords(story.passage?.text, phonics)) {
      fail(`story ${story.id} passage uses untaught grade 2 word "${word}"`);
    }
    for (const word of story.decodable?.allowedWords || []) {
      if (untaughtGradeTwoWords(word, phonics).length) {
        fail(`story ${story.id} allowed word "${word}" is outside grade 2 patterns and posted words`);
      }
    }
  }
  if (story.grade === "K" || story.grade === "1") {
    for (const word of untaughtEarlyWords(story.grade, story.passage?.text)) {
      fail(`story ${story.id} passage uses untaught grade ${story.grade} word "${word}"`);
    }
    for (const word of story.decodable?.allowedWords || []) {
      if (untaughtEarlyWords(story.grade, word).length) {
        fail(`story ${story.id} allowed word "${word}" is outside grade ${story.grade} patterns and posted words`);
      }
    }
  }
  if (story.libraryPage && story.island !== "home-harbor") {
    fail(`library story ${story.id} must use home-harbor`);
  }
}

for (const grade of GRADES) {
  if (!stories.some((story) => story.grade === grade)) {
    fail(`example stories are missing grade ${grade}`);
  }
}

const challengeIds = new Set();
const seenTypes = new Set();
for (const challenge of challenges) {
  requireFields(
    challenge,
    [
      "id",
      "kind",
      "challengeType",
      "grade",
      "island",
      "storyId",
      "storyBeat",
      "prompt",
      "passCondition",
      "learningGoals",
      "solCodes",
      "skillIds",
      "records",
      "unlock",
      "payload",
    ],
    `challenge ${challenge.id || "?"}`,
  );
  if (challenge.kind !== "challenge") fail(`challenge ${challenge.id} kind must be challenge`);
  if (challengeIds.has(challenge.id)) fail(`duplicate challenge id ${challenge.id}`);
  challengeIds.add(challenge.id);
  seenTypes.add(challenge.challengeType);
  if (!CHALLENGE_TYPES.includes(challenge.challengeType)) {
    fail(`challenge ${challenge.id} has unknown type ${challenge.challengeType}`);
  }
  if (!GRADES.includes(challenge.grade)) fail(`challenge ${challenge.id} has invalid grade`);
  if (
    challenge.challengeType !== "library-page" &&
    challenge.island !== GRADE_ISLANDS[challenge.grade]
  ) {
    fail(`challenge ${challenge.id} island does not match grade ${challenge.grade}`);
  }
  if (challenge.storyBeat !== ISLAND_BEATS[challenge.island]) {
    fail(`challenge ${challenge.id} storyBeat does not match island ${challenge.island}`);
  }
  checkSolCodes(challenge.solCodes, skillByCode, `challenge ${challenge.id}`);
  checkSkillIds(challenge.skillIds, skillById, `challenge ${challenge.id}`);

  const story = storyById.get(challenge.storyId);
  if (!story) fail(`challenge ${challenge.id} references unknown story ${challenge.storyId}`);
  else if (story.grade !== challenge.grade) {
    fail(`challenge ${challenge.id} grade does not match story ${story.id}`);
  }

  const questions = challenge.questions || [];
  if (
    ["page-read", "word-chest", "meaning-check", "review-gate"].includes(challenge.challengeType) &&
    questions.length === 0
  ) {
    fail(`challenge ${challenge.id} needs questions`);
  }
  if (challenge.challengeType === "word-chest" && (questions.length < 3 || questions.length > 5)) {
    fail(`challenge ${challenge.id} Word Chest must use 3 to 5 words`);
  }
  if (challenge.challengeType === "review-gate" && questions.length < 3) {
    fail(`challenge ${challenge.id} Review Gate needs mixed questions`);
  }

  for (const question of questions) {
    const qLabel = `question ${question.id || "?"} on ${challenge.id}`;
    if (!question.solCodes || question.solCodes.length === 0) {
      fail(`${qLabel} has no SOL code`);
    }
    checkSolCodes(question.solCodes, skillByCode, qLabel);
    checkSkillIds(question.skillIds, skillById, qLabel);
    if (!question.prompt) fail(`${qLabel} has no prompt`);
  }

  if (challenge.challengeType === "sound-trail") {
    for (const item of challenge.payload?.items || []) {
      checkSolCodes(item.solCodes, skillByCode, `sound-trail item ${item.id}`);
    }
  }

  if (challenge.challengeType === "glow-read") {
    if (challenge.passCondition !== "fluency-practice") {
      fail(`glow-read ${challenge.id} must use fluency-practice, not speed as a pass gate`);
    }
    if (challenge.payload?.speedUnlocksNextNode !== false) {
      fail(`glow-read ${challenge.id} must not unlock the next node by speed`);
    }
    if (challenge.payload?.recordWordsCorrectPerMinute !== true) {
      fail(`glow-read ${challenge.id} must record words correct per minute`);
    }
  }

  if (challenge.challengeType === "meaning-check" || challenge.challengeType === "review-gate") {
    if (challenge.passCondition !== "comprehension") {
      fail(`${challenge.challengeType} ${challenge.id} must pass on comprehension`);
    }
  }

  if (challenge.challengeType === "library-page") {
    if (challenge.required !== false) fail(`library-page ${challenge.id} must be optional`);
    if (challenge.island !== "home-harbor") fail(`library-page ${challenge.id} must be in home-harbor`);
    if (challenge.payload?.skipsRequiredNodes !== false) {
      fail(`library-page ${challenge.id} must not skip required nodes`);
    }
  }

  if (challenge.challengeType === "review-gate" && story) {
    const clusterIds = challenge.payload?.clusterPageIds || [];
    const allowed = new Set();
    for (const pageId of clusterIds) {
      const page = storyById.get(pageId);
      if (!page) fail(`review-gate ${challenge.id} references unknown cluster page ${pageId}`);
      for (const word of page?.decodable?.allowedWords || []) allowed.add(String(word).toLowerCase());
    }
    if (["K", "1", "2"].includes(challenge.grade)) {
      for (const word of tokens(challenge.payload?.newPageText)) {
        if (!allowed.has(word)) {
          fail(`review-gate ${challenge.id} new page uses untaught or unposted word "${word}"`);
        }
      }
    }
    if (challenge.grade === "2") {
      for (const word of untaughtGradeTwoWords(challenge.payload?.newPageText, phonics)) {
        fail(`review-gate ${challenge.id} new page uses untaught grade 2 word "${word}"`);
      }
    }
    if (challenge.grade === "K" || challenge.grade === "1") {
      for (const word of untaughtEarlyWords(challenge.grade, challenge.payload?.newPageText)) {
        fail(`review-gate ${challenge.id} new page uses untaught grade ${challenge.grade} word "${word}"`);
      }
    }
  }
}

for (const type of CHALLENGE_TYPES) {
  if (!seenTypes.has(type)) fail(`example challenges are missing type ${type}`);
}

for (const grade of ["K", "1", "2"]) {
  if (!phonics.grades?.[grade]) fail(`phonics-scope.json is missing grade ${grade}`);
}

const blendBayStories = stories.filter((story) => story.island === "blend-bay");
const blendBayPages = blendBayStories.filter((story) => !story.libraryPage);
if (blendBayPages.length !== 12) {
  fail(`Blend Bay chapter must have 12 pages, found ${blendBayPages.length}`);
}
if (!blendBayPages.some((story) => story.textType === "literary") || !blendBayPages.some((story) => story.textType === "informational")) {
  fail("Blend Bay chapter must mix literary and informational pages");
}
const blendBayGates = challenges.filter(
  (challenge) => challenge.island === "blend-bay" && challenge.challengeType === "review-gate",
);
if (blendBayGates.length !== 3) {
  fail(`Blend Bay chapter must have a Review Gate after every fourth page, found ${blendBayGates.length}`);
}
for (const page of blendBayPages) {
  for (const type of ["sound-trail", "words-falling", "page-read", "word-chest", "meaning-check", "glow-read"]) {
    if (!challenges.some((challenge) => challenge.storyId === page.id && challenge.challengeType === type)) {
      fail(`Blend Bay page ${page.id} is missing ${type}`);
    }
  }
}
for (const challenge of challenges.filter((item) => item.grade === "2" && item.island === "blend-bay")) {
  const texts = [
    challenge.prompt,
    ...(challenge.questions || []).flatMap((question) => [
      question.prompt,
      ...(question.choices || []).map((choice) => choice.label),
    ]),
    ...(challenge.payload?.items || []).flatMap((item) => [
      item.task,
      item.target,
      ...(item.choices || []).map((choice) => choice.label),
    ]),
    challenge.payload?.twinPassage,
  ];
  for (const text of texts) {
    for (const word of untaughtGradeTwoWords(text, phonics)) {
      fail(`challenge ${challenge.id} uses untaught grade 2 word "${word}"`);
    }
  }
}

function checkFullChapter(island, grade, label) {
  const pages = stories.filter((story) => story.island === island && !story.libraryPage);
  if (pages.length !== 12) {
    fail(`${label} chapter must have 12 pages, found ${pages.length}`);
  }
  if (!pages.some((story) => story.textType === "literary") || !pages.some((story) => story.textType === "informational")) {
    fail(`${label} chapter must mix literary and informational pages`);
  }
  const gates = challenges.filter(
    (challenge) => challenge.island === island && challenge.challengeType === "review-gate",
  );
  if (gates.length !== 3) {
    fail(`${label} chapter must have a Review Gate after every fourth page, found ${gates.length}`);
  }
  for (const page of pages) {
    for (const type of ["sound-trail", "words-falling", "page-read", "word-chest", "meaning-check", "glow-read"]) {
      if (!challenges.some((challenge) => challenge.storyId === page.id && challenge.challengeType === type)) {
        fail(`${label} page ${page.id} is missing ${type}`);
      }
    }
  }
  if (grade === "K" || grade === "1") {
    for (const challenge of challenges.filter((item) => item.island === island)) {
      if (!challenge.spokenPrompt) fail(`${label} challenge ${challenge.id} needs a spoken prompt`);
      for (const question of challenge.questions || []) {
        if (question.responseType !== "picture-choice") {
          fail(`${label} question ${question.id} needs a picture answer`);
        }
        if (!question.spokenPrompt) fail(`${label} question ${question.id} needs a spoken prompt`);
      }
    }
  }
}

checkFullChapter("letter-lagoon", "K", "Letter Lagoon");
checkFullChapter("sound-shore", "1", "Sound Shore");
checkFullChapter("story-grove", "3", "Story Grove");
checkFullChapter("evidence-ridge", "4", "Evidence Ridge");
checkFullChapter("theme-peak", "5", "Theme Peak");

function wordCount(text) {
  return String(text || "")
    .split(/\s+/)
    .filter(Boolean).length;
}

const laterGradeMins = [
  ["story-grove", "3", 70],
  ["evidence-ridge", "4", 100],
  ["theme-peak", "5", 130],
];
for (const [island, grade, minWords] of laterGradeMins) {
  const pages = stories.filter((story) => story.island === island && !story.libraryPage);
  for (const page of pages) {
    const combined = [page.passage?.text, page.passage?.pairedText].filter(Boolean).join(" ");
    if (wordCount(combined) < minWords) {
      fail(`${page.id} is shorter than the grade ${grade} minimum of ${minWords} words`);
    }
    const meaning = challenges.find(
      (challenge) => challenge.storyId === page.id && challenge.challengeType === "meaning-check",
    );
    if (!meaning?.questions?.some((question) => question.kind === "evidence" || question.responseType === "evidence-tap")) {
      fail(`${page.id} Meaning Check needs an evidence question`);
    }
  }
}
if (
  !stories.some(
    (story) => story.island === "evidence-ridge" && !story.libraryPage && story.passage?.pairedText,
  )
) {
  fail("Evidence Ridge needs at least one paired-text page");
}

if (errors.length) {
  console.error(`Content check failed with ${errors.length} error(s):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exit(1);
}

console.log(
  `Content check passed: ${skills.length} skills, ${stories.length} stories, ${challenges.length} challenges.`,
);
