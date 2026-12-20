#!/usr/bin/env node
/**
 * Writes the Blend Bay grade 2 chapter records.
 * Run: node content/build-blend-bay.mjs
 */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { untaughtGradeTwoWords } from "./grade2-phonics.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const phonics = JSON.parse(readFileSync(join(root, "phonics-scope.json"), "utf8"));
const gradeTwo = phonics.grades["2"];

const LITERARY_SKILLS = ["skill-2-ffr-3", "skill-2-dsr", "skill-2-rv-1", "skill-2-rl-1"];
const INFO_SKILLS = ["skill-2-ffr-3", "skill-2-dsr", "skill-2-rv-1", "skill-2-ri-1", "skill-2-ri-2"];

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean);
}

function unique(words) {
  return [...new Set(words)];
}

function choice(id, label, correct, pictureHint) {
  const record = { id, label, correct };
  if (pictureHint) record.pictureHint = pictureHint;
  return record;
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

const pages = [
  {
    n: 1,
    cluster: 1,
    id: "story-2-p1-map-in-sand",
    title: "The Map in the Sand",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "The fox finds a washed-up map in the sand, and the child must read it to cross the bay.",
    heading: null,
    sentences: [
      "The fox finds a map in the sand.",
      "Pip can see a path on the map.",
      "The path can help the fox cross the bay.",
    ],
    tappable: [
      ["map", "A map is a drawing that shows a place."],
      ["path", "A path is a way to walk from one place to another."],
    ],
    vocab: [
      ["map", "A map is a drawing that shows a place.", true],
      ["sand", "Sand is the tiny grains on a beach.", false],
      ["path", "A path is a way to walk from one place to another.", true],
      ["finds", "Finds means to see something and pick it up or notice it.", false],
    ],
    trail: [
      ["sand", "Blend and read the word.", ["sand", "send", "said"]],
      ["path", "Read the word with the ending blend.", ["path", "pith", "pack"]],
    ],
    pageQuestion: ["What does the fox find?", "a map", "a shell", "a lantern"],
    chest: [
      ["map", "A map is a drawing that shows a ____.", "place", "snack"],
      ["sand", "Sand is the tiny grains on a ____.", "beach", "cloud"],
      ["path", "A path is a way to ____ from one place to another.", "walk", "sleep"],
      ["finds", "Finds means to ____ something.", "notice", "hide"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      [
        "Where does the fox find the map?",
        "Beach",
        "Forest",
        "Cave",
        "literal",
        "picture-choice",
      ],
    ],
    glowTwin: null,
  },
  {
    n: 2,
    cluster: 1,
    id: "story-2-p2-how-a-map-helps",
    title: "How a Map Helps",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page uses a heading to tell how a map can show a path.",
    heading: "A Map Shows a Path",
    sentences: [
      "A map is a drawing of a place.",
      "The lines on a map can show a path.",
      "A keeper can read the map and find the bay.",
    ],
    tappable: [
      ["drawing", "A drawing is a picture made with lines."],
      ["keeper", "A keeper is a person who cares for a lantern."],
    ],
    vocab: [
      ["drawing", "A drawing is a picture made with lines.", false],
      ["lines", "Lines are long marks on a page or map.", true],
      ["keeper", "A keeper is a person who cares for a lantern.", true],
    ],
    trail: [
      ["drawing", "Read the word with the ending.", ["drawing", "drum", "drink"]],
      ["lines", "Read the long-vowel word.", ["lines", "lanes", "lids"]],
    ],
    pageQuestion: ["What can the lines on a map show?", "a path", "a snack", "a nap"],
    chest: [
      ["drawing", "A drawing is a ____ made with lines.", "picture", "lunch"],
      ["lines", "Lines on a map can show a ____.", "path", "cake"],
      ["keeper", "A keeper cares for a ____.", "lantern", "pillow"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Map Shows a Path", "The Fox Naps", "A Wet Rock", "literal"],
      ["What can a keeper do with the map?", "read it and find the bay", "hide it in a cave", "eat it", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 3,
    cluster: 1,
    id: "story-2-p3-fog-on-the-path",
    title: "Fog on the Path",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Fog hides the next mark, so Pip and the fox must read the map.",
    heading: null,
    sentences: [
      "Pip and the fox walk on the path.",
      "Fog sits on the sand.",
      "The fox cannot see the next mark.",
      "Pip said, Read the map.",
    ],
    tappable: [
      ["fog", "Fog is a thick cloud that sits near the ground."],
      ["mark", "A mark is a sign that shows a spot."],
    ],
    vocab: [
      ["fog", "Fog is a thick cloud that sits near the ground.", true],
      ["mark", "A mark is a sign that shows a spot.", true],
      ["cannot", "Cannot means not able to.", false],
    ],
    trail: [
      ["fog", "Read the short word.", ["fog", "fig", "fan"]],
      ["mark", "Read the r-controlled word.", ["mark", "make", "milk"]],
    ],
    pageQuestion: ["What sits on the sand?", "fog", "a cake", "a bed"],
    chest: [
      ["fog", "Fog can hide a ____.", "path", "song"],
      ["mark", "A mark is a ____ on the path.", "sign", "snack"],
      ["cannot", "Cannot means ____ able to.", "not", "very"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["What is the problem on this page?", "The fox cannot see the next mark.", "The fox finds a cake.", "Pip naps on the sand.", "literal"],
      ["What does Pip tell the fox to do?", "Read the map.", "Hide the map.", "Skip the path.", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 4,
    cluster: 1,
    id: "story-2-p4-bay-lanterns",
    title: "Bay Lanterns",
    textType: "informational",
    genre: "informational",
    pageBeat: "A short informational page tells how Blend Bay lanterns stay lit.",
    heading: "Lanterns Need a Wick",
    sentences: [
      "Bay lanterns need a lit wick.",
      "Oil in the lamp can keep the wick lit.",
      "A map can show the path to the oil hut.",
    ],
    tappable: [
      ["wick", "A wick is the string that burns in a lantern."],
      ["hut", "A hut is a small house."],
    ],
    vocab: [
      ["wick", "A wick is the string that burns in a lantern.", true],
      ["lanterns", "Lanterns are lamps that hold a flame.", false],
      ["oil", "Oil is a liquid that can help a wick burn.", true],
      ["hut", "A hut is a small house.", false],
    ],
    trail: [
      ["wick", "Read the word with ck.", ["wick", "week", "wake"]],
      ["oil", "Read the vowel-team word.", ["oil", "owl", "ill"]],
    ],
    pageQuestion: ["What do bay lanterns need?", "a lit wick", "a wet rock", "a nap"],
    chest: [
      ["wick", "A wick is the string that ____ in a lantern.", "burns", "sleeps"],
      ["oil", "Oil can help a wick ____.", "burn", "hide"],
      ["hut", "A hut is a small ____.", "house", "cloud"],
      ["lanterns", "Lanterns are lamps that hold a ____.", "flame", "snack"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Lanterns Need a Wick", "The Fox Finds Sand", "A Foggy Nap", "literal"],
      ["Where can a map show a path?", "to the oil hut", "to a lunch", "to a bed", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 5,
    cluster: 2,
    id: "story-2-p5-hush-hides-a-mark",
    title: "The Hush Hides a Mark",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "The Hush hides a path mark, and the fox must read the map again.",
    heading: null,
    sentences: [
      "The Hush fog hides a mark.",
      "The fox stops on the wet sand.",
      "Pip said, We must read the map again.",
    ],
    tappable: [
      ["hides", "Hides means keeps something from being seen."],
      ["again", "Again means one more time."],
    ],
    vocab: [
      ["hides", "Hides means keeps something from being seen.", false],
      ["wet", "Wet means covered with water.", false],
      ["again", "Again means one more time.", true],
    ],
    trail: [
      ["hides", "Read the silent-e word with the ending.", ["hides", "hads", "hits"]],
      ["again", "Read the vowel-team word.", ["again", "agent", "apron"]],
    ],
    pageQuestion: ["What hides a mark?", "The Hush fog", "A cake", "A bed"],
    chest: [
      ["hides", "Hides means keeps something from being ____.", "seen", "eaten"],
      ["wet", "Wet sand is covered with ____.", "water", "dust"],
      ["again", "Again means one more ____.", "time", "cake"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["Why must Pip and the fox read the map again?", "The Hush fog hides a mark.", "They want a snack.", "The map is a toy.", "inferential"],
    ],
    glowTwin: "The Hush fog hides a mark on wet sand. Pip said they must read the map again.",
  },
  {
    n: 6,
    cluster: 2,
    id: "story-2-p6-map-marks",
    title: "Map Marks",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page explains the marks a keeper reads on a map.",
    heading: "Map Marks",
    sentences: [
      "A map mark is a small sign.",
      "A blue mark can mean water.",
      "A gold mark can mean a lantern.",
      "The keeper reads the marks.",
    ],
    tappable: [
      ["sign", "A sign is a mark that tells something."],
      ["gold", "Gold is a yellow metal color."],
    ],
    vocab: [
      ["sign", "A sign is a mark that tells something.", false],
      ["blue", "Blue is the color of deep water.", false],
      ["gold", "Gold is a yellow metal color.", true],
    ],
    trail: [
      ["sign", "Read the vowel-team word.", ["sign", "sang", "sung"]],
      ["gold", "Read the word with the ending blend.", ["gold", "golf", "gulf"]],
    ],
    pageQuestion: ["What can a gold mark mean?", "a lantern", "a nap", "a cake"],
    chest: [
      ["sign", "A sign is a mark that ____ something.", "tells", "hides"],
      ["blue", "A blue mark can mean ____.", "water", "sand"],
      ["gold", "A gold mark can mean a ____.", "lantern", "pillow"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Map Marks", "Wet Rocks", "The Fox Naps", "literal"],
      ["Who reads the marks?", "The keeper", "A gull", "A crab", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 7,
    cluster: 2,
    id: "story-2-p7-dim-path-lantern",
    title: "The Dim Path Lantern",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "A path lantern is dim, so the fox needs oil from the hut the map shows.",
    heading: null,
    sentences: [
      "The path lantern is dim.",
      "The wick is not lit.",
      "The fox needs oil from the hut.",
      "Pip said, The map shows the hut.",
    ],
    tappable: [
      ["dim", "Dim means not bright."],
      ["needs", "Needs means must have."],
    ],
    vocab: [
      ["dim", "Dim means not bright.", true],
      ["needs", "Needs means must have.", false],
      ["shows", "Shows means lets someone see.", false],
    ],
    trail: [
      ["dim", "Read the short word.", ["dim", "dam", "dome"]],
      ["needs", "Read the long-vowel word with the ending.", ["needs", "nets", "nests"]],
    ],
    pageQuestion: ["What does the fox need?", "oil from the hut", "a nap", "a cake"],
    chest: [
      ["dim", "Dim means not ____.", "bright", "wet"],
      ["needs", "Needs means must ____.", "have", "hide"],
      ["shows", "Shows means lets someone ____.", "see", "sleep"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["What is the problem?", "The path lantern is dim.", "The fox finds a cake.", "Pip naps in the hut.", "literal"],
      ["How can they find the hut?", "The map shows the hut.", "They guess and run.", "They hide the map.", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 8,
    cluster: 2,
    id: "story-2-p8-the-oil-hut",
    title: "The Oil Hut",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells what a keeper does at the oil hut.",
    heading: "The Oil Hut",
    sentences: [
      "The oil hut sits by the bay.",
      "A keeper fills a lamp with oil.",
      "Oil helps the wick burn.",
      "The map marks the hut.",
    ],
    tappable: [
      ["fills", "Fills means puts enough in to make full."],
      ["burn", "Burn means to be on fire and give light or heat."],
    ],
    vocab: [
      ["fills", "Fills means puts enough in to make full.", false],
      ["lamp", "A lamp is a light a keeper can carry or set down.", true],
      ["burn", "Burn means to be on fire and give light or heat.", false],
    ],
    trail: [
      ["fills", "Read the word with the ending.", ["fills", "falls", "foals"]],
      ["burn", "Read the r-controlled word.", ["burn", "barn", "born"]],
    ],
    pageQuestion: ["Where does the oil hut sit?", "by the bay", "in a cave", "on a cloud"],
    chest: [
      ["fills", "A keeper fills a lamp with ____.", "oil", "sand"],
      ["lamp", "A lamp is a ____.", "light", "rock"],
      ["burn", "Oil helps the wick ____.", "burn", "sleep"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "The Oil Hut", "Fog on the Path", "A Gold Nap", "literal"],
      ["What helps the wick burn?", "Oil", "Fog", "Sand", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 9,
    cluster: 3,
    id: "story-2-p9-wet-rocks",
    title: "Wet Rocks",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Wet rocks block the path, and Pip asks the fox to step with care.",
    heading: null,
    sentences: [
      "Wet rocks sit on the path.",
      "The fox slips on a rock.",
      "Pip said, Step with care.",
      "Then they cross the rocks.",
    ],
    tappable: [
      ["slips", "Slips means slides by accident."],
      ["care", "Care means slow, safe attention."],
    ],
    vocab: [
      ["rocks", "Rocks are hard stones.", false],
      ["slips", "Slips means slides by mistake.", true],
      ["care", "Care means slow, safe attention.", true],
    ],
    trail: [
      ["slips", "Read the blend with the ending.", ["slips", "slaps", "ships"]],
      ["care", "Read the silent-e word.", ["care", "car", "core"]],
    ],
    pageQuestion: ["What sits on the path?", "Wet rocks", "A cake", "A bed"],
    chest: [
      ["rocks", "Rocks are hard ____.", "stones", "clouds"],
      ["slips", "Slips means slides by ____.", "mistake", "plan"],
      ["care", "Step with care means step in a ____ way.", "safe", "wild"],
    ],
    meaningFocus: "retell-order",
    meaning: [
      ["What happens first?", "Wet rocks sit on the path.", "They cross the rocks.", "The bay lantern is lit.", "retell"],
      ["What does Pip tell the fox to do?", "Step with care.", "Hide the map.", "Skip the path.", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 10,
    cluster: 3,
    id: "story-2-p10-why-keepers-read-maps",
    title: "Why Keepers Read Maps",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells why keepers read maps before they walk.",
    heading: "Why Keepers Read Maps",
    sentences: [
      "Keepers read maps to find a path.",
      "A map can show rocks, huts, and lanterns.",
      "Reading the map keeps the keeper safe.",
    ],
    tappable: [
      ["reading", "Reading means looking at words and getting their meaning."],
      ["safe", "Safe means not in danger."],
    ],
    vocab: [
      ["reading", "Reading means looking at words and getting their meaning.", true],
      ["safe", "Safe means not in danger.", true],
      ["rocks", "Rocks are hard stones.", false],
    ],
    trail: [
      ["reading", "Read the word with the ending.", ["reading", "riding", "rading"]],
      ["safe", "Read the silent-e word.", ["safe", "save", "same"]],
    ],
    pageQuestion: ["Why do keepers read maps?", "to find a path", "to hide a path", "to nap"],
    chest: [
      ["reading", "Reading the map means getting its ____.", "meaning", "snack"],
      ["safe", "Safe means not in ____.", "danger", "a nap"],
      ["rocks", "A map can show ____.", "rocks", "dreams"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Why Keepers Read Maps", "The Fox Slips", "A Dim Wick", "literal"],
      ["What keeps the keeper safe?", "Reading the map", "Hiding the map", "Skipping the path", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 11,
    cluster: 3,
    id: "story-2-p11-dim-bay-lantern",
    title: "The Dim Bay Lantern",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "The bay lantern is dim, so Pip and the fox must read the last map page.",
    heading: null,
    sentences: [
      "The bay lantern is dim.",
      "The fox and Pip stand by the lamp.",
      "They must read the last map page.",
      "Then they can light the wick.",
    ],
    tappable: [
      ["stand", "Stand means stay on your feet."],
      ["last", "Last means coming at the end."],
    ],
    vocab: [
      ["stand", "Stand means stay on your feet.", false],
      ["last", "Last means coming at the end.", true],
      ["light", "Light means to make a lantern shine.", true],
    ],
    trail: [
      ["stand", "Read the blend word.", ["stand", "sand", "send"]],
      ["light", "Read the vowel-team word.", ["light", "late", "lot"]],
    ],
    pageQuestion: ["What must they read?", "the last map page", "a lunch list", "a nap note"],
    chest: [
      ["stand", "Stand means stay on your ____.", "feet", "bed"],
      ["last", "Last means coming at the ____.", "end", "start"],
      ["light", "Light the wick means make it ____.", "shine", "hide"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["What is the problem?", "The bay lantern is dim.", "The fox finds a cake.", "Pip naps by the lamp.", "literal"],
      ["What can they do after they read the last map page?", "light the wick", "hide the map", "skip the bay", "literal"],
    ],
    glowTwin: null,
  },
  {
    n: 12,
    cluster: 3,
    id: "story-2-p12-lighting-blend-bay",
    title: "Lighting Blend Bay",
    textType: "informational",
    genre: "informational",
    pageBeat: "The last informational page tells how a lit lantern and a read page restore Blend Bay.",
    heading: "Lighting Blend Bay",
    sentences: [
      "A lit bay lantern sends light over the water.",
      "Keepers read each page with care.",
      "Then the chapter page can glow in the book.",
    ],
    tappable: [
      ["chapter", "A chapter is one part of a book."],
      ["glow", "Glow means to shine with a soft light."],
    ],
    vocab: [
      ["chapter", "A chapter is one part of a book.", true],
      ["glow", "Glow means to shine with a soft light.", true],
      ["book", "A book holds pages that a keeper can read.", false],
    ],
    trail: [
      ["chapter", "Read the two-part word.", ["chapter", "charter", "chipper"]],
      ["glow", "Read the vowel-team word.", ["glow", "glue", "glad"]],
    ],
    pageQuestion: ["What can glow in the book?", "the chapter page", "a wet rock", "a nap"],
    chest: [
      ["chapter", "A chapter is one part of a ____.", "book", "rock"],
      ["glow", "Glow means to ____ with a soft light.", "shine", "hide"],
      ["book", "A book holds ____ a keeper can read.", "pages", "rocks"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Lighting Blend Bay", "Wet Rocks", "Fog on the Path", "literal"],
      ["How do keepers treat each page?", "They read each page with care.", "They skip each page.", "They hide each page.", "literal"],
    ],
    glowTwin: null,
  },
];

const gates = [
  {
    cluster: 1,
    afterPage: 4,
    storyId: "story-2-p4-bay-lanterns",
    newPageText: "Pip reads the map. The path by the bay is wet. The fox can see the oil hut.",
    questions: [
      ["Which word means a way to walk?", "path", "sand", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["What is a map?", "a drawing that shows a place", "a snack for the fox", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["Who reads the map on the new page?", "Pip", "a gull", "literal", "2.RL.1", "skill-2-rl-1"],
    ],
    retry: "challenge-2-p3-meaning-check",
  },
  {
    cluster: 2,
    afterPage: 8,
    storyId: "story-2-p8-the-oil-hut",
    newPageText: "The fox finds the oil hut. Pip fills the lamp. The path lantern can glow again.",
    questions: [
      ["Which word means not bright?", "dim", "gold", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["What does a keeper fill with oil?", "a lamp", "a rock", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["What can glow again on the new page?", "the path lantern", "a wet rock", "literal", "2.RI.1", "skill-2-ri-1"],
    ],
    retry: "challenge-2-p7-meaning-check",
  },
  {
    cluster: 3,
    afterPage: 12,
    storyId: "story-2-p12-lighting-blend-bay",
    newPageText: "Pip and the fox light the bay lantern. The map page glows. Blend Bay is bright again.",
    questions: [
      ["Which word means to shine with a soft light?", "glow", "slip", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["What do keepers read with care?", "each page", "each rock", "vocabulary", "2.RV.1", "skill-2-rv-1"],
      ["What is bright again on the new page?", "Blend Bay", "the Hush fog", "literal", "2.RL.1", "skill-2-rl-1"],
    ],
    retry: "challenge-2-p11-meaning-check",
  },
];

function pageText(page) {
  return [page.heading, ...page.sentences].filter(Boolean).join(" ");
}

function collectWords(page, extraTexts) {
  const words = tokens(pageText(page));
  for (const text of extraTexts) words.push(...tokens(text));
  for (const [word] of page.tappable) words.push(word.toLowerCase());
  for (const [word] of page.vocab) words.push(word.toLowerCase());
  return unique(words);
}

function assertDecodable(label, texts) {
  const bad = unique(texts.flatMap((text) => untaughtGradeTwoWords(text, phonics)));
  if (bad.length) {
    throw new Error(`${label} uses untaught words: ${bad.join(", ")}`);
  }
}

function storyRecord(page) {
  const informational = page.textType === "informational";
  const passage = pageText(page);
  return {
    id: page.id,
    kind: "story",
    grade: "2",
    island: "blend-bay",
    chapter: 3,
    pageNumber: page.n,
    cluster: page.cluster,
    storyBeat: "blend-bay-washed-up-map",
    pageBeat: page.pageBeat,
    title: page.title,
    textType: page.textType,
    genre: page.genre,
    passage: {
      heading: page.heading,
      text: passage,
      sentences: page.heading ? [page.heading, ...page.sentences] : page.sentences,
      tappableWords: page.tappable.map(([word, kidMeaning]) => ({
        word,
        kidMeaning,
        solCodes: ["2.RV.1"],
      })),
    },
    vocabulary: page.vocab.map(([word, kidMeaning, returnsLater]) => ({
      word,
      kidMeaning,
      solCodes: ["2.RV.1"],
      returnsLater,
    })),
    decodable: {
      required: true,
      taughtPatterns: gradeTwo.taughtPatterns,
      irregularWords: gradeTwo.irregularWords,
      highFrequencyWords: gradeTwo.highFrequencyWords,
      allowedWords: [],
    },
    audioCues: {
      readAloud: "supported",
      speakerOnEveryPage: true,
      highlightWords: true,
      captions: true,
    },
    challengeTypes: ["sound-trail", "page-read", "word-chest", "meaning-check", "glow-read"],
    solCodes: informational
      ? ["2.FFR.3", "2.DSR", "2.RV.1", "2.RI.1", "2.RI.2"]
      : ["2.FFR.3", "2.DSR", "2.RV.1", "2.RL.1"],
    skillIds: informational ? INFO_SKILLS : LITERARY_SKILLS,
  };
}

function challengeBase(page, type, order, prompt, extra) {
  return {
    id: `challenge-2-p${page.n}-${type}`,
    kind: "challenge",
    challengeType: type,
    grade: "2",
    island: "blend-bay",
    storyId: page.id,
    storyBeat: "blend-bay-washed-up-map",
    pageNumber: page.n,
    cluster: page.cluster,
    mapNodeId: `node-2-p${page.n}-${type}`,
    orderOnPath: order,
    prompt,
    required: true,
    ...extra,
  };
}

function pageOrderStart(pageNumber) {
  return (pageNumber - 1) * 5 + Math.floor((pageNumber - 1) / 4) + 1;
}

const stories = [];
const challenges = [];

for (const page of pages) {
  const start = pageOrderStart(page.n);
  const informational = page.textType === "informational";
  const comprehensionCode = informational ? "2.RI.1" : "2.RL.1";
  const comprehensionSkill = informational ? "skill-2-ri-1" : "skill-2-rl-1";
  const previousMeaning =
    page.n === 1 ? [] : [`challenge-2-p${page.n - 1}-meaning-check`];
  if (page.n === 5) previousMeaning.push("challenge-2-cluster-1-review-gate");
  if (page.n === 9) previousMeaning.push("challenge-2-cluster-2-review-gate");

  const trailItems = page.trail.map(([target, task, labels]) => ({
    id: `g2-p${page.n}-trail-${target}`,
    task,
    target,
    solCodes: ["2.FFR.3"],
    choices: labels.map((label, choiceIndex) =>
      choice(`${label}-${choiceIndex}`, label, choiceIndex === 0),
    ),
  }));

  const pageReadQuestion = question(
    `g2-p${page.n}-page-check`,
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
    question(`g2-p${page.n}-chest-${word}`, ["2.RV.1"], ["skill-2-rv-1"], "vocabulary", prompt, [
      choice("right", right, true),
      choice("wrong", wrong, false),
    ]),
  );

  const meaningQuestions = page.meaning.map((item, index) => {
    const [prompt, right, wrongA, wrongB, kind, responseType] = item;
    const picture = responseType === "picture-choice";
    return question(
      page.n === 1 ? "g2-p1-where-map" : `g2-p${page.n}-meaning-${index + 1}`,
      informational ? [comprehensionCode, "2.RI.2"] : [comprehensionCode, "2.DSR"],
      informational ? [comprehensionSkill, "skill-2-ri-2"] : [comprehensionSkill, "skill-2-dsr"],
      kind,
      prompt,
      [
        choice(picture ? right.toLowerCase() : "right", right, true, picture ? "beach-sand" : undefined),
        choice(picture ? wrongA.toLowerCase() : "wrong-a", wrongA, false, picture ? "forest" : undefined),
        choice(picture ? wrongB.toLowerCase() : "wrong-b", wrongB, false, picture ? "cave" : undefined),
      ],
      { responseType: responseType ?? "text-choice" },
    );
  });

  const extraTexts = [
    ...trailItems.flatMap((item) => [item.task, item.target, ...item.choices.map((entry) => entry.label)]),
    pageReadQuestion.prompt,
    ...pageReadQuestion.choices.map((entry) => entry.label),
    ...chestQuestions.flatMap((item) => [item.prompt, ...item.choices.map((entry) => entry.label)]),
    ...meaningQuestions.flatMap((item) => [item.prompt, ...item.choices.map((entry) => entry.label)]),
    page.glowTwin ?? "",
  ];
  assertDecodable(page.id, [pageText(page), ...extraTexts]);

  const story = storyRecord(page);
  story.decodable.allowedWords = collectWords(page, extraTexts);
  stories.push(story);

  challenges.push(
    challengeBase(page, "sound-trail", start, "Read the word with the pattern just taught.", {
      passCondition: "completion",
      learningGoals: ["foundations"],
      solCodes: ["2.FFR.3"],
      skillIds: ["skill-2-ffr-3"],
      records: ["foundations-accuracy"],
      unlock: {
        opensAfter: previousMeaning,
        opensNodes: [`challenge-2-p${page.n}-page-read`],
        notes: page.n === 1 ? "First node on Blend Bay is open." : "Opens after the last page Meaning Check, and after a Review Gate when a cluster ends.",
      },
      payload: { trailKind: "pattern-word", items: trailItems },
    }),
  );

  challenges.push(
    challengeBase(page, "page-read", start + 1, "Read this page.", {
      passCondition: "comprehension",
      learningGoals: ["comprehension", "vocabulary", "fluency"],
      solCodes: informational ? ["2.DSR", "2.RI.1", "2.RI.2", "2.RV.1"] : ["2.DSR", "2.RL.1", "2.RV.1"],
      skillIds: informational
        ? ["skill-2-dsr", "skill-2-ri-1", "skill-2-ri-2", "skill-2-rv-1"]
        : ["skill-2-dsr", "skill-2-rl-1", "skill-2-rv-1"],
      records: ["literal-accuracy", "words-met"],
      unlock: {
        opensAfter: [`challenge-2-p${page.n}-sound-trail`],
        opensNodes: [`challenge-2-p${page.n}-word-chest`, `challenge-2-p${page.n}-meaning-check`],
      },
      questions: [pageReadQuestion],
      payload: {
        mode: "read-alone",
        highlightWords: true,
        tappableVocabulary: true,
        closingCheck: true,
      },
    }),
  );

  challenges.push(
    challengeBase(page, "word-chest", start + 2, "Find the word that fits.", {
      passCondition: "completion",
      learningGoals: ["vocabulary"],
      solCodes: ["2.RV.1"],
      skillIds: ["skill-2-rv-1"],
      records: ["words-met", "words-recognized-later"],
      unlock: {
        opensAfter: [`challenge-2-p${page.n}-page-read`],
        notes: "Word Chest can be done before or after Meaning Check.",
      },
      questions: chestQuestions,
      payload: { words: page.chest.map(([word]) => word), task: "sentence-fit" },
    }),
  );

  challenges.push(
    challengeBase(page, "meaning-check", start + 3, "Show what the page said.", {
      passCondition: "comprehension",
      learningGoals: ["comprehension"],
      solCodes: informational ? ["2.RI.1", "2.RI.2", "2.DSR"] : ["2.RL.1", "2.DSR"],
      skillIds: informational
        ? ["skill-2-ri-1", "skill-2-ri-2", "skill-2-dsr"]
        : ["skill-2-rl-1", "skill-2-dsr"],
      records: page.meaning.some((item) => item[4] === "inferential")
        ? ["literal-accuracy", "inferential-accuracy"]
        : page.meaning.some((item) => item[4] === "retell")
          ? ["literal-accuracy", "retell-success"]
          : ["literal-accuracy"],
      unlock: {
        opensAfter: [`challenge-2-p${page.n}-page-read`],
        opensNodes: [`challenge-2-p${page.n}-glow-read`],
        notes: "Glow Read opens after Meaning Check so the reread follows understanding.",
      },
      questions: meaningQuestions,
      payload: { focus: page.meaningFocus },
    }),
  );

  challenges.push(
    challengeBase(page, "glow-read", start + 4, "Read this page again with a smooth voice.", {
      passCondition: "fluency-practice",
      learningGoals: ["fluency"],
      solCodes: ["2.DSR"],
      skillIds: ["skill-2-dsr"],
      records: ["words-correct-per-minute", "reread-accuracy"],
      unlock: {
        opensAfter: [`challenge-2-p${page.n}-meaning-check`],
        notes: "Speed alone does not unlock the next node. An uneven reread does not erase a passed Meaning Check.",
      },
      payload: page.glowTwin
        ? {
            passageSource: "twin-passage",
            twinPassage: page.glowTwin,
            recordWordsCorrectPerMinute: true,
            speedUnlocksNextNode: false,
            encouragement: "That page glowed brighter.",
          }
        : {
            passageSource: "same-page",
            recordWordsCorrectPerMinute: true,
            speedUnlocksNextNode: false,
            encouragement: "That page glowed brighter.",
          },
    }),
  );

  const gate = gates.find((item) => item.afterPage === page.n);
  if (gate) {
    const clusterIds = pages.filter((item) => item.cluster === gate.cluster).map((item) => item.id);
    const gateQuestions = gate.questions.map((item, index) =>
      question(
        `g2-gate-${gate.cluster}-${index + 1}`,
        [item[4]],
        [item[5]],
        item[3],
        item[0],
        [choice("right", item[1], true), choice("wrong", item[2], false)],
      ),
    );
    assertDecodable(`gate-${gate.cluster}`, [
      gate.newPageText,
      ...gateQuestions.flatMap((item) => [item.prompt, ...item.choices.map((entry) => entry.label)]),
    ]);
    challenges.push({
      id: `challenge-2-cluster-${gate.cluster}-review-gate`,
      kind: "challenge",
      challengeType: "review-gate",
      grade: "2",
      island: "blend-bay",
      storyId: gate.storyId,
      storyBeat: "blend-bay-washed-up-map",
      pageNumber: null,
      cluster: gate.cluster,
      mapNodeId: `node-2-cluster-${gate.cluster}-review-gate`,
      orderOnPath: start + 5,
      prompt: "Read the new short page and answer the mixed questions.",
      required: true,
      passCondition: "comprehension",
      learningGoals: ["comprehension", "vocabulary"],
      solCodes: ["2.RL.1", "2.RI.1", "2.RV.1", "2.FFR.3"],
      skillIds: ["skill-2-rl-1", "skill-2-ri-1", "skill-2-rv-1", "skill-2-ffr-3"],
      records: ["literal-accuracy", "words-recognized-later"],
      unlock: {
        opensAfter: clusterIds.map((_, index) => {
          const pageNumber = (gate.cluster - 1) * 4 + index + 1;
          return `challenge-2-p${pageNumber}-meaning-check`;
        }),
        retryChallengeId: gate.retry,
        notes: "The gate opens after its cluster of pages. Missing it keeps the gate closed and offers the missed skill again.",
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

const outDir = join(root, "blend-bay");
for (const gate of gates) {
  const clusterStories = stories.filter((story) => story.cluster === gate.cluster);
  const gateWords = tokens(gate.newPageText);
  for (const story of clusterStories) {
    story.decodable.allowedWords = unique([...story.decodable.allowedWords, ...gateWords]);
  }
}

writeFileSync(join(outDir, "stories.json"), `${JSON.stringify({ solYear: 2024, records: stories }, null, 2)}\n`);
writeFileSync(
  join(outDir, "challenges.json"),
  `${JSON.stringify({ solYear: 2024, records: challenges }, null, 2)}\n`,
);
console.log(`Wrote ${stories.length} Blend Bay stories and ${challenges.length} challenges.`);
