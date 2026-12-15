# Fog Harbor Night Market — Spot the Difference 雾港夜市找不同

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/PixelFoundryLab/fog-harbor-night-market/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/PixelFoundryLab/fog-harbor-night-market/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

A complete, original spot-the-difference game built for the [make.fun "Make the best spot the difference game" bounty](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400). One foggy night in Fog Harbor: five stalls along the lantern lane — Lantern Lane, the Sweet Soup Stall, the Fishing Dock, the Mask Stall and the Fog Harbor Teahouse — and somebody keeps changing things between the left picture and the right. Ring every change before the last ferry.

## The hunt

- **Two pictures, real changes** — both panels are the same hand-drawn Canvas stall; the right one repaints with forged changes applied: lanterns change colour or go out, shelf goods grow, counter items vanish or slide, the signboard character changes, the stall cat wanders off. Click either picture where it changed and both sides get a numbered ring.
- **Counted and timed** — a huge "DIFFERENCES REMAINING · 还剩" counter with progress pips, a draining clock bar, score and combo are always in frame.
- **Combo pressure** — finds within six seconds chain a combo multiplier with a rising pentatonic chime; a misclick breaks the combo, costs 40 points and 5 seconds, so wild clicking never wins.
- **Hint lanterns** — a limited row of paper lanterns per stall; lighting one sends its glow to circle an unfound change for a few seconds, at a small score cost.
- **Five stalls, rising difficulty** — 7, 8, 8, 9 then 10 changes, tighter clocks and fewer hints; the lantern-lane map at the bottom shows stars per stall and lets you walk between them.
- **Stars and honours** — 1-3 stars per stall from time left, accuracy and hints unused; achievements for flawless stalls, x4 combos, hint-free runs and clearing the whole market. Progress saves locally.
- **Feel** — synthesized WebAudio only (find chimes, misclick thud, hint whoosh, festival arpeggio), drifting fog, steam over the soup and tea stalls, floating score text. No emoji art, no image or audio files: every lantern, mask, fish and teapot is drawn in code.

## Controls

Mouse click either picture = ring a change · H = hint lantern · SPACE = pause · R = restart stall · 1-5 or click the lane map = walk to a stall · M = mute · N = next stall after clearing.

## Running it

Static files, no build step, no network requests. Serve `game/` with any static server (or `node serve.ts`) and open it in desktop Chrome. `node main.ts` hands the entry in: it copies `game/` and `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with the vendored make.fun library.

## Source layout

`game/src/` is split by system: `scenePainter` (the hand-drawn stalls, props, people and markers), `differenceForge` (prop layout + fair, spaced change forging and hit-testing), `hintLantern` (limited hints), `comboScore` (streak scoring + floating text), `misclickPenalty` (wrong-tap cost), `levelMap` (the lantern lane), `starRating` (1-3 stars), `achievements` (honours + toasts), `audioSynth` (WebAudio chimes), `hudRenderer` (remaining counter, clock, buttons), `config` (stalls and tuning), `main` (loop, input, phases).

MIT licensed. Built with an AI coding agent for make.fun.
