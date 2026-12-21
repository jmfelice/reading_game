#!/usr/bin/env node
/**
 * Writes the Story Grove, Evidence Ridge, and Theme Peak chapters.
 * Run: node content/build-grades-3-5.mjs
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EVIDENCE_RIDGE_GATES, EVIDENCE_RIDGE_PAGES } from "./evidence-ridge-pages.mjs";
import { STORY_GROVE_GATES, STORY_GROVE_PAGES } from "./story-grove-pages.mjs";
import { THEME_PEAK_GATES, THEME_PEAK_PAGES } from "./theme-peak-pages.mjs";

const root = dirname(fileURLToPath(import.meta.url));

function choice(id, label, correct) {
  return { id, label, correct };
}

function question(id, solCodes, skillIds, kind, prompt, choices, extra = {}) {
  return {
    id,
    solCodes,
    skillIds,
    kind,
    prompt,
    responseType: extra.responseType ?? "text-choice",
    choices,
    ...extra,
  };
}

function pageText(page) {
  return [page.heading, ...page.sentences].filter(Boolean).join(" ");
}

function skillId(grade, code) {
  const rest = code.replace(/^(?:K|[1-5])\./, "").replace(/\./g, "-").toLowerCase();
  return `skill-${grade}-${rest}`;
}

function sol(grade, strand) {
  if (strand === "FFR") return `${grade}.FFR.3`;
  if (strand === "DSR") return `${grade}.DSR`;
  if (strand === "RV") return `${grade}.RV.1`;
  return `${grade}.${strand}`;
}

const CHAPTERS = [
  {
    grade: "3",
    island: "story-grove",
    chapter: 4,
    storyBeat: "story-grove-tangled-tales",
    folder: "story-grove",
    label: "Story Grove",
    pages: STORY_GROVE_PAGES,
    gates: STORY_GROVE_GATES,
    soundPrompt: "Break the longer word by syllables or word parts.",
    trailKind: "word-part",
    chestTask: "context-or-word-part",
    pageMode: "read-alone",
    minWords: 70,
  },
  {
    grade: "4",
    island: "evidence-ridge",
    chapter: 5,
    storyBeat: "evidence-ridge-two-accounts",
    folder: "evidence-ridge",
    label: "Evidence Ridge",
    pages: EVIDENCE_RIDGE_PAGES,
    gates: EVIDENCE_RIDGE_GATES,
    soundPrompt: "Use a root, prefix, or suffix to read the word.",
    trailKind: "word-part",
    chestTask: "context-or-word-part",
    pageMode: "read-alone",
    minWords: 100,
  },
  {
    grade: "5",
    island: "theme-peak",
    chapter: 6,
    storyBeat: "theme-peak-why-keepers",
    folder: "theme-peak",
    label: "Theme Peak",
    pages: THEME_PEAK_PAGES,
    gates: THEME_PEAK_GATES,
    soundPrompt: "Use a Greek or Latin word part to read the word.",
    trailKind: "word-part",
    chestTask: "context-or-word-part",
    pageMode: "read-alone",
    minWords: 130,
  },
];

function pageOrderStart(pageNumber) {
  return (pageNumber - 1) * 5 + Math.floor((pageNumber - 1) / 4) + 1;
}

function wordCount(text) {
  return String(text || "")
    .split(/\s+/)
    .filter(Boolean).length;
}

function storyRecord(chapter, page) {
  const informational = page.textType === "informational";
  const grade = chapter.grade;
  const rv = sol(grade, "RV");
  const passage = pageText(page);
  const comprehension = informational ? sol(grade, "RI.1") : sol(grade, "RL.1");
  const extra = informational ? sol(grade, "RI.2") : sol(grade, "RL.2");
  const codes = [sol(grade, "FFR"), sol(grade, "DSR"), rv, comprehension, extra];
  if (page.pairedText) {
    codes.push(informational ? sol(grade, "RI.3") : sol(grade, "RL.3"));
  }
  return {
    id: page.id,
    kind: "story",
    grade,
    island: chapter.island,
    chapter: chapter.chapter,
    pageNumber: page.n,
    cluster: page.cluster,
    storyBeat: chapter.storyBeat,
    pageBeat: page.pageBeat,
    title: page.title,
    textType: page.textType,
    genre: page.genre,
    passage: {
      heading: page.heading,
      text: passage,
      ...(page.pairedText ? { pairedText: page.pairedText } : {}),
      sentences: page.heading ? [page.heading, ...page.sentences] : page.sentences,
      tappableWords: page.tappable.map(([word, kidMeaning]) => ({
        word,
        kidMeaning,
        solCodes: [rv],
      })),
    },
    vocabulary: page.vocab.map(([word, kidMeaning, returnsLater]) => ({
      word,
      kidMeaning,
      solCodes: [rv],
      returnsLater,
    })),
    decodable: {
      required: false,
      taughtPatterns: [],
      irregularWords: [],
      highFrequencyWords: [],
      allowedWords: [],
    },
    audioCues: {
      readAloud: "optional",
      speakerOnEveryPage: true,
      highlightWords: true,
      captions: true,
    },
    challengeTypes: ["sound-trail", "page-read", "word-chest", "meaning-check", "glow-read"],
    solCodes: codes,
    skillIds: codes.map((code) => skillId(grade, code)),
  };
}

function challengeBase(chapter, page, type, order, prompt, extra) {
  return {
    id: `challenge-${chapter.grade}-p${page.n}-${type}`,
    kind: "challenge",
    challengeType: type,
    grade: chapter.grade,
    island: chapter.island,
    storyId: page.id,
    storyBeat: chapter.storyBeat,
    pageNumber: page.n,
    cluster: page.cluster,
    mapNodeId: `node-${chapter.grade}-p${page.n}-${type}`,
    orderOnPath: order,
    prompt,
    required: true,
    ...extra,
  };
}

function writeChapter(chapter) {
  if (chapter.pages.length !== 12) {
    throw new Error(`${chapter.label} needs 12 pages`);
  }
  if (chapter.gates.length !== 3) {
    throw new Error(`${chapter.label} needs 3 Review Gates`);
  }

  const stories = [];
  const challenges = [];
  const grade = chapter.grade;
  const ffr = sol(grade, "FFR");
  const dsr = sol(grade, "DSR");
  const rv = sol(grade, "RV");

  for (const page of chapter.pages) {
    const start = pageOrderStart(page.n);
    const informational = page.textType === "informational";
    const comprehensionCode = informational ? sol(grade, "RI.1") : sol(grade, "RL.1");
    const comprehensionSkill = skillId(grade, comprehensionCode);
    const previousMeaning = page.n === 1 ? [] : [`challenge-${grade}-p${page.n - 1}-meaning-check`];
    if (page.n === 5) previousMeaning.push(`challenge-${grade}-cluster-1-review-gate`);
    if (page.n === 9) previousMeaning.push(`challenge-${grade}-cluster-2-review-gate`);

    const combined = [pageText(page), page.pairedText].filter(Boolean).join(" ");
    if (wordCount(combined) < chapter.minWords) {
      throw new Error(`${page.id} is too short: ${wordCount(combined)} words`);
    }

    const trailItems = page.trail.map(([target, task, labels]) => ({
      id: `g${grade}-p${page.n}-trail-${target}`,
      task,
      target,
      solCodes: [ffr],
      choices: labels.map((label, choiceIndex) =>
        choice(`${label.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}-${choiceIndex}`, label, choiceIndex === 0),
      ),
    }));

    const pageReadQuestion = question(
      `g${grade}-p${page.n}-page-check`,
      [comprehensionCode],
      [comprehensionSkill],
      "literal",
      page.pageQuestion[0],
      [
        choice("correct", page.pageQuestion[1], true),
        choice("wrong-a", page.pageQuestion[2], false),
        choice("wrong-b", page.pageQuestion[3], false),
      ],
    );

    const chestQuestions = page.chest.map(([word, prompt, right, wrong]) =>
      question(`g${grade}-p${page.n}-chest-${word}`, [rv], [skillId(grade, rv)], "vocabulary", prompt, [
        choice("right", right, true),
        choice("wrong", wrong, false),
      ]),
    );

    const meaningQuestions = page.meaning.map((item, index) => {
      const codes = item.solCodes ?? (informational ? [comprehensionCode, dsr] : [comprehensionCode, dsr]);
      const extra = {
        responseType: item.responseType ?? (item.kind === "evidence" ? "evidence-tap" : "text-choice"),
      };
      if (item.evidenceSpan) extra.evidenceSpan = item.evidenceSpan;
      return question(
        `g${grade}-p${page.n}-meaning-${index + 1}`,
        codes,
        codes.map((code) => skillId(grade, code)),
        item.kind,
        item.prompt,
        [
          choice("right", item.right, true),
          choice("wrong-a", item.wrongA, false),
          choice("wrong-b", item.wrongB, false),
        ],
        extra,
      );
    });

    stories.push(storyRecord(chapter, page));

    challenges.push(
      challengeBase(chapter, page, "sound-trail", start, chapter.soundPrompt, {
        passCondition: "completion",
        learningGoals: ["comprehension", "fluency"],
        solCodes: [`${grade}.DSR.E`],
        skillIds: [`skill-${grade}-dsr-e`],
        records: ["foundations-accuracy"],
        unlock: {
          opensAfter: previousMeaning,
          opensNodes: [`challenge-${grade}-p${page.n}-page-read`],
          notes:
            page.n === 1
              ? `First node on ${chapter.label} is open.`
              : "Opens after the last page Meaning Check, and after a Review Gate when a cluster ends.",
        },
        payload: { trailKind: chapter.trailKind, items: trailItems },
      }),
    );

    const pageReadCodes = informational
      ? [dsr, comprehensionCode, sol(grade, "RI.2"), rv]
      : [dsr, comprehensionCode, rv];
    if (page.pairedText) {
      pageReadCodes.push(informational ? sol(grade, "RI.3") : sol(grade, "RL.3"));
    }

    challenges.push(
      challengeBase(chapter, page, "page-read", start + 1, "Read this page.", {
        passCondition: "comprehension",
        learningGoals: ["comprehension", "vocabulary", "fluency"],
        solCodes: pageReadCodes,
        skillIds: pageReadCodes.map((code) => skillId(grade, code)),
        records: ["literal-accuracy", "words-met"],
        unlock: {
          opensAfter: [`challenge-${grade}-p${page.n}-sound-trail`],
          opensNodes: [`challenge-${grade}-p${page.n}-word-chest`, `challenge-${grade}-p${page.n}-meaning-check`],
        },
        questions: [pageReadQuestion],
        payload: {
          mode: chapter.pageMode,
          highlightWords: true,
          tappableVocabulary: true,
          closingCheck: true,
        },
      }),
    );

    challenges.push(
      challengeBase(chapter, page, "word-chest", start + 2, "Use the word in context.", {
        passCondition: "completion",
        learningGoals: ["vocabulary"],
        solCodes: [rv],
        skillIds: [skillId(grade, rv)],
        records: ["words-met", "words-recognized-later"],
        unlock: {
          opensAfter: [`challenge-${grade}-p${page.n}-page-read`],
          notes: "Word Chest can be done before or after Meaning Check.",
        },
        questions: chestQuestions,
        payload: { words: page.chest.map(([word]) => word), task: chapter.chestTask },
      }),
    );

    const meaningCodes = [...new Set(page.meaning.flatMap((item) => item.solCodes ?? [comprehensionCode, dsr]))];
    const meaningRecords = [];
    if (page.meaning.some((item) => item.kind === "literal" || item.kind === "retell")) {
      meaningRecords.push("literal-accuracy");
    }
    if (page.meaning.some((item) => item.kind === "inferential")) meaningRecords.push("inferential-accuracy");
    if (page.meaning.some((item) => item.kind === "evidence")) meaningRecords.push("evidence-taps");
    if (page.meaning.some((item) => item.kind === "retell")) meaningRecords.push("retell-success");
    if (meaningRecords.length === 0) meaningRecords.push("literal-accuracy");

    challenges.push(
      challengeBase(chapter, page, "meaning-check", start + 3, page.meaningPrompt ?? "Show what the page said.", {
        passCondition: "comprehension",
        learningGoals: ["comprehension"],
        solCodes: meaningCodes,
        skillIds: meaningCodes.map((code) => skillId(grade, code)),
        records: meaningRecords,
        unlock: {
          opensAfter: [`challenge-${grade}-p${page.n}-page-read`],
          opensNodes: [`challenge-${grade}-p${page.n}-glow-read`],
          notes: "Glow Read opens after Meaning Check so the reread follows understanding.",
        },
        questions: meaningQuestions,
        payload: { focus: page.meaningFocus },
      }),
    );

    challenges.push(
      challengeBase(chapter, page, "glow-read", start + 4, "Read this page again with a smooth voice.", {
        passCondition: "fluency-practice",
        learningGoals: ["fluency"],
        solCodes: [dsr],
        skillIds: [skillId(grade, dsr)],
        records: ["words-correct-per-minute", "reread-accuracy"],
        unlock: {
          opensAfter: [`challenge-${grade}-p${page.n}-meaning-check`],
          notes: "Speed alone does not unlock the next node. An uneven reread does not erase a passed Meaning Check.",
        },
        payload: {
          passageSource: "same-page",
          recordWordsCorrectPerMinute: true,
          speedUnlocksNextNode: false,
          encouragement: "That page glowed brighter.",
        },
      }),
    );

    const gate = chapter.gates.find((item) => item.afterPage === page.n);
    if (gate) {
      const clusterIds = chapter.pages.filter((item) => item.cluster === gate.cluster).map((item) => item.id);
      const gateQuestions = gate.questions.map((item, index) =>
        question(
          `g${grade}-gate-${gate.cluster}-${index + 1}`,
          item.solCodes,
          item.solCodes.map((code) => skillId(grade, code)),
          item.kind,
          item.prompt,
          [choice("right", item.right, true), choice("wrong", item.wrong, false)],
          item.evidenceSpan ? { responseType: "evidence-tap", evidenceSpan: item.evidenceSpan } : {},
        ),
      );
      const gateCodes = [...new Set(gate.questions.flatMap((item) => item.solCodes))];
      challenges.push({
        id: `challenge-${grade}-cluster-${gate.cluster}-review-gate`,
        kind: "challenge",
        challengeType: "review-gate",
        grade,
        island: chapter.island,
        storyId: gate.storyId,
        storyBeat: chapter.storyBeat,
        pageNumber: null,
        cluster: gate.cluster,
        mapNodeId: `node-${grade}-cluster-${gate.cluster}-review-gate`,
        orderOnPath: start + 5,
        prompt: "Read the new short page and answer the mixed questions.",
        required: true,
        passCondition: "comprehension",
        learningGoals: ["comprehension", "vocabulary"],
        solCodes: gateCodes,
        skillIds: gateCodes.map((code) => skillId(grade, code)),
        records: ["literal-accuracy", "words-recognized-later", "evidence-taps"],
        unlock: {
          opensAfter: clusterIds.map((_, index) => {
            const pageNumber = (gate.cluster - 1) * 4 + index + 1;
            return `challenge-${grade}-p${pageNumber}-meaning-check`;
          }),
          retryChallengeId: gate.retry,
          notes:
            "The gate opens after its cluster of pages. Missing it keeps the gate closed and offers the missed skill again.",
        },
        questions: gateQuestions,
        payload: {
          clusterPageIds: clusterIds,
          newPageText: gate.newPageText,
          mixedChecks: ["word", "meaning", "comprehension"],
          revealsCreature: true,
        },
      });
    }
  }

  const outDir = join(root, chapter.folder);
  mkdirSync(outDir, { recursive: true });
  writeFileSync(join(outDir, "stories.json"), `${JSON.stringify({ solYear: 2024, records: stories }, null, 2)}\n`);
  writeFileSync(
    join(outDir, "challenges.json"),
    `${JSON.stringify({ solYear: 2024, records: challenges }, null, 2)}\n`,
  );
  console.log(`Wrote ${stories.length} ${chapter.label} stories and ${challenges.length} challenges.`);
}

for (const chapter of CHAPTERS) writeChapter(chapter);
