# Lantern Isles

A browser reading game for Virginia children in kindergarten through grade 5. This repository currently contains the local app shell and parent-created child profiles.

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. In this repository, run `npm install`.
3. Run `npm run dev` and open the address the command prints, usually `http://localhost:5173`.
4. For a production check, run `npm run build` and then `npm run preview`.

Local play does not need GitHub. GitHub Pages publishing comes later, after local play works.

## Child profiles

A grown-up can add each child with a nickname, an avatar, and a grade. Several children can share one device. There are no child accounts, emails, or real full names.

Each child's save stays in the browser: nickname, avatar, grade, progress, map position, and unlocked challenges. Those progress fields can stay empty until the map and challenges exist.

## Content

Story, challenge, and skill records live in `content/`. The app loads those files through `src/loadContent.ts`. Do not hard-code pages or questions in the screens.
