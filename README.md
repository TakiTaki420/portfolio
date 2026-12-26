# Taki: a rickshaw ride

A 3D street in Dhaka that tells Taki's story. You ride a painted rickshaw from stop to stop by
scrolling, swiping, or with the arrow keys. React + Vite + Three.js. Everything except the video
thumbnails is drawn in code.

Deploys to GitHub Pages on every push to `main` (Settings → Pages → Source: "GitHub Actions").

- `src/content.js`: facts, links and videos. Empty links show "link coming".
- `src/stops.js`: what the card says at each stop.
- `src/world/paint.js`: the painted art (rickshaw plate, hood, signs, buildings).
- `src/world/build.js`: the street and the rickshaw, and where each stop is.
- `src/world/ride.js`: the camera, the light and the time of day.
- `src/Plain.jsx`: the text-only version, also shown when 3D isn't available.
- Video thumbnails are in `src/yt/<video id>.jpg`.

Run locally:

    npm install
    npm run dev
