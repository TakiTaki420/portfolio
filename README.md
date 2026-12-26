# The Taki Admission Test

Taki's portfolio, as an exam. Visitors answer nine questions about Taki on an answer sheet; the
bubbles across the page shade themselves in to draw each answer, and the paper is marked in red pen.
React + Vite, drawn on canvas. No other libraries.

Deploys to GitHub Pages on every push to `main` (Settings → Pages → Source: "GitHub Actions").

- `src/content.js`: facts, links and videos. Empty links show "link coming".
- `src/paper.js`: the questions, options, red-pen notes and what the bubbles draw.
- `src/field.js`: the sheet of bubbles.
- `src/App.jsx`: the pages, marking, score and page flip.
- `src/Plain.jsx`: all the answers as plain text.
- Video thumbnails are in `src/yt/<video id>.jpg`, with a 240px copy in `src/yt/small/` for the
  bubbles to draw. `src/yt/small/face.jpg` is the portrait.

Run locally:

    npm install
    npm run dev
