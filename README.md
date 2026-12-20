# Lantern Isles

A browser reading game for Virginia children in kindergarten through grade 5. This repository currently contains the local app shell.

## Run locally

1. Install [Node.js](https://nodejs.org/).
2. In this repository, run `npm install`.
3. Run `npm run dev` and open the address the command prints, usually `http://localhost:5173`.
4. For a production check, run `npm run build` and then `npm run preview`.

Local play does not need GitHub. GitHub Pages publishing comes later, after local play works.

## Content

Story, challenge, and skill records live in `content/`. The app loads those files through `src/loadContent.ts`. Do not hard-code pages or questions in the screens.
