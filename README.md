# Abid Rad Taki, portfolio

React + Vite + GSAP + Lenis. Three pages (Home, The Reel, Tribhuj) with animated page transitions.
Deploys to GitHub Pages on every push to `main` (Settings → Pages → Source: "GitHub Actions").

**All text, links, numbers and image paths live in `src/content.js`.**
- Empty strings are placeholders: links show "soon", images show a generated poster.
- Photos go in `public/images/` and are referenced as `images/your-file.jpg`.
- YouTube videos: put each video ID (the part after `watch?v=`) in `VIDEOS`. The real thumbnail
  appears on the reel and clicking the front clip plays it.

Run locally:

    npm install
    npm run dev
