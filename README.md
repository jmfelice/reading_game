# Lantern Isles

A browser reading game for Virginia children in kindergarten through grade 5. This repository currently contains local profiles, the Keeper's Book opening, the world map, the map-to-challenge-to-map session loop, the six challenge types plus Library Page, and complete chapters for kindergarten through grade 5.

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. In this repository, run `npm install`.
3. Run `npm run dev` and open the address the command prints, usually `http://localhost:5173`.
4. For a production check, run `npm run build` and then `npm run preview`.
5. Run `npm test` to check unlock rules and challenge scoring, and `npm run check:content` to check the content pack.

Local play does not need GitHub. Progress stays on that computer or tablet browser.

## GitHub Pages

The published game is a project site at [https://jmfelice.github.io/reading_game/](https://jmfelice.github.io/reading_game/). Pushes to `main` run the GitHub Actions workflow in `.github/workflows/pages.yml`, which builds the static files and deploys them with GitHub Pages.

The Pages build uses the base path `/reading_game/`. Local `npm run dev` and `npm run preview` keep the default `/` base.

## Child profiles

A grown-up can add each child with a nickname, an avatar, and a grade. Several children can share one device. There are no child accounts, emails, or real full names.

Each child's save stays in the browser: nickname, avatar, grade, map position, unlocked challenges, restored pages, lanterns, stars, story creatures, comprehension, vocabulary, and the latest Glow Read words correct per minute.

A grown-up can open **Family reading** from the child picker or the world map. The parent gate asks for a number written as a word, such as typing `7` for `seven`. The family view shows each child's comprehension, reading speed, vocabulary, fun time from saved reading minutes, and Virginia skills practiced this week. Those notes are practice in the game. They are not an official SOL score.

After the parent gate, a grown-up can export one child's progress as a file and delete that child's save. Deleting one child leaves the other children on the device. Switch child returns to the picker. Settings, export, and delete stay behind the parent gate.

Lantern Isles has no ads and no child accounts. A child uses a nickname, a picture, and a grade. Mute and captions sit with the story chrome on every screen. Read-aloud still works for kindergarten listen-along, and captions can show the spoken words when sound is muted.

## Map and session loop

After a child is picked, Pip opens the Keeper's Book, then the world map. The child can enter an open island, tap a glowing challenge node, play that reading challenge, and return to the same map spot. Locked nodes stay visible and dim. Unlocks follow reading progress and save on that child's profile.

Each node asks one reading job:

- **Sound Trail** matches a sound, blends a word, or reads the taught pattern.
- **Page Read** follows a Keeper's Book page, lets the child tap a glowing word, and asks one meaning check.
- **Word Chest** uses 3 to 5 story words in a new sentence.
- **Meaning Check** asks what the page said. Comprehension is the pass condition.
- **Glow Read** rereads a page the child already understands and records words correct per minute from the time spent reading. A rushed finish cannot invent a high rate. The child sees that speed beside comprehension. A timer stays quiet. Speed is not a race and does not unlock the next node. The latest reread saves on the selected child's profile.
- **Review Gate** reads a new short page and answers mixed questions. A miss keeps the gate closed.
- **Library Page** is optional free reading after one required page is restored that day.

A kindergarten child can play Letter Lagoon with spoken prompts, listen-along pages, and picture answers. A grade 1 child can play Sound Shore with a speaker on every page, decodable sentences, and picture answers. A grade 2 child can play Blend Bay. A grade 3 child can play Story Grove, a grade 4 child can play Evidence Ridge, and a grade 5 child can play Theme Peak. Each chapter has 12 pages that mix literary and informational text, a Review Gate after every fourth page, and a return to the map after each challenge. Grades 3-5 use longer texts, vocabulary in context, summaries, theme, and evidence questions. After an island lantern is lit, the world map no longer says that island is waiting.

Finished reading earns rewards that stay tied to that work: a star for a completed challenge, a Keeper's Book page after a passed Meaning Check, a story creature after a passed Review Gate or a Library Page, and an island lantern after the chapter's last Review Gate. Stars and creatures do not skip a locked lantern. Buttons and glowing words use large tap targets.

## Content

Story, challenge, and skill records live in `content/`. The app loads those files through `src/loadContent.ts`. Do not hard-code pages or questions in the screens.
