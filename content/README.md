# Lantern Isles content schema

This folder holds the story, challenge, and skill records for Lantern Isles. The records are tagged with **2024 Virginia English SOL** codes, challenge type, island, and story beat for grades K-5.

The game app is not defined here. Load these JSON files from the app later. Do not hard-code Keeper's Book pages in screens.

Run the content check with:

```bash
node content/check-content.mjs
```

The check fails if a question has no SOL code, a record is missing grade, island, story beat, or challenge type, a skill id does not match the catalog, or a K-2 passage uses a word that is not in that page's posted allowed set.

## Challenge types

Every island path uses the same types. Library Page is optional free reading in the home harbor.

| Type | Id | Main job |
| --- | --- | --- |
| Sound Trail | `sound-trail` | Prepare words: print and sounds in K, blending in 1-2, word parts in 3-5 |
| Page Read | `page-read` | Read or follow a Keeper's Book page, then one quick meaning check |
| Glow Read | `glow-read` | Reread a understood passage; record words correct per minute; speed does not unlock |
| Word Chest | `word-chest` | Use 3 to 5 story words in a match or new sentence |
| Meaning Check | `meaning-check` | Show understanding; comprehension is the pass condition |
| Review Gate | `review-gate` | After a cluster of pages, read a new short page and answer mixed questions |
| Library Page | `library-page` | Optional harbor page after one required page is restored that day |

## Shared tags

Every story, challenge, and skill record carries:

- `grade`: `K`, `1`, `2`, `3`, `4`, or `5`
- island and story beat, using the ids in `index.json`
- 2024 SOL codes such as `2.RL.1`, `K.DSR.1`, or `5.RV.1`

Grade islands:

| Grade | Island | Story beat |
| --- | --- | --- |
| K | `letter-lagoon` | `letter-lagoon-first-marks` |
| 1 | `sound-shore` | `sound-shore-voices-return` |
| 2 | `blend-bay` | `blend-bay-washed-up-map` |
| 3 | `story-grove` | `story-grove-tangled-tales` |
| 4 | `evidence-ridge` | `evidence-ridge-two-accounts` |
| 5 | `theme-peak` | `theme-peak-why-keepers` |

Library pages use island `home-harbor` and story beat `harbor-library-free-page`.

## Record shapes

### Skill

A skill is one trackable 2024 reading standard.

```json
{
  "id": "skill-2-rl-1",
  "kind": "skill",
  "solYear": 2024,
  "solCode": "2.RL.1",
  "strand": "RL",
  "grade": "2",
  "title": "Literary Key Ideas and Plot Details",
  "summary": "Retell a story, name the conflict, and describe how a character responds.",
  "learningGoals": ["comprehension"],
  "typicalChallengeTypes": ["page-read", "meaning-check", "review-gate"],
  "islands": ["blend-bay"],
  "storyBeats": ["blend-bay-washed-up-map"]
}
```

The catalog in `skills.json` covers the K-5 reading standards the game practices: `FFR`, `DSR`, `RV`, `RL`, and `RI`. Kindergarten DSR is `K.DSR.1`. Grades 1-5 DSR use `1.DSR` through `5.DSR`. Progress later stores each skill as not started, practicing, or secure. These tags are practice records, not official SOL scores.

### Story

A story is one Keeper's Book page, or one library page.

```json
{
  "id": "story-2-p1-map-in-sand",
  "kind": "story",
  "grade": "2",
  "island": "blend-bay",
  "chapter": 3,
  "pageNumber": 1,
  "cluster": 1,
  "storyBeat": "blend-bay-washed-up-map",
  "pageBeat": "The fox finds a washed-up map in the sand.",
  "title": "The Map in the Sand",
  "textType": "literary",
  "genre": "fantasy",
  "passage": {
    "text": "The fox finds a map in the sand.",
    "tappableWords": [{ "word": "map", "kidMeaning": "A map is a drawing that shows a place.", "solCodes": ["2.RV.1"] }]
  },
  "vocabulary": [],
  "decodable": {
    "required": true,
    "taughtPatterns": ["short-vowels"],
    "irregularWords": ["the", "a"],
    "highFrequencyWords": ["finds", "in"],
    "allowedWords": ["the", "fox", "finds", "a", "map", "in", "sand"]
  },
  "audioCues": {
    "readAloud": "supported",
    "speakerOnEveryPage": true,
    "highlightWords": true,
    "captions": true
  },
  "challengeTypes": ["sound-trail", "page-read", "word-chest", "meaning-check", "glow-read"],
  "solCodes": ["2.FFR.3", "2.DSR", "2.RV.1", "2.RL.1"],
  "skillIds": ["skill-2-ffr-3", "skill-2-dsr", "skill-2-rv-1", "skill-2-rl-1"]
}
```

K-2 stories keep `decodable.required` true and list every allowed passage word. Grades 3-5 may set `required` to false and leave the word lists empty. A grade 4 story may add `passage.pairedText` for a second account.

### Challenge

A challenge is one map node, or the optional library page.

```json
{
  "id": "challenge-2-p1-meaning-check",
  "kind": "challenge",
  "challengeType": "meaning-check",
  "grade": "2",
  "island": "blend-bay",
  "storyId": "story-2-p1-map-in-sand",
  "storyBeat": "blend-bay-washed-up-map",
  "prompt": "Show what the page said.",
  "required": true,
  "passCondition": "comprehension",
  "learningGoals": ["comprehension"],
  "solCodes": ["2.RL.1", "2.DSR"],
  "skillIds": ["skill-2-rl-1", "skill-2-dsr"],
  "records": ["literal-accuracy"],
  "unlock": { "opensAfter": ["challenge-2-p1-page-read"] },
  "questions": [
    {
      "id": "g2-p1-where-map",
      "solCodes": ["2.RL.1"],
      "skillIds": ["skill-2-rl-1"],
      "kind": "literal",
      "prompt": "Where does the fox find the map?",
      "responseType": "picture-choice",
      "choices": [
        { "id": "beach", "label": "Beach", "correct": true },
        { "id": "forest", "label": "Forest", "correct": false },
        { "id": "cave", "label": "Cave", "correct": false }
      ]
    }
  ],
  "payload": { "focus": "who-where-what" }
}
```

Shared challenge fields stay the same for every type. Type-specific fields live in `payload`:

- Sound Trail: `trailKind`, `items`
- Page Read: `mode`, `highlightWords`, `tappableVocabulary`, `closingCheck`
- Glow Read: `passageSource`, `recordWordsCorrectPerMinute`, `speedUnlocksNextNode`, `encouragement`
- Word Chest: `words` (3 to 5), `task`
- Meaning Check: `focus`
- Review Gate: `clusterPageIds`, `newPageText`, `mixedChecks`
- Library Page: `opensAfterPagesRestoredToday`, `skipsRequiredNodes`, `reward`

Every question needs at least one `solCodes` entry. Meaning Check and Review Gate use `passCondition: "comprehension"`. Glow Read uses `fluency-practice` and must keep `speedUnlocksNextNode` false.

## Files

- `schema/common.schema.json` shared enums and question shape
- `schema/skill.schema.json` skill records
- `schema/story.schema.json` story records
- `schema/challenge.schema.json` challenge records
- `schema/content-pack.schema.json` pack index
- `skills.json` K-5 skill catalog
- `phonics-scope.json` posted K-2 patterns and word lists
- `examples/stories.json` library pages for grades K-5
- `examples/challenges.json` library nodes for grades K-5
- `letter-lagoon/stories.json` the 12-page kindergarten Letter Lagoon chapter
- `letter-lagoon/challenges.json` Letter Lagoon Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `sound-shore/stories.json` the 12-page grade 1 Sound Shore chapter
- `sound-shore/challenges.json` Sound Shore Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `blend-bay/stories.json` the 12-page grade 2 Blend Bay chapter
- `blend-bay/challenges.json` Blend Bay Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `story-grove/stories.json` the 12-page grade 3 Story Grove chapter
- `story-grove/challenges.json` Story Grove Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `evidence-ridge/stories.json` the 12-page grade 4 Evidence Ridge chapter
- `evidence-ridge/challenges.json` Evidence Ridge Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `theme-peak/stories.json` the 12-page grade 5 Theme Peak chapter
- `theme-peak/challenges.json` Theme Peak Sound Trail, Page Read, Word Chest, Meaning Check, Glow Read, and Review Gate nodes
- `k2-phonics.mjs` kindergarten and grade 1 pattern and posted-word check
- `grade2-phonics.mjs` grade 2 pattern and posted-word check
- `build-foundations.mjs` writes the Letter Lagoon and Sound Shore records
- `build-blend-bay.mjs` writes the Blend Bay records
- `story-grove-pages.mjs`, `evidence-ridge-pages.mjs`, and `theme-peak-pages.mjs` hold the grades 3-5 page drafts
- `build-grades-3-5.mjs` writes the Story Grove, Evidence Ridge, and Theme Peak records
- `index.json` pack index
- `check-content.mjs` content check

Letter Lagoon, Sound Shore, Blend Bay, Story Grove, Evidence Ridge, and Theme Peak are full grade chapters. Kindergarten, grade 1, and grade 2 pages and Review Gate pages must stay inside the posted taught patterns plus the posted irregular and high-frequency words. Kindergarten and grade 1 questions use spoken prompts and picture answers. Grades 3-5 pages use longer texts, tappable vocabulary, and evidence questions tagged with 2024 SOL codes.
