#!/usr/bin/env node
/**
 * Writes the Letter Lagoon kindergarten chapter and the Sound Shore grade 1 chapter.
 * Run: node content/build-foundations.mjs
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { untaughtGradeOneWords, untaughtKindergartenWords } from "./k2-phonics.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const phonics = JSON.parse(readFileSync(join(root, "phonics-scope.json"), "utf8"));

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
    spokenPrompt: extra.spokenPrompt ?? prompt,
    responseType: extra.responseType ?? "picture-choice",
    choices,
    ...extra,
  };
}

function pageText(page) {
  return [page.heading, ...page.sentences].filter(Boolean).join(" ");
}

const kindergartenPages = [
  {
    n: 1,
    cluster: 1,
    id: "story-k-p1-pip-mat",
    title: "Pip on the Mat",
    textType: "literary",
    genre: "realistic-fiction",
    pageBeat: "Pip sits on a mat so the child can follow the first readable marks.",
    heading: null,
    sentences: ["Pip sat on a mat.", "I see Pip."],
    tappable: [["mat", "A mat is a small rug on the floor."]],
    vocab: [
      ["mat", "A mat is a small rug on the floor.", true],
      ["sat", "Sat means the fox is sitting now.", false],
      ["see", "See means to look with your eyes.", false],
    ],
    trail: [
      ["mat", "Tap the letter that starts mat.", "m", [["m", "mat", true], ["s", "sun", false], ["t", "top", false]]],
    ],
    pageQuestion: ["What did Pip do?", "Pip sat on a mat.", "fox-on-mat", "Pip ran up a hill.", "fox-on-hill"],
    chest: [
      ["mat", "A mat is a small ____.", "rug", "mat", "sun", "sun"],
      ["sat", "Sat means Pip is ____.", "sitting", "fox-on-mat", "running", "fox-on-hill"],
      ["see", "See means to look with your ____.", "eyes", "sun", "hat", "hat"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["Who sat on the mat?", "Pip", "fox", "the sun", "sun", "literal"],
      ["Where did Pip sit?", "on a mat", "mat", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 2,
    cluster: 1,
    id: "story-k-p2-a-mat",
    title: "A Mat",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page uses a heading to tell what a mat is.",
    heading: "A Mat",
    sentences: ["A mat is a rug.", "Pip can sit on a mat."],
    tappable: [["rug", "A rug is a small cloth on the floor."]],
    vocab: [
      ["rug", "A rug is a small cloth on the floor.", true],
      ["mat", "A mat is a small rug on the floor.", true],
      ["sit", "Sit means to rest on a seat or the floor.", false],
    ],
    trail: [
      ["rug", "Tap the letter that starts rug.", "r", [["r", "rug", true], ["m", "mat", false], ["s", "sun", false]]],
    ],
    pageQuestion: ["What is a mat?", "a rug", "rug", "the sun", "sun"],
    chest: [
      ["rug", "A rug is a small cloth on the ____.", "floor", "rug", "sun", "sun"],
      ["mat", "Pip can sit on a ____.", "mat", "mat", "log", "log"],
      ["sit", "Sit means to ____ on a mat.", "rest", "fox-on-mat", "run", "fox-on-hill"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Mat", "mat", "The Sun", "sun", "literal"],
      ["Who can sit on a mat?", "Pip", "fox", "a bug", "bug", "literal"],
    ],
  },
  {
    n: 3,
    cluster: 1,
    id: "story-k-p3-hot-sun",
    title: "The Hot Sun",
    textType: "literary",
    genre: "realistic-fiction",
    pageBeat: "The sun is hot, so Pip sits in a hat on the mat.",
    heading: null,
    sentences: ["The sun is hot.", "Pip sat in a hat."],
    tappable: [["hot", "Hot means the sun feels warm."]],
    vocab: [
      ["hot", "Hot means the sun feels warm.", true],
      ["sun", "The sun is the bright star in the sky.", false],
      ["hat", "A hat is a cover for the head.", true],
    ],
    trail: [
      ["sun", "Tap the letter that starts sun.", "s", [["s", "sun", true], ["h", "hat", false], ["m", "mat", false]]],
    ],
    pageQuestion: ["How is the sun?", "hot", "sun", "a hat", "hat"],
    chest: [
      ["hot", "Hot means the sun feels ____.", "warm", "sun", "wet", "fish"],
      ["sun", "The sun is the bright ____ in the sky.", "star", "sun", "mat", "mat"],
      ["hat", "A hat is a cover for the ____.", "head", "hat", "mat", "mat"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["What is hot?", "the sun", "sun", "a mat", "mat", "literal"],
      ["Where did Pip sit?", "in a hat", "hat", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 4,
    cluster: 1,
    id: "story-k-p4-the-sun",
    title: "The Sun",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells that the sun is hot and a hat can sit on a head.",
    heading: "The Sun",
    sentences: ["The sun is hot.", "A hat can sit."],
    tappable: [["hat", "A hat is a cover for the head."]],
    vocab: [
      ["sun", "The sun is the bright star in the sky.", true],
      ["hat", "A hat is a cover for the head.", true],
      ["hot", "Hot means the sun feels warm.", true],
    ],
    trail: [
      ["hat", "Tap the letter that starts hat.", "h", [["h", "hat", true], ["s", "sun", false], ["p", "pin", false]]],
    ],
    pageQuestion: ["What can sit in the hot sun?", "a hat", "hat", "a bug", "bug"],
    chest: [
      ["sun", "The sun can feel ____.", "hot", "sun", "a log", "log"],
      ["hat", "A hat can ____ on a head.", "sit", "hat", "run", "fox-on-hill"],
      ["hot", "Hot means the sun feels ____.", "warm", "sun", "a log", "log"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "The Sun", "sun", "A Mat", "mat", "literal"],
      ["What can a hat do?", "sit", "hat", "sit on a log", "log", "literal"],
    ],
  },
  {
    n: 5,
    cluster: 2,
    id: "story-k-p5-pin-map",
    title: "A Pin on the Map",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Pip taps a pin on a map so the first lagoon marks can be read.",
    heading: null,
    sentences: ["Pip can tap a pin.", "The pin is on a map."],
    tappable: [
      ["pin", "A pin is a small pointed marker."],
      ["map", "A map is a drawing that shows a place."],
    ],
    vocab: [
      ["pin", "A pin is a small pointed marker.", true],
      ["map", "A map is a drawing that shows a place.", true],
      ["tap", "Tap means to touch lightly.", false],
    ],
    trail: [
      ["pin", "Blend the sounds and tap pin.", "pin", [["pin", "pin", true], ["pan", "pan", false], ["sun", "sun", false]]],
    ],
    pageQuestion: ["Where is the pin?", "on a map", "map", "on a log", "log"],
    chest: [
      ["pin", "A pin is a small pointed ____.", "marker", "pin", "sun", "sun"],
      ["map", "A map is a drawing that shows a ____.", "place", "map", "hat", "hat"],
      ["tap", "Tap means to touch ____.", "lightly", "pin", "run", "fox-on-hill"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["What can Pip tap?", "a pin", "pin", "the sun", "sun", "literal"],
      ["Where is the pin?", "on a map", "map", "on a bug", "bug", "literal"],
    ],
  },
  {
    n: 6,
    cluster: 2,
    id: "story-k-p6-a-pin",
    title: "A Pin",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells how a pin can mark a map.",
    heading: "A Pin",
    sentences: ["A pin can tap a map.", "The pin is on the mat."],
    tappable: [["pin", "A pin is a small pointed marker."]],
    vocab: [
      ["pin", "A pin is a small pointed marker.", true],
      ["map", "A map is a drawing that shows a place.", true],
      ["mat", "A mat is a small rug on the floor.", true],
    ],
    trail: [
      ["map", "Blend the sounds and tap map.", "map", [["map", "map", true], ["mop", "mop", false], ["mat", "mat", false]]],
    ],
    pageQuestion: ["What can a pin tap?", "a map", "map", "the sun", "sun"],
    chest: [
      ["pin", "A pin can tap a ____.", "map", "map", "sun", "sun"],
      ["map", "A map shows a ____.", "place", "map", "hat", "hat"],
      ["mat", "The pin is on the ____.", "mat", "mat", "log", "log"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Pin", "pin", "The Sun", "sun", "literal"],
      ["Where is the pin?", "on the mat", "mat", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 7,
    cluster: 2,
    id: "story-k-p7-bug-log",
    title: "A Bug on a Log",
    textType: "literary",
    genre: "realistic-fiction",
    pageBeat: "Pip sees a bug on a log and reads the short words on the page.",
    heading: null,
    sentences: ["A bug is on a log.", "Pip can see the bug."],
    tappable: [
      ["bug", "A bug is a small insect."],
      ["log", "A log is a piece of wood."],
    ],
    vocab: [
      ["bug", "A bug is a small insect.", true],
      ["log", "A log is a piece of wood.", true],
      ["see", "See means to look with your eyes.", true],
    ],
    trail: [
      ["bug", "Blend the sounds and tap bug.", "bug", [["bug", "bug", true], ["bag", "bag", false], ["sun", "sun", false]]],
    ],
    pageQuestion: ["Where is the bug?", "on a log", "log", "on a hat", "hat"],
    chest: [
      ["bug", "A bug is a small ____.", "insect", "bug", "sun", "sun"],
      ["log", "A log is a piece of ____.", "wood", "log", "mat", "mat"],
      ["see", "Pip can ____ the bug.", "see", "fox", "sit", "fox-on-mat"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["What is on a log?", "a bug", "bug", "a hat", "hat", "literal"],
      ["Who can see the bug?", "Pip", "fox", "the sun", "sun", "literal"],
    ],
  },
  {
    n: 8,
    cluster: 2,
    id: "story-k-p8-a-bug",
    title: "A Bug",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells that a bug can sit on a log.",
    heading: "A Bug",
    sentences: ["A bug can sit on a log.", "The bug is not a fish."],
    tappable: [["fish", "A fish is an animal that lives in water."]],
    vocab: [
      ["bug", "A bug is a small insect.", true],
      ["fish", "A fish is an animal that lives in water.", true],
      ["log", "A log is a piece of wood.", true],
    ],
    trail: [
      ["fish", "Tap the letters that start fish.", "f", [["f", "fish", true], ["b", "bug", false], ["l", "log", false]]],
    ],
    pageQuestion: ["What is the bug not?", "a fish", "fish", "a log", "log"],
    chest: [
      ["bug", "A bug can sit on a ____.", "log", "log", "hat", "hat"],
      ["fish", "A fish lives in ____.", "water", "fish", "log", "log"],
      ["log", "A log is a piece of ____.", "wood", "log", "sun", "sun"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Bug", "bug", "A Pin", "pin", "literal"],
      ["Where can a bug sit?", "on a log", "log", "in a hat", "hat", "literal"],
    ],
  },
  {
    n: 9,
    cluster: 3,
    id: "story-k-p9-dim-hut",
    title: "The Dim Hut",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "A small hut is dim, and Pip can sit by the first lagoon marks.",
    heading: null,
    sentences: ["The hut is dim.", "Pip sat in the hut."],
    tappable: [
      ["hut", "A hut is a small house."],
      ["dim", "Dim means not bright."],
    ],
    vocab: [
      ["hut", "A hut is a small house.", true],
      ["dim", "Dim means not bright.", true],
      ["sat", "Sat means the fox is sitting now.", true],
    ],
    trail: [
      ["dim", "Blend the sounds and tap dim.", "dim", [["dim", "dim", true], ["dam", "dam", false], ["sun", "sun", false]]],
    ],
    pageQuestion: ["How is the hut?", "dim", "hut", "hot", "sun"],
    chest: [
      ["hut", "A hut is a small ____.", "house", "hut", "sun", "sun"],
      ["dim", "Dim means not ____.", "bright", "hut", "hot", "sun"],
      ["sat", "Pip ____ in the hut.", "sat", "fox", "ran", "fox-on-hill"],
    ],
    meaningFocus: "beginning-middle-end",
    meaning: [
      ["What is dim?", "the hut", "hut", "the sun", "sun", "literal"],
      ["Where did Pip sit?", "in the hut", "hut", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 10,
    cluster: 3,
    id: "story-k-p10-a-lid",
    title: "A Lid",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells that a lid can sit on a pot.",
    heading: "A Lid",
    sentences: ["A lid is on a pot.", "Pip can tap the lid."],
    tappable: [
      ["lid", "A lid is a cover for a pot."],
      ["pot", "A pot is a deep dish for cooking."],
    ],
    vocab: [
      ["lid", "A lid is a cover for a pot.", true],
      ["pot", "A pot is a deep dish for cooking.", true],
      ["tap", "Tap means to touch lightly.", true],
    ],
    trail: [
      ["lid", "Blend the sounds and tap lid.", "lid", [["lid", "lid", true], ["lad", "lad", false], ["log", "log", false]]],
    ],
    pageQuestion: ["Where is the lid?", "on a pot", "pot", "on a bug", "bug"],
    chest: [
      ["lid", "A lid is a cover for a ____.", "pot", "pot", "sun", "sun"],
      ["pot", "A pot is a deep ____.", "dish", "pot", "log", "log"],
      ["tap", "Pip can ____ the lid.", "tap", "lid", "sit", "fox-on-mat"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Lid", "lid", "A Bug", "bug", "literal"],
      ["What can Pip tap?", "the lid", "lid", "the sun", "sun", "literal"],
    ],
  },
  {
    n: 11,
    cluster: 3,
    id: "story-k-p11-we-lit",
    title: "We Lit It",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Pip and the child light the first small lagoon lantern marks.",
    heading: null,
    sentences: ["Pip and I lit the hut.", "The hut is not dim."],
    tappable: [["lit", "Lit means giving light."]],
    vocab: [
      ["lit", "Lit means giving light.", true],
      ["dim", "Dim means not bright.", true],
      ["hut", "A hut is a small house.", true],
    ],
    trail: [
      ["lit", "Blend the sounds and tap lit.", "lit", [["lit", "lit", true], ["lid", "lid", false], ["log", "log", false]]],
    ],
    pageQuestion: ["What did Pip and I do?", "lit the hut", "hut", "sat on a hill", "fox-on-hill"],
    chest: [
      ["lit", "Lit means giving ____.", "light", "hut", "sun", "sun"],
      ["dim", "The hut is not ____ now.", "dim", "hut", "hot", "sun"],
      ["hut", "We lit the ____.", "hut", "hut", "bug", "bug"],
    ],
    meaningFocus: "beginning-middle-end",
    meaning: [
      ["Who lit the hut?", "Pip and I", "fox", "a bug", "bug", "literal"],
      ["Is the hut dim now?", "no", "hut", "yes", "sun", "literal"],
    ],
  },
  {
    n: 12,
    cluster: 3,
    id: "story-k-p12-hut-lit",
    title: "The Hut Is Lit",
    textType: "informational",
    genre: "informational",
    pageBeat: "The last lagoon page tells that the small hut is lit.",
    heading: "The Hut Is Lit",
    sentences: ["The hut is lit.", "We can see."],
    tappable: [["lit", "Lit means giving light."]],
    vocab: [
      ["lit", "Lit means giving light.", true],
      ["hut", "A hut is a small house.", true],
      ["see", "See means to look with your eyes.", true],
    ],
    trail: [
      ["hut", "Blend the sounds and tap hut.", "hut", [["hut", "hut", true], ["hat", "hat", false], ["hot", "sun", false]]],
    ],
    pageQuestion: ["How is the hut?", "lit", "hut", "dim", "sun"],
    chest: [
      ["lit", "The hut is ____.", "lit", "hut", "dim", "sun"],
      ["hut", "The ____ is lit.", "hut", "hut", "bug", "bug"],
      ["see", "We can ____ now.", "see", "fox", "sit", "fox-on-mat"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "The Hut Is Lit", "hut", "A Lid", "lid", "literal"],
      ["What can we do now?", "see", "fox", "sit on a hill", "fox-on-hill", "literal"],
    ],
  },
];

const kindergartenGates = [
  {
    cluster: 1,
    afterPage: 4,
    storyId: "story-k-p4-the-sun",
    newPageText: "Pip sat on a mat. The sun is hot. A hat can sit.",
    questions: [
      ["Tap the mat.", "mat", "mat", "sun", "sun", "vocabulary", "K.RV.1", "skill-k-rv-1"],
      ["Who sat on the mat?", "Pip", "fox", "the sun", "sun", "literal", "K.RL.1", "skill-k-rl-1"],
      ["What can sit in the hot sun?", "a hat", "hat", "a bug", "bug", "literal", "K.RI.1", "skill-k-ri-1"],
    ],
    retry: "challenge-k-p3-meaning-check",
  },
  {
    cluster: 2,
    afterPage: 8,
    storyId: "story-k-p8-a-bug",
    newPageText: "A pin is on a map. A bug is on a log. Pip can see.",
    questions: [
      ["Tap the pin.", "pin", "pin", "log", "log", "vocabulary", "K.RV.1", "skill-k-rv-1"],
      ["Where is the bug?", "on a log", "log", "on a hat", "hat", "literal", "K.RL.1", "skill-k-rl-1"],
      ["What is on a map?", "a pin", "pin", "the sun", "sun", "literal", "K.RI.1", "skill-k-ri-1"],
    ],
    retry: "challenge-k-p7-meaning-check",
  },
  {
    cluster: 3,
    afterPage: 12,
    storyId: "story-k-p12-hut-lit",
    newPageText: "The hut is lit. We can see. Pip sat in the hut.",
    questions: [
      ["Tap the hut.", "hut", "hut", "bug", "bug", "vocabulary", "K.RV.1", "skill-k-rv-1"],
      ["How is the hut?", "lit", "hut", "dim", "sun", "literal", "K.RI.1", "skill-k-ri-1"],
      ["Who sat in the hut?", "Pip", "fox", "a fish", "fish", "literal", "K.RL.1", "skill-k-rl-1"],
    ],
    retry: "challenge-k-p11-meaning-check",
  },
];

const gradeOnePages = [
  {
    n: 1,
    cluster: 1,
    id: "story-1-p1-rain-ship",
    title: "Rain on the Ship",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Rain on the shore uncovers a small ship the child can read about.",
    heading: null,
    sentences: ["The rain hits the ship.", "Pip is on the sand."],
    tappable: [["rain", "Rain is water that falls from clouds."]],
    vocab: [
      ["rain", "Rain is water that falls from clouds.", true],
      ["ship", "A ship is a boat that can carry people.", false],
      ["sand", "Sand is the tiny grains on a beach.", false],
    ],
    trail: [
      ["rain", "Blend and read the vowel-team word.", "rain", [["rain", "rain", true], ["ran", "ran", false], ["run", "run", false]]],
      ["ship", "Read the word with sh.", "ship", [["ship", "ship", true], ["sip", "sip", false], ["shop", "shop", false]]],
    ],
    pageQuestion: ["What hits the ship?", "the rain", "rain", "the sand", "sand"],
    chest: [
      ["rain", "Rain is water that falls from ____.", "clouds", "rain", "sand", "sand"],
      ["ship", "A ship is a ____ that can carry people.", "boat", "ship", "fox", "fox"],
      ["sand", "Sand is on the ____.", "beach", "sand", "ship", "ship"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["What hits the ship?", "the rain", "rain", "Pip", "fox", "literal"],
      ["Where is Pip?", "on the sand", "sand", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 2,
    cluster: 1,
    id: "story-1-p2-what-rain-is",
    title: "What Rain Is",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page uses a heading to tell what rain is.",
    heading: "Rain Is Water",
    sentences: ["Rain is water from a cloud.", "Rain can hit a ship."],
    tappable: [
      ["cloud", "A cloud is a white or gray puff in the sky."],
      ["water", "Water is what rain is made of."],
    ],
    vocab: [
      ["cloud", "A cloud is a white or gray puff in the sky.", true],
      ["water", "Water is what rain is made of.", true],
      ["rain", "Rain is water that falls from clouds.", true],
    ],
    trail: [
      ["cloud", "Read the vowel-team word.", "cloud", [["cloud", "cloud", true], ["clad", "clad", false], ["click", "click", false]]],
      ["water", "Read the two-part word.", "water", [["water", "water", true], ["waiter", "waiter", false], ["winter", "winter", false]]],
    ],
    pageQuestion: ["What is rain?", "water from a cloud", "rain", "sand", "sand"],
    chest: [
      ["cloud", "A cloud is a puff in the ____.", "sky", "cloud", "sand", "sand"],
      ["water", "Rain is ____.", "water", "rain", "sand", "sand"],
      ["rain", "Rain can hit a ____.", "ship", "ship", "fox", "fox"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Rain Is Water", "rain", "The Ship", "ship", "literal"],
      ["What can rain hit?", "a ship", "ship", "a fox", "fox", "literal"],
    ],
  },
  {
    n: 3,
    cluster: 1,
    id: "story-1-p3-note-sand",
    title: "A Note on the Sand",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Pip finds a note on the sand and reads it so a voice can return.",
    heading: null,
    sentences: ["Pip can read a note.", "The note is on the sand."],
    tappable: [["note", "A note is a short written message."]],
    vocab: [
      ["note", "A note is a short written message.", true],
      ["read", "Read means to look at words and know them.", true],
      ["sand", "Sand is the tiny grains on a beach.", true],
    ],
    trail: [
      ["note", "Read the silent-e word.", "note", [["note", "note", true], ["not", "not", false], ["nut", "nut", false]]],
      ["read", "Read the vowel-team word.", "read", [["read", "read", true], ["red", "red", false], ["rid", "rid", false]]],
    ],
    pageQuestion: ["What can Pip read?", "a note", "note", "the rain", "rain"],
    chest: [
      ["note", "A note is a short written ____.", "message", "note", "sand", "sand"],
      ["read", "Read means to look at ____.", "words", "note", "sand", "sand"],
      ["sand", "The note is on the ____.", "sand", "sand", "ship", "ship"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["Who can read a note?", "Pip", "fox", "a ship", "ship", "literal"],
      ["Where is the note?", "on the sand", "sand", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 4,
    cluster: 1,
    id: "story-1-p4-a-note",
    title: "A Note",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells that a note can carry a voice back to the shore.",
    heading: "A Note Has Words",
    sentences: ["A note has words.", "Pip can read the note to the shore."],
    tappable: [["shore", "A shore is the land beside the water."]],
    vocab: [
      ["note", "A note is a short written message.", true],
      ["shore", "A shore is the land beside the water.", true],
      ["words", "Words are the marks a keeper reads.", false],
    ],
    trail: [
      ["shore", "Read the word with sh.", "shore", [["shore", "shore", true], ["sore", "sore", false], ["share", "share", false]]],
    ],
    pageQuestion: ["What does a note have?", "words", "note", "sand", "sand"],
    chest: [
      ["note", "Pip can read the ____.", "note", "note", "ship", "ship"],
      ["shore", "A shore is land beside the ____.", "water", "shore", "fox", "fox"],
      ["words", "A note has ____ a keeper can read.", "words", "note", "rain", "rain"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Note Has Words", "note", "Rain Is Water", "rain", "literal"],
      ["Who can read the note?", "Pip", "fox", "a ship", "ship", "literal"],
    ],
  },
  {
    n: 5,
    cluster: 2,
    id: "story-1-p5-dim-shore",
    title: "The Dim Shore Lamp",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "A shore lamp is dim, so Pip reads the note to find the wick.",
    heading: null,
    sentences: ["The shore lamp is dim.", "Pip said, I can read the note."],
    tappable: [
      ["lamp", "A lamp is a light with a wick."],
      ["dim", "Dim means not bright."],
    ],
    vocab: [
      ["lamp", "A lamp is a light with a wick.", true],
      ["dim", "Dim means not bright.", true],
      ["shore", "A shore is the land beside the water.", true],
    ],
    trail: [
      ["lamp", "Read the word with the ending blend.", "lamp", [["lamp", "lamp", true], ["limp", "limp", false], ["lump", "lump", false]]],
      ["dim", "Read the short word.", "dim", [["dim", "dim", true], ["dam", "dam", false], ["dome", "dome", false]]],
    ],
    pageQuestion: ["How is the shore lamp?", "dim", "lamp", "hot", "sun"],
    chest: [
      ["lamp", "A lamp is a ____ with a wick.", "light", "lamp", "ship", "ship"],
      ["dim", "Dim means not ____.", "bright", "lamp", "rain", "rain"],
      ["shore", "The lamp is on the ____.", "shore", "shore", "hill", "fox-on-hill"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["What is dim?", "the shore lamp", "lamp", "the rain", "rain", "literal"],
      ["What can Pip read?", "the note", "note", "the sand", "sand", "literal"],
    ],
  },
  {
    n: 6,
    cluster: 2,
    id: "story-1-p6-shore-lamps",
    title: "Shore Lamps",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells how a shore lamp stays lit.",
    heading: "A Lamp Needs a Wick",
    sentences: ["A shore lamp has a wick.", "The wick can keep the lamp lit."],
    tappable: [["wick", "A wick is the string that burns in a lamp."]],
    vocab: [
      ["wick", "A wick is the string that burns in a lamp.", true],
      ["lamp", "A lamp is a light with a wick.", true],
      ["lit", "Lit means giving light.", false],
    ],
    trail: [
      ["wick", "Read the word with ck.", "wick", [["wick", "wick", true], ["week", "week", false], ["wake", "wake", false]]],
    ],
    pageQuestion: ["What does a shore lamp have?", "a wick", "wick", "a note", "note"],
    chest: [
      ["wick", "A wick is the string that ____ in a lamp.", "burns", "wick", "sits", "fox-on-mat"],
      ["lamp", "A shore lamp has a ____.", "wick", "wick", "note", "note"],
      ["lit", "A wick can keep the lamp ____.", "lit", "lamp", "dim", "sun"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "A Lamp Needs a Wick", "lamp", "A Note Has Words", "note", "literal"],
      ["What can keep the lamp lit?", "the wick", "wick", "the rain", "rain", "literal"],
    ],
  },
  {
    n: 7,
    cluster: 2,
    id: "story-1-p7-fog-ship",
    title: "Fog on the Ship",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Fog hides the ship, so Pip reads the note again.",
    heading: null,
    sentences: ["The fog hid the ship.", "Pip said, I can read the note."],
    tappable: [
      ["fog", "Fog is a thick cloud that sits near the ground."],
      ["hid", "Hid means kept out of sight."],
    ],
    vocab: [
      ["fog", "Fog is a thick cloud that sits near the ground.", true],
      ["hid", "Hid means kept out of sight.", false],
      ["ship", "A ship is a boat that can carry people.", true],
    ],
    trail: [
      ["fog", "Read the short word.", "fog", [["fog", "fog", true], ["fig", "fig", false], ["fan", "fan", false]]],
      ["hid", "Read the short word.", "hid", [["hid", "hid", true], ["had", "had", false], ["hod", "hod", false]]],
    ],
    pageQuestion: ["What hid the ship?", "the fog", "fog", "the rain", "rain"],
    chest: [
      ["fog", "Fog can hide a ____.", "ship", "ship", "note", "note"],
      ["hid", "Hid means kept out of ____.", "sight", "fog", "sand", "sand"],
      ["ship", "The fog hid the ____.", "ship", "ship", "fox", "fox"],
    ],
    meaningFocus: "problem",
    meaning: [
      ["What is the problem?", "The fog hid the ship.", "fog", "Pip sat on a mat.", "fox-on-mat", "literal"],
      ["What can Pip read?", "the note", "note", "the sand", "sand", "literal"],
    ],
  },
  {
    n: 8,
    cluster: 2,
    id: "story-1-p8-fog",
    title: "Fog",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells how fog can hide a ship on the shore.",
    heading: "Fog Can Hide",
    sentences: ["Fog is a thick cloud.", "Fog can hide a ship on the shore."],
    tappable: [["hide", "Hide means to keep something from being seen."]],
    vocab: [
      ["fog", "Fog is a thick cloud that sits near the ground.", true],
      ["hide", "Hide means to keep something from being seen.", true],
      ["shore", "A shore is the land beside the water.", true],
    ],
    trail: [
      ["hide", "Read the silent-e word.", "hide", [["hide", "hide", true], ["hid", "hid", false], ["had", "had", false]]],
    ],
    pageQuestion: ["What is fog?", "a thick cloud", "fog", "a ship", "ship"],
    chest: [
      ["fog", "Fog is a thick ____.", "cloud", "cloud", "ship", "ship"],
      ["hide", "Fog can ____ a ship.", "hide", "fog", "read", "note"],
      ["shore", "A ship can sit on the ____.", "shore", "shore", "hill", "fox-on-hill"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Fog Can Hide", "fog", "Shore Lamps", "lamp", "literal"],
      ["What can fog hide?", "a ship", "ship", "a note", "note", "literal"],
    ],
  },
  {
    n: 9,
    cluster: 3,
    id: "story-1-p9-keeper-lamp",
    title: "The Keeper and the Lamp",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "A keeper reads the note, and the shore lamp can be lit.",
    heading: null,
    sentences: ["The keeper can read the note.", "The shore lamp is lit."],
    tappable: [["keeper", "A keeper is a person who cares for a lantern."]],
    vocab: [
      ["keeper", "A keeper is a person who cares for a lantern.", true],
      ["note", "A note is a short written message.", true],
      ["lit", "Lit means giving light.", true],
    ],
    trail: [
      ["keeper", "Read the two-part word.", "keeper", [["keeper", "keeper", true], ["kicker", "kicker", false], ["copper", "copper", false]]],
    ],
    pageQuestion: ["Who can read the note?", "the keeper", "fox", "the ship", "ship"],
    chest: [
      ["keeper", "A keeper cares for a ____.", "lantern", "lamp", "ship", "ship"],
      ["note", "The keeper can read the ____.", "note", "note", "fog", "fog"],
      ["lit", "The shore lamp is ____.", "lit", "lamp", "dim", "sun"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["Who can read the note?", "the keeper", "fox", "the fog", "fog", "literal"],
      ["How is the shore lamp?", "lit", "lamp", "dim", "sun", "literal"],
    ],
  },
  {
    n: 10,
    cluster: 3,
    id: "story-1-p10-keepers",
    title: "Keepers Read Notes",
    textType: "informational",
    genre: "informational",
    pageBeat: "An informational page tells that keepers read notes to light shore lamps.",
    heading: "Keepers Read",
    sentences: ["A keeper can read a note.", "A lit lamp can help the shore."],
    tappable: [["keeper", "A keeper is a person who cares for a lantern."]],
    vocab: [
      ["keeper", "A keeper is a person who cares for a lantern.", true],
      ["note", "A note is a short written message.", true],
      ["help", "Help means to make something easier.", false],
    ],
    trail: [
      ["help", "Read the short word with the ending blend.", "help", [["help", "help", true], ["held", "held", false], ["heap", "heap", false]]],
    ],
    pageQuestion: ["Who can read a note?", "a keeper", "fox", "a ship", "ship"],
    chest: [
      ["keeper", "A keeper can read a ____.", "note", "note", "fog", "fog"],
      ["note", "A note has ____.", "words", "note", "sand", "sand"],
      ["help", "A lit lamp can ____ the shore.", "help", "lamp", "hide", "fog"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "Keepers Read", "fox", "Fog Can Hide", "fog", "literal"],
      ["What can a lit lamp do?", "help the shore", "lamp", "hide the ship", "ship", "literal"],
    ],
  },
  {
    n: 11,
    cluster: 3,
    id: "story-1-p11-voices",
    title: "Voices on the Shore",
    textType: "literary",
    genre: "fantasy",
    pageBeat: "Voices return to the shore as the child reads the first shore pages.",
    heading: null,
    sentences: ["Pip can hear a voice.", "The voice is on the shore."],
    tappable: [["voice", "A voice is the sound a person makes when speaking."]],
    vocab: [
      ["voice", "A voice is the sound a person makes when speaking.", true],
      ["hear", "Hear means to take in a sound.", false],
      ["shore", "A shore is the land beside the water.", true],
    ],
    trail: [
      ["voice", "Read the silent-e word with oi.", "voice", [["voice", "voice", true], ["vice", "vice", false], ["vase", "vase", false]]],
      ["hear", "Read the vowel-team word.", "hear", [["hear", "hear", true], ["her", "her", false], ["hair", "hair", false]]],
    ],
    pageQuestion: ["What can Pip hear?", "a voice", "voice", "the rain", "rain"],
    chest: [
      ["voice", "A voice is a sound a person makes when ____.", "speaking", "voice", "sitting", "fox-on-mat"],
      ["hear", "Hear means to take in a ____.", "sound", "voice", "sand", "sand"],
      ["shore", "The voice is on the ____.", "shore", "shore", "hill", "fox-on-hill"],
    ],
    meaningFocus: "who-where-what",
    meaning: [
      ["Who can hear a voice?", "Pip", "fox", "the ship", "ship", "literal"],
      ["Where is the voice?", "on the shore", "shore", "on a hill", "fox-on-hill", "literal"],
    ],
  },
  {
    n: 12,
    cluster: 3,
    id: "story-1-p12-shore-lit",
    title: "The Shore Is Lit",
    textType: "informational",
    genre: "informational",
    pageBeat: "The last shore page tells that reading the notes lit the shore lamp.",
    heading: "The Shore Is Lit",
    sentences: ["The shore lamp is lit.", "Pip can read on the shore."],
    tappable: [["lit", "Lit means giving light."]],
    vocab: [
      ["lit", "Lit means giving light.", true],
      ["shore", "A shore is the land beside the water.", true],
      ["read", "Read means to look at words and know them.", true],
    ],
    trail: [
      ["read", "Read the vowel-team word again.", "read", [["read", "read", true], ["red", "red", false], ["rid", "rid", false]]],
    ],
    pageQuestion: ["How is the shore lamp?", "lit", "lamp", "dim", "sun"],
    chest: [
      ["lit", "The shore lamp is ____.", "lit", "lamp", "dim", "sun"],
      ["shore", "Pip can read on the ____.", "shore", "shore", "hill", "fox-on-hill"],
      ["read", "Pip can ____ on the shore.", "read", "note", "hide", "fog"],
    ],
    meaningFocus: "heading",
    meaning: [
      ["What is the heading of this page?", "The Shore Is Lit", "lamp", "Fog Can Hide", "fog", "literal"],
      ["Where can Pip read?", "on the shore", "shore", "on a hill", "fox-on-hill", "literal"],
    ],
  },
];

const gradeOneGates = [
  {
    cluster: 1,
    afterPage: 4,
    storyId: "story-1-p4-a-note",
    newPageText: "Pip can read a note on the sand. The rain hits the ship.",
    questions: [
      ["Which word means a short written message?", "note", "note", "sand", "sand", "vocabulary", "1.RV.1", "skill-1-rv-1"],
      ["Where is the note?", "on the sand", "sand", "on a hill", "fox-on-hill", "literal", "1.RL.1", "skill-1-rl-1"],
      ["What hits the ship?", "the rain", "rain", "the fog", "fog", "literal", "1.RI.1", "skill-1-ri-1"],
    ],
    retry: "challenge-1-p3-meaning-check",
  },
  {
    cluster: 2,
    afterPage: 8,
    storyId: "story-1-p8-fog",
    newPageText: "The shore lamp is dim. The fog can hide a ship.",
    questions: [
      ["Which word means not bright?", "dim", "lamp", "lit", "sun", "vocabulary", "1.RV.1", "skill-1-rv-1"],
      ["What can fog hide?", "a ship", "ship", "a note", "note", "literal", "1.RI.1", "skill-1-ri-1"],
      ["How is the shore lamp?", "dim", "lamp", "lit", "sun", "literal", "1.RL.1", "skill-1-rl-1"],
    ],
    retry: "challenge-1-p7-meaning-check",
  },
  {
    cluster: 3,
    afterPage: 12,
    storyId: "story-1-p12-shore-lit",
    newPageText: "The keeper can read the note. The shore lamp is lit.",
    questions: [
      ["Which word means a person who cares for a lantern?", "keeper", "fox", "ship", "ship", "vocabulary", "1.RV.1", "skill-1-rv-1"],
      ["Who can read the note?", "the keeper", "fox", "the fog", "fog", "literal", "1.RL.1", "skill-1-rl-1"],
      ["How is the shore lamp?", "lit", "lamp", "dim", "sun", "literal", "1.RI.1", "skill-1-ri-1"],
    ],
    retry: "challenge-1-p11-meaning-check",
  },
];

function assertWords(grade, label, texts) {
  const checker = grade === "K" ? untaughtKindergartenWords : untaughtGradeOneWords;
  const bad = unique(texts.flatMap((text) => checker(text, phonics)));
  if (bad.length) {
    throw new Error(`${label} uses untaught words: ${bad.join(", ")}`);
  }
}

function trailChoices(labels) {
  return labels.map(([label, pictureHint, correct], index) =>
    choice(`${label}-${index}`, label, correct, pictureHint),
  );
}

function buildChapter(config) {
  const stories = [];
  const challenges = [];
  const gradeKey = config.grade === "K" ? "K" : "1";
  const prefix = config.grade === "K" ? "k" : "1";

  for (const page of config.pages) {
    const start = (page.n - 1) * 5 + Math.floor((page.n - 1) / 4) + 1;
    const informational = page.textType === "informational";
    const previousMeaning = page.n === 1 ? [] : [`challenge-${prefix}-p${page.n - 1}-meaning-check`];
    if (page.n === 5) previousMeaning.push(`challenge-${prefix}-cluster-1-review-gate`);
    if (page.n === 9) previousMeaning.push(`challenge-${prefix}-cluster-2-review-gate`);

    const trailItems = page.trail.map(([target, task, , labels]) => ({
      id: `${prefix}-p${page.n}-trail-${target}`,
      task,
      target,
      solCodes: config.trailCodes,
      choices: trailChoices(labels),
    }));

    const pageReadQuestion = question(
      `${prefix}-p${page.n}-page-check`,
      [informational ? config.infoCode : config.litCode],
      [informational ? config.infoSkill : config.litSkill],
      "literal",
      page.pageQuestion[0],
      [
        choice("correct", page.pageQuestion[1], true, page.pageQuestion[2]),
        choice("wrong-a", page.pageQuestion[3], false, page.pageQuestion[4]),
      ],
    );

    const chestQuestions = page.chest.map(([word, prompt, right, rightHint, wrong, wrongHint]) =>
      question(`${prefix}-p${page.n}-chest-${word}`, [config.rvCode], [config.rvSkill], "vocabulary", prompt, [
        choice("right", right, true, rightHint),
        choice("wrong", wrong, false, wrongHint),
      ]),
    );

    const meaningQuestions = page.meaning.map((item, index) => {
      const [prompt, right, rightHint, wrong, wrongHint, kind] = item;
      return question(
        `${prefix}-p${page.n}-meaning-${index + 1}`,
        informational ? [config.infoCode, config.infoCraftCode] : [config.litCode, config.dsrCode],
        informational ? [config.infoSkill, config.infoCraftSkill] : [config.litSkill, config.dsrSkill],
        kind,
        prompt,
        [
          choice("right", right, true, rightHint),
          choice("wrong", wrong, false, wrongHint),
        ],
      );
    });

    const storyTexts = [pageText(page)];
    assertWords(config.grade, page.id, storyTexts);

    const allowed = unique([
      ...tokens(pageText(page)),
      ...page.tappable.map(([word]) => word.toLowerCase()),
      ...page.vocab.map(([word]) => word.toLowerCase()),
    ]);

    stories.push({
      id: page.id,
      kind: "story",
      grade: config.grade,
      island: config.island,
      chapter: config.chapter,
      pageNumber: page.n,
      cluster: page.cluster,
      storyBeat: config.storyBeat,
      pageBeat: page.pageBeat,
      title: page.title,
      textType: page.textType,
      genre: page.genre,
      passage: {
        heading: page.heading,
        text: pageText(page),
        sentences: page.heading ? [page.heading, ...page.sentences] : page.sentences,
        tappableWords: page.tappable.map(([word, kidMeaning]) => ({
          word,
          kidMeaning,
          solCodes: [config.rvCode],
        })),
      },
      vocabulary: page.vocab.map(([word, kidMeaning, returnsLater]) => ({
        word,
        kidMeaning,
        solCodes: [config.rvCode],
        returnsLater,
      })),
      decodable: {
        required: true,
        taughtPatterns: phonics.grades[gradeKey].taughtPatterns,
        irregularWords: phonics.grades[gradeKey].irregularWords,
        highFrequencyWords: phonics.grades[gradeKey].highFrequencyWords,
        allowedWords: allowed,
      },
      audioCues: {
        readAloud: config.readAloud,
        speakerOnEveryPage: true,
        highlightWords: true,
        captions: true,
      },
      challengeTypes: ["sound-trail", "page-read", "word-chest", "meaning-check", "glow-read"],
      solCodes: informational ? config.infoStoryCodes : config.litStoryCodes,
      skillIds: informational ? config.infoStorySkills : config.litStorySkills,
    });

    const base = (type, order, prompt, extra) => ({
      id: `challenge-${prefix}-p${page.n}-${type}`,
      kind: "challenge",
      challengeType: type,
      grade: config.grade,
      island: config.island,
      storyId: page.id,
      storyBeat: config.storyBeat,
      pageNumber: page.n,
      cluster: page.cluster,
      mapNodeId: `node-${prefix}-p${page.n}-${type}`,
      orderOnPath: order,
      prompt,
      spokenPrompt: prompt,
      required: true,
      ...extra,
    });

    challenges.push(
      base("sound-trail", start, config.trailPrompt, {
        passCondition: "completion",
        learningGoals: ["foundations"],
        solCodes: config.trailCodes,
        skillIds: config.trailSkills,
        records: ["foundations-accuracy"],
        unlock: {
          opensAfter: previousMeaning,
          opensNodes: [`challenge-${prefix}-p${page.n}-page-read`],
          notes: page.n === 1 ? `First node on ${config.islandName} is open.` : "Opens after the last page Meaning Check, and after a Review Gate when a cluster ends.",
        },
        payload: { trailKind: config.trailKind, items: trailItems },
      }),
    );

    challenges.push(
      base("page-read", start + 1, config.pagePrompt, {
        passCondition: "comprehension",
        learningGoals: ["comprehension", "vocabulary", "fluency"],
        solCodes: informational
          ? [config.dsrCode, config.infoCode, config.infoCraftCode, config.rvCode]
          : [config.dsrCode, config.litCode, config.rvCode],
        skillIds: informational
          ? [config.dsrSkill, config.infoSkill, config.infoCraftSkill, config.rvSkill]
          : [config.dsrSkill, config.litSkill, config.rvSkill],
        records: ["literal-accuracy", "words-met"],
        unlock: {
          opensAfter: [`challenge-${prefix}-p${page.n}-sound-trail`],
          opensNodes: [`challenge-${prefix}-p${page.n}-word-chest`, `challenge-${prefix}-p${page.n}-meaning-check`],
        },
        questions: [pageReadQuestion],
        payload: {
          mode: config.pageMode,
          highlightWords: true,
          tappableVocabulary: true,
          closingCheck: true,
        },
      }),
    );

    challenges.push(
      base("word-chest", start + 2, "Find the word that fits.", {
        passCondition: "completion",
        learningGoals: ["vocabulary"],
        solCodes: [config.rvCode],
        skillIds: [config.rvSkill],
        records: ["words-met", "words-recognized-later"],
        unlock: {
          opensAfter: [`challenge-${prefix}-p${page.n}-page-read`],
          notes: "Word Chest can be done before or after Meaning Check.",
        },
        questions: chestQuestions,
        payload: { words: page.chest.map(([word]) => word), task: "picture-match" },
      }),
    );

    challenges.push(
      base("meaning-check", start + 3, "Show what the page said.", {
        passCondition: "comprehension",
        learningGoals: ["comprehension"],
        solCodes: informational ? [config.infoCode, config.infoCraftCode, config.dsrCode] : [config.litCode, config.dsrCode],
        skillIds: informational
          ? [config.infoSkill, config.infoCraftSkill, config.dsrSkill]
          : [config.litSkill, config.dsrSkill],
        records: ["literal-accuracy"],
        unlock: {
          opensAfter: [`challenge-${prefix}-p${page.n}-page-read`],
          opensNodes: [`challenge-${prefix}-p${page.n}-glow-read`],
          notes: "Glow Read opens after Meaning Check so the reread follows understanding.",
        },
        questions: meaningQuestions,
        payload: { focus: page.meaningFocus },
      }),
    );

    challenges.push(
      base("glow-read", start + 4, config.glowPrompt, {
        passCondition: "fluency-practice",
        learningGoals: ["fluency"],
        solCodes: [config.dsrCode],
        skillIds: [config.dsrSkill],
        records: ["words-correct-per-minute", "reread-accuracy"],
        unlock: {
          opensAfter: [`challenge-${prefix}-p${page.n}-meaning-check`],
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

    const gate = config.gates.find((item) => item.afterPage === page.n);
    if (gate) {
      const clusterIds = config.pages.filter((item) => item.cluster === gate.cluster).map((item) => item.id);
      assertWords(config.grade, `gate-${prefix}-${gate.cluster}`, [gate.newPageText]);
      const gateQuestions = gate.questions.map((item, index) =>
        question(
          `${prefix}-gate-${gate.cluster}-${index + 1}`,
          [item[6]],
          [item[7]],
          item[5],
          item[0],
          [
            choice("right", item[1], true, item[2]),
            choice("wrong", item[3], false, item[4]),
          ],
        ),
      );
      challenges.push({
        id: `challenge-${prefix}-cluster-${gate.cluster}-review-gate`,
        kind: "challenge",
        challengeType: "review-gate",
        grade: config.grade,
        island: config.island,
        storyId: gate.storyId,
        storyBeat: config.storyBeat,
        pageNumber: null,
        cluster: gate.cluster,
        mapNodeId: `node-${prefix}-cluster-${gate.cluster}-review-gate`,
        orderOnPath: start + 5,
        prompt: config.gatePrompt,
        spokenPrompt: config.gatePrompt,
        required: true,
        passCondition: "comprehension",
        learningGoals: ["comprehension", "vocabulary"],
        solCodes: [config.litCode, config.infoCode, config.rvCode, ...config.trailCodes],
        skillIds: [config.litSkill, config.infoSkill, config.rvSkill, ...config.trailSkills],
        records: ["literal-accuracy", "words-recognized-later"],
        unlock: {
          opensAfter: clusterIds.map((_, index) => {
            const pageNumber = (gate.cluster - 1) * 4 + index + 1;
            return `challenge-${prefix}-p${pageNumber}-meaning-check`;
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

  for (const gate of config.gates) {
    const clusterStories = stories.filter((story) => story.cluster === gate.cluster);
    const gateWords = tokens(gate.newPageText);
    for (const story of clusterStories) {
      story.decodable.allowedWords = unique([...story.decodable.allowedWords, ...gateWords]);
    }
  }

  return { stories, challenges };
}

const kindergarten = buildChapter({
  grade: "K",
  island: "letter-lagoon",
  islandName: "Letter Lagoon",
  chapter: 1,
  storyBeat: "letter-lagoon-first-marks",
  pages: kindergartenPages,
  gates: kindergartenGates,
  readAloud: "required",
  pageMode: "listen-and-follow",
  trailKind: "letter-sound",
  trailPrompt: "Hear the sound and tap the letter or word.",
  pagePrompt: "Listen and follow the page.",
  glowPrompt: "Listen and follow the page again.",
  gatePrompt: "Listen to the new short page and tap the answers.",
  trailCodes: ["K.FFR.2", "K.FFR.3"],
  trailSkills: ["skill-k-ffr-2", "skill-k-ffr-3"],
  dsrCode: "K.DSR.1",
  dsrSkill: "skill-k-dsr-1",
  rvCode: "K.RV.1",
  rvSkill: "skill-k-rv-1",
  litCode: "K.RL.1",
  litSkill: "skill-k-rl-1",
  infoCode: "K.RI.1",
  infoSkill: "skill-k-ri-1",
  infoCraftCode: "K.RI.2",
  infoCraftSkill: "skill-k-ri-2",
  litStoryCodes: ["K.FFR.1", "K.FFR.3", "K.DSR.1", "K.RV.1", "K.RL.1"],
  litStorySkills: ["skill-k-ffr-1", "skill-k-ffr-3", "skill-k-dsr-1", "skill-k-rv-1", "skill-k-rl-1"],
  infoStoryCodes: ["K.FFR.1", "K.DSR.1", "K.RV.1", "K.RI.1", "K.RI.2"],
  infoStorySkills: ["skill-k-ffr-1", "skill-k-dsr-1", "skill-k-rv-1", "skill-k-ri-1", "skill-k-ri-2"],
});

const gradeOne = buildChapter({
  grade: "1",
  island: "sound-shore",
  islandName: "Sound Shore",
  chapter: 2,
  storyBeat: "sound-shore-voices-return",
  pages: gradeOnePages,
  gates: gradeOneGates,
  readAloud: "supported",
  pageMode: "read-with-support",
  trailKind: "blend-word",
  trailPrompt: "Blend the sounds and read the word.",
  pagePrompt: "Read this page. Tap Listen if a word needs help.",
  glowPrompt: "Read this page again with a smooth voice.",
  gatePrompt: "Read the new short page and tap the answers.",
  trailCodes: ["1.FFR.2", "1.FFR.3"],
  trailSkills: ["skill-1-ffr-2", "skill-1-ffr-3"],
  dsrCode: "1.DSR",
  dsrSkill: "skill-1-dsr",
  rvCode: "1.RV.1",
  rvSkill: "skill-1-rv-1",
  litCode: "1.RL.1",
  litSkill: "skill-1-rl-1",
  infoCode: "1.RI.1",
  infoSkill: "skill-1-ri-1",
  infoCraftCode: "1.RI.2",
  infoCraftSkill: "skill-1-ri-2",
  litStoryCodes: ["1.FFR.2", "1.FFR.3", "1.DSR", "1.RV.1", "1.RL.1"],
  litStorySkills: ["skill-1-ffr-2", "skill-1-ffr-3", "skill-1-dsr", "skill-1-rv-1", "skill-1-rl-1"],
  infoStoryCodes: ["1.FFR.3", "1.DSR", "1.RV.1", "1.RI.1", "1.RI.2"],
  infoStorySkills: ["skill-1-ffr-3", "skill-1-dsr", "skill-1-rv-1", "skill-1-ri-1", "skill-1-ri-2"],
});

mkdirSync(join(root, "letter-lagoon"), { recursive: true });
mkdirSync(join(root, "sound-shore"), { recursive: true });
writeFileSync(join(root, "letter-lagoon", "stories.json"), `${JSON.stringify({ solYear: 2024, records: kindergarten.stories }, null, 2)}\n`);
writeFileSync(join(root, "letter-lagoon", "challenges.json"), `${JSON.stringify({ solYear: 2024, records: kindergarten.challenges }, null, 2)}\n`);
writeFileSync(join(root, "sound-shore", "stories.json"), `${JSON.stringify({ solYear: 2024, records: gradeOne.stories }, null, 2)}\n`);
writeFileSync(join(root, "sound-shore", "challenges.json"), `${JSON.stringify({ solYear: 2024, records: gradeOne.challenges }, null, 2)}\n`);
console.log(
  `Wrote ${kindergarten.stories.length} Letter Lagoon stories, ${kindergarten.challenges.length} Letter Lagoon challenges, ${gradeOne.stories.length} Sound Shore stories, and ${gradeOne.challenges.length} Sound Shore challenges.`,
);
