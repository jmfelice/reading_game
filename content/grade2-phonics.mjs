/**
 * Grade 2 word gate: a token is allowed when it matches a posted taught
 * pattern, or when it is on the posted irregular or high-frequency list.
 */

const VOWELS = new Set(["a", "e", "i", "o", "u", "y"]);
const DIGRAPHS = ["ch", "sh", "th", "wh", "ck", "ng", "qu", "ph"];
const TRIGRAPHS = ["tch", "dge", "igh"];
const VOWEL_TEAMS = [
  "ai",
  "ay",
  "ea",
  "ee",
  "oa",
  "oe",
  "ie",
  "igh",
  "ow",
  "ou",
  "oi",
  "oy",
  "au",
  "aw",
  "ew",
  "ue",
  "oo",
];
const R_CONTROLLED = ["ar", "or", "er", "ir", "ur"];
const PREFIXES = ["un", "re", "dis", "pre", "mis"];
const SUFFIXES = ["ness", "less", "ful", "ing", "est", "er", "ly", "ed", "es", "s", "y"];

function normalize(word) {
  return String(word || "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

function isVowel(letter) {
  return VOWELS.has(letter);
}

function stripSilentE(word) {
  if (word.length > 2 && word.endsWith("e") && !isVowel(word[word.length - 2])) {
    return word.slice(0, -1);
  }
  return word;
}

function countVowelGroups(word) {
  const source = stripSilentE(word);
  let count = 0;
  let previousVowel = false;
  for (const letter of source) {
    const vowel = isVowel(letter);
    if (vowel && !previousVowel) count += 1;
    previousVowel = vowel;
  }
  return count;
}

function hasAny(word, parts) {
  return parts.some((part) => word.includes(part));
}

function matchesClosed(word) {
  return /^[^aeiouy]*[aeiouy][^aeiouy]+$/.test(word) && countVowelGroups(word) === 1;
}

function matchesOpen(word) {
  return /^[^aeiouy]*[aeiouy]$/.test(word);
}

function matchesCvce(word) {
  return /^[^aeiouy]*[aeiou][^aeiouy]e$/.test(word);
}

function matchesVowelTeam(word) {
  return countVowelGroups(word) <= 2 && hasAny(word, VOWEL_TEAMS);
}

function matchesRControlled(word) {
  return hasAny(word, R_CONTROLLED);
}

function matchesDigraph(word) {
  return hasAny(word, DIGRAPHS) || hasAny(word, TRIGRAPHS);
}

function matchesConsonantLe(word) {
  return word.length > 3 && word.endsWith("le") && !isVowel(word[word.length - 3]);
}

function syllableOk(part) {
  if (!part) return false;
  if (matchesOpen(part) || matchesClosed(part) || matchesCvce(part)) return true;
  if (matchesVowelTeam(part) || matchesRControlled(part) || matchesDigraph(part)) return true;
  if (matchesConsonantLe(part)) return true;
  return false;
}

function splitTwoSyllables(word) {
  const splits = [];
  for (let index = 2; index <= word.length - 2; index += 1) {
    splits.push([word.slice(0, index), word.slice(index)]);
  }
  return splits;
}

function baseWordOk(word) {
  if (syllableOk(word)) return true;
  if (countVowelGroups(word) >= 2) {
    return splitTwoSyllables(word).some(([left, right]) => syllableOk(left) && syllableOk(right));
  }
  if (countVowelGroups(word) >= 3) {
    for (let first = 2; first <= word.length - 4; first += 1) {
      for (let second = first + 2; second <= word.length - 2; second += 1) {
        if (
          syllableOk(word.slice(0, first)) &&
          syllableOk(word.slice(first, second)) &&
          syllableOk(word.slice(second))
        ) {
          return true;
        }
      }
    }
  }
  return false;
}

function undouble(word) {
  if (word.length > 2 && word[word.length - 1] === word[word.length - 2] && !isVowel(word[word.length - 1])) {
    return word.slice(0, -1);
  }
  return word;
}

function stemCandidates(word) {
  const stems = new Set([word]);
  for (const suffix of SUFFIXES) {
    if (word.length > suffix.length + 1 && word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length);
      stems.add(stem);
      stems.add(undouble(stem));
      if (stem.endsWith("i")) stems.add(`${stem.slice(0, -1)}y`);
      if (!stem.endsWith("e")) stems.add(`${stem}e`);
    }
  }
  for (const prefix of PREFIXES) {
    if (word.length > prefix.length + 2 && word.startsWith(prefix)) {
      stems.add(word.slice(prefix.length));
    }
  }
  return [...stems];
}

export function postedGradeTwoSets(scope) {
  const grade = scope?.grades?.["2"] ?? {};
  return {
    irregular: new Set((grade.irregularWords || []).map(normalize)),
    highFrequency: new Set((grade.highFrequencyWords || []).map(normalize)),
    patterns: new Set(grade.taughtPatterns || []),
  };
}

export function gradeTwoWordAllowed(word, scope) {
  const token = normalize(word);
  if (!token) return true;
  const posted = postedGradeTwoSets(scope);
  if (posted.irregular.has(token) || posted.highFrequency.has(token)) return true;
  return stemCandidates(token).some((stem) => baseWordOk(stem));
}

export function untaughtGradeTwoWords(text, scope) {
  const words = String(text || "")
    .toLowerCase()
    .replace(/[^a-z0-9'\s-]/g, " ")
    .split(/\s+/)
    .map((word) => word.replace(/^'+|'+$/g, ""))
    .filter(Boolean);
  return [...new Set(words.filter((word) => !gradeTwoWordAllowed(word, scope)))];
}
