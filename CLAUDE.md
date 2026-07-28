# Divergence — project instructions for Claude Code

## What this is

An interactive causal simulator for history. The user picks a moment, proposes
a counterfactual ("England wins the Hundred Years' War"), and watches the
consequences propagate forward on a map with an inspectable causal chain —
not a static "what if" essay, and not a chatbot with a map bolted on.

The core loop: **change history → watch consequences propagate → understand why.**

Current scope (do not expand without discussion): Western Europe, 1453–1550,
one flagship scenario (England wins in 1453). This is deliberate. See
"Guardrails" below before adding regions, eras, or open-ended prompting.

## Architecture rules

1. **The LLM proposes, the app disposes.** The model (`lib/anthropic.ts`)
   never writes directly into app state. It returns JSON validated against
   the zod schema in `interventionSchema`. If validation fails, reject the
   response — do not attempt to auto-repair malformed output by guessing
   at the model's intent.

2. **State is explicit, not conversational.** Every simulated year is a
   `WorldState` object (`lib/types.ts`), not something implied by chat
   history. If you add multi-step/iterative simulation (year-by-year agent
   loops), pass the full current `WorldState` back into every call. Never
   rely on the model "remembering" a previous turn.

3. **Fact vs. inference must stay visually distinguishable.** Every
   `ConsequenceEvent` carries a `confidence` level. Do not remove this or
   collapse it into plain narrative text — the whole pitch of this product
   over a static alt-history essay is that uncertainty is visible and
   inspectable, not smoothed over.

4. **Map data is the hard part, not the frontend.** `data/regions-1453.json`
   currently uses rough bounding-box geometry as a placeholder — it is NOT
   historically accurate and should be treated as a known gap, not
   forgotten technical debt. Before treating any region's borders as
   "done," check them against an actual historical atlas source. Historical
   borders were frequently contested, feudal rather than national, and
   claimed-vs-administered are often two different things — don't
   collapse that nuance into one clean polygon per polity unless a source
   genuinely supports it.

## Historical & product guardrails

- **Do not implement open-ended arbitrary-year prompting yet.** "England
  wins in 1453" is a bounded, well-documented divergence. "What if Rome
  never existed" asks the model to reconstruct two thousand years of
  downstream history with no scaffolding — that produces confident-sounding
  fabrication, not simulation. If asked to generalize the prompt input,
  push back and suggest constraining it to the modeled window first
  (see phased plan below).
- **Never let the model silently resolve ambiguity in the user's prompt.**
  The `interpretedStatement` step exists specifically so assumptions are
  shown and editable, not buried. Don't remove or auto-accept this step.
- **Every generated consequence must cite which existing polities it
  affects**, using ids already present in `WorldState.polities`. Do not let
  the model invent new states, rulers, or technologies that aren't
  plausible given the current year and world state.

## Phased build order (don't skip ahead)

1. **Concept demonstrator** (current phase) — one hand-authored scenario,
   polished UI, real interactivity. `data/scenario-1453-england-wins.json`
   is the seed/fallback for this phase.
2. **Constrained scenario engine** — ~10 curated divergence points, still
   within 1300–1700 Europe.
3. **Open counterfactual prompting** — user-authored interventions, but
   still bounded to the modeled period/region.
4. **Broader historical world** — new regions/eras added deliberately, one
   at a time, each validated against real sources before shipping.
5. **Collaborative alternate worlds** — publishing, forking, shared
   universes. Out of scope until 1–4 are solid.

Do not jump to a later phase because it seems easy to bolt on — each phase
assumes the discipline of the previous one is already working.

## Conventions

- **Stack**: Next.js (App Router) + TypeScript + Tailwind, deployed on
  Vercel. React-Leaflet for the map (chosen over MapLibre — see below).
- **Why Leaflet, not MapLibre/Mapbox GL**: the map here is stylized
  political regions as GeoJSON polygons that need to be recolored/reshaped
  per year, not a photorealistic raster/vector basemap. Leaflet + SVG
  overlays is the simpler, more appropriate tool for that; only reach for
  a WebGL renderer (Mapbox GL / deck.gl) if/when you're animating large
  numbers of individual unit markers and Leaflet's SVG layer becomes the
  bottleneck.
- **Design tokens** live in `tailwind.config.ts` (`ink`, `parchment`,
  `brass`, `confidence.*`, `ivory`). Don't introduce ad hoc hex values in
  components — extend the token set deliberately if a new color is
  genuinely needed.
- **API keys** are server-side only (`ANTHROPIC_API_KEY` in `.env.local`,
  read in `lib/anthropic.ts` via `route.ts`). Never call the Anthropic API
  directly from a client component.

## Suggested subagents (if you split this into Claude Code subagents)

- **map-agent** — Leaflet, GeoJSON, region styling, timeline-driven
  border transitions.
- **simulation-agent** — world-state transitions, event dependency graph,
  branch probability logic.
- **historical-data-agent** — sourcing and encoding rulers, borders,
  alliances, populations for new regions/eras; responsible for flagging
  when geometry is placeholder vs. sourced.
- **ai-integration-agent** — prompt design in `lib/anthropic.ts`, schema
  validation, handling model refusals/malformed output gracefully.
- **validation-agent** — contradiction checking, scenario regression
  tests, rejecting impossible state transitions (e.g., a ruler acting
  after their death year).

## Local dev

```bash
npm install
cp .env.example .env.local   # then add your real ANTHROPIC_API_KEY
npm run dev
```

The app works without an API key — it falls back to the pre-authored
`scenario-1453-england-wins.json` chain and surfaces a visible message
explaining why live simulation isn't running, rather than failing silently.
