/**
 * Kindergarten and grade 1 word gates.
 * A token is allowed when it matches a posted taught pattern, or when it is
 * on that grade's posted irregular or high-frequency list.
 */

const VOWELS = new Set(["a", "e", "i", "o", "u"]);
const K_DIGRAPHS = ["ch", "sh", "th", "wh"];
const G1_DIGRAPHS = ["ch", "sh", "th", "wh", "ck", "ng", "qu"];
const G1_BLENDS = [
  "bl",
  "cl",
  "fl",
  "gl",
  "pl",
  "sl",
  "br",
  "cr",
  "dr",
  "fr",
  "gr",
  "pr",
  "tr",
  "sc",
  "sk",
  "sm",
  "sn",
  "sp",
  "st",
  "sw",
  "tw",
];
const G1_VOWEL_TEAMS = ["ai", "ay", "ea", "ee", "oa", "oe", "ie", "ow", "ou", "oi", "oy", "oo", "ew"];
const G1_R_CONTROLLED = ["ar", "or", "er", "ir", "ur"];

function normalize(word) {
  return String(word || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function isVowel(letter) {
  return VOWELS.has(letter);
}

function postedSets(scope, grade) {
  const record = scope?.grades?.[grade] ?? {};
  return {
    irregular: new Set((record.irregularWords || []).map(normalize)),
    highFrequency: new Set((record.highFrequencyWords || []).map(normalize)),
  };
}

function postedOrEmpty(word, scope, grade) {
  const token = normalize(word);
  if (!token) return true;
  const posted = postedSets(scope, grade);
  return posted.irregular.has(token) || posted.highFrequency.has(token);
}

function stripFinalS(word) {
  if (word.length > 2 && word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) {
    return word.slice(0, -1);
  }
  return word;
}

function kOnset(word) {
  for (const digraph of K_DIGRAPHS) {
    if (word.startsWith(digraph)) return digraph;
  }
  if (word.length && !isVowel(word[0])) return word[0];
  return "";
}

function kCoda(word) {
  for (const digraph of K_DIGRAPHS) {
    if (word.endsWith(digraph)) return digraph;
  }
  if (word.length && !isVowel(word[word.length - 1])) return word[word.length - 1];
  return "";
}

function matchesKPattern(word) {
  const onset = kOnset(word);
  const rest = word.slice(onset.length);
  if (!rest) return false;

  if (rest.length === 1 && isVowel(rest)) return onset.length > 0 || word.length === 1;
  if (!onset && rest.length === 2 && isVowel(rest[0]) && !isVowel(rest[1])) return true;

  const coda = kCoda(rest);
  const middle = rest.slice(0, rest.length - coda.length);
  return Boolean(onset && coda && middle.length === 1 && isVowel(middle));
}

function g1OnsetLength(word) {
  for (const digraph of G1_DIGRAPHS) {
    if (word.startsWith(digraph)) return digraph.length;
  }
  for (const blend of G1_BLENDS) {
    if (word.startsWith(blend)) return blend.length;
  }
  if (word.length && !isVowel(word[0]) && word[0] !== "y") return 1;
  return 0;
}

function g1CodaLength(word) {
  for (const digraph of G1_DIGRAPHS) {
    if (word.endsWith(digraph)) return digraph.length;
  }
  if (word.length >= 2) {
    const pair = word.slice(-2);
    if (G1_BLENDS.includes(pair) || pair === "nd" || pair === "nt" || pair === "nk" || pair === "mp" || pair === "lt" || pair === "ft" || pair === "lp") {
      return 2;
    }
  }
  if (word.length && !isVowel(word[word.length - 1])) return 1;
  return 0;
}

function matchesG1Closed(word) {
  const onset = g1OnsetLength(word);
  const coda = g1CodaLength(word);
  if (onset < 1 || coda < 1) return false;
  const middle = word.slice(onset, word.length - coda);
  return middle.length === 1 && isVowel(middle);
}

function matchesG1Open(word) {
  const onset = g1OnsetLength(word);
  return onset >= 1 && word.length === onset + 1 && isVowel(word[word.length - 1]);
}

function matchesG1Cvce(word) {
  return word.length >= 3 && word.endsWith("e") && isVowel(word[word.length - 3]) === false && isVowel(word[word.length - 2]);
}

function matchesG1VowelTeam(word) {
  return G1_VOWEL_TEAMS.some((team) => word.includes(team));
}

function matchesG1RControlled(word) {
  return G1_R_CONTROLLED.some((part) => word.includes(part));
}

function syllableG1Ok(part) {
  if (!part) return false;
  if (matchesG1Open(part) || matchesG1Closed(part) || matchesG1Cvce(part)) return true;
  if (matchesG1VowelTeam(part) || matchesG1RControlled(part)) return true;
  if (K_DIGRAPHS.some((item) => part.includes(item)) && part.length <= 5) return true;
  return false;
}

function matchesG1TwoSyllable(word) {
  for (let index = 2; index <= word.length - 2; index += 1) {
    if (syllableG1Ok(word.slice(0, index)) && syllableG1Ok(word.slice(index))) return true;
  }
  return false;
}

function matchesG1Pattern(word) {
  const stem = stripFinalS(word);
  for (const candidate of [word, stem]) {
    if (matchesG1Open(candidate) || matchesG1Closed(candidate) || matchesG1Cvce(candidate)) return true;
    if (matchesG1VowelTeam(candidate) || matchesG1RControlled(candidate)) return true;
    if (matchesG1TwoSyllable(candidate)) return true;
  }
  return false;
}

export function gradeKWordAllowed(word, scope) {
  if (postedOrEmpty(word, scope, "K")) return true;
  const token = normalize(word);
  if (matchesKPattern(token)) return true;
  return matchesKPattern(stripFinalS(token));
}

export function gradeOneWordAllowed(word, scope) {
  if (postedOrEmpty(word, scope, "1")) return true;
  return matchesG1Pattern(normalize(word));
}

function tokens(text) {
  return String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean);
}

export function untaughtKindergartenWords(text, scope) {
  return [...new Set(tokens(text).filter((word) => !gradeKWordAllowed(word, scope)))];
}

export function untaughtGradeOneWords(text, scope) {
  return [...new Set(tokens(text).filter((word) => !gradeOneWordAllowed(word, scope)))];
}
