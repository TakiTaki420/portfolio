# Taki: a rickshaw ride

A 3D street in Dhaka that tells Taki's story. You ride a painted rickshaw from stop to stop by
scrolling, swiping, or with the arrow keys, and go inside the buildings to see more.
React + Vite + Three.js, with the models and their light made in Blender.

Deploys to GitHub Pages on every push to `main` (Settings → Pages → Source: "GitHub Actions").

- `src/content.js`: facts, links and videos. Empty links show "link coming".
- `src/stops.js`: what the card says at each stop and inside each building.
- `src/world/ride.js`: the camera, the time of day, the rickshaw's movement, going in and out.
- `src/world/assets.js`: loads the street and rooms and gives them their materials.
- `public/world/`: the finished 3D files. Made by the scripts below, not by hand.
- `src/Plain.jsx`: the text-only version, also shown when 3D isn't available.
- Video thumbnails are in `src/yt/<video id>.jpg`.

Run locally:

    npm install
    npm run dev

## Changing the 3D world

Only needed to change a sign, a room or the street. It takes Python 3.13 with
`pip install bpy pillow numpy requests` (Blender as a Python module) and a work folder:

    export B3D=/path/to/a/work/folder

1. `download.py` fetches the scanned props, materials and skies into `ph/`, `tex/` and `hdr/`.
   Copy `tools/blender/art` to `$B3D/art`, then `node art.cjs $B3D/art` draws the posters and boards.
2. `props.py <names>` shrinks the props. `folk.py` makes the people.
3. `export_rickshaw.py`, `seg.py 0` to `seg.py 9` (the street) and `rooms.py <name>` build each piece
   and calculate its light. Add `--look` to `seg.py` or `rooms.py` for a quick picture first.
4. `textures.py` collects everything into `public/world/`.

`land.py` holds the ten buildings, `street.py` everything between them, `rooms.py` the interiors.

## Credits

Props, materials and skies: [Poly Haven](https://polyhaven.com) (CC0). People:
[MakeHuman and MPFB](https://static.makehumancommunity.org) (CC0 assets). Everything else was modelled for this site.
