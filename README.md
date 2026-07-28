# Divergence

> Change history. Watch consequences propagate. Understand why the world changed.

An interactive causal simulator for history. Pick a moment, propose a
counterfactual, and watch the map and a confidence-scored consequence chain
evolve forward through time.

This is the **concept demonstrator** phase: one flagship scenario (England
wins the Hundred Years' War, 1453) with real map interactivity, a live
timeline, and an AI-generated causal chain — see `CLAUDE.md` for the full
architecture and the phased build plan.

## Stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- React-Leaflet (map) — see `CLAUDE.md` for why Leaflet over MapLibre/Mapbox GL
- Anthropic API (Claude) for interpreting interventions and generating
  consequence chains, called only from a server route (`app/api/simulate`)

## Local setup

```bash
npm install
cp .env.example .env.local
# edit .env.local and add your real ANTHROPIC_API_KEY from https://console.anthropic.com/
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app works even
without an API key configured — it falls back to a pre-authored consequence
chain and tells you why live simulation is disabled.

## Pushing to GitHub

```bash
git init
git add .
git commit -m "Initial Divergence scaffold"
git branch -M main
git remote add origin https://github.com/<your-username>/divergence.git
git push -u origin main
```

## Deploying to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and import the GitHub repo.
2. Vercel auto-detects Next.js — no build config needed.
3. Under **Settings → Environment Variables**, add `ANTHROPIC_API_KEY` with
   your real key (do this in Vercel's dashboard, never commit it).
4. Deploy. Every push to `main` redeploys automatically; other branches get
   preview URLs.

## Project structure

```
app/
  page.tsx              — main screen: map + timeline + panels
  api/simulate/route.ts — server route calling the Anthropic API
  layout.tsx, globals.css
components/
  HistoryMap.tsx         — Leaflet map with GeoJSON polity overlays
  Timeline.tsx            — bottom scrubber with century ticks
  InterventionPanel.tsx   — left rail: prompt input + interpreted statement
  ConsequenceStream.tsx   — right rail: causal chain + branch probabilities
lib/
  types.ts     — WorldState / ConsequenceEvent / Branch shapes
  anthropic.ts — model call + zod schema validation
data/
  regions-1453.json               — placeholder GeoJSON polity geometry
  scenario-1453-england-wins.json — seed scenario + fallback consequence chain
CLAUDE.md — architecture rules, guardrails, and phased build plan
```

## Known gaps (see `CLAUDE.md` for detail)

- Map geometry is rough placeholder boxes, not sourced historical borders.
- Only one scenario is wired up end-to-end.
- No persistence yet (no database) — every session starts from the seed.
