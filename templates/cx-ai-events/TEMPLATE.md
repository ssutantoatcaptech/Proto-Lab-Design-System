# CX + AI Show & Tell (template)

**Kind: Reference.** Past work with its own styling. Read it for patterns worth turning into CapTech blocks; don't copy its CSS.

## Intake

| | |
|---|---|
| Contributors | Steve Sutanto, built with Claude Code |
| Source | Built directly in this folder, 2026-12-03 |
| Client brand | No. CapTech brand colors, Gibson with Arial fallback, official CapTech icons, illustrations and photography |
| Worth harvesting | Event hero with meta strip, session list with track filter and saved seats, animated Claude Code terminal replay, pitch form with inline validation and a withdrawable list, undo toast |

A landing page for an internal CX and AI event series where ideas are shown and told by prototyping them live with Claude Code.
Session titles, dates, hosts and location are placeholders in `src/sessionsData.js`. The pitch form saves to the browser only.

## Run it

```sh
cd templates/cx-ai-events
npm install
npm run dev           # http://localhost:5173
```

Saved seats and pitches persist in `localStorage` under `cxAiEvents.v1`. The selected track and sample prompt live in the URL (`?track=`, `?demo=`).
