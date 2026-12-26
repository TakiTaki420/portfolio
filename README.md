# Taki: my life in thumbnails

An endless wall of thumbnails. Seven of them are short films about Taki (drawn in code, played and
scrubbed like a video); seven are real YouTube videos. React + Vite + GSAP.

Deploys to GitHub Pages on every push to `main` (Settings → Pages → Source: "GitHub Actions").

- `src/content.js`: facts, links and videos. Empty links show "link coming".
- `src/thumbs.jsx`: the thumbnail art and the titles on the wall.
- `src/films.jsx`: the films, as a list of scenes with their length in seconds.
- `src/dots.js`: the canvas drawing for the Tribhuj and IBA films.
- `src/Wall.jsx`, `src/Player.jsx`, `src/Plain.jsx`: the wall, the player, and the text-only version.
- Video thumbnails are in `public/images/yt/<video id>.jpg`.

Run locally:

    npm install
    npm run dev
