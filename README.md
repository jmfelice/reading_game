# Lantern Isles

A browser reading game for Virginia children in kindergarten through grade 5. This repository currently contains local profiles, the Keeper's Book opening, the world map, and a map-to-challenge-to-map session loop.

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. In this repository, run `npm install`.
3. Run `npm run dev` and open the address the command prints, usually `http://localhost:5173`.
4. For a production check, run `npm run build` and then `npm run preview`.
5. Run `npm test` to check the unlock rules, and `node content/check-content.mjs` to check the content pack.

Local play does not need GitHub. GitHub Pages publishing comes later, after local play works.

## Child profiles

A grown-up can add each child with a nickname, an avatar, and a grade. Several children can share one device. There are no child accounts, emails, or real full names.

Each child's save stays in the browser: nickname, avatar, grade, map position, unlocked challenges, and restored pages.

## Map and session loop

After a child is picked, Pip opens the Keeper's Book, then the world map. The child can enter an open island, tap a glowing challenge node, finish a placeholder challenge, and return to the same map spot. Locked nodes stay visible and dim. Unlocks follow reading progress and save on that child's profile.

Challenge screens in this step are placeholders. The full six challenge experiences, grade page sets, parent view, and GitHub Pages come later.

## Content

Story, challenge, and skill records live in `content/`. The app loads those files through `src/loadContent.ts`. Do not hard-code pages or questions in the screens.
