# SPACE LAB — Final integrated starter build

A Vite + Three.js educational space exploration app. It combines the strongest visual and interaction concepts from the submitted AI prototypes while keeping scientific claims clearly labelled.

## Run on Linux Mint

1. Copy this folder's `index.html` and `src/` into your existing Vite project, preserving your existing `public/textures/` folder.
2. Make sure Three.js is installed:
   ```bash
   npm install three
   ```
3. Start the development server:
   ```bash
   npm run dev -- --host 0.0.0.0
   ```
4. Open the local URL printed by Vite.

If starting a fresh project instead:

```bash
npm create vite@latest space-lab -- --template vanilla
cd space-lab
npm install
npm install three
```
Then replace `index.html`, add `src/main.js` and `src/style.css` from this build, and run `npm run dev`.

## Texture files

The app looks for these files in `public/textures/`:
- `8k_earth_daymap.jpg`
- `8k_mars.jpg`
- `8k_jupiter.jpg`
- `8k_saturn.jpg`
- `2k_uranus.jpg`
- `2k_neptune.jpg`

Mercury and Venus texture names are optional; if absent, Three.js leaves those planets with their base material colour. Keep your existing high-resolution originals; the app does not modify or optimise them.

## Scientific and visual limitations

- Planetary distances, radii and orbital speeds are compressed for an explorable scene. The animation is not an ephemeris-grade Solar System model.
- The black-hole accretion disk, photon ring and glow are cinematic visual approximations, not a numerical solution of the Einstein field equations or a full Kerr ray tracer.
- The gravity multiplier is a what-if visual control. It does not change the physical value of G.
- Cosmic history entries are broad educational milestones, not a live event feed.
- The galaxy scene is a schematic visualisation, not a measured 3D galaxy catalogue.
- The app does not claim to contain every known galaxy, exoplanet or astronomical observation. Live catalogue/API integration is a separate next phase.
