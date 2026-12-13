# Lantern Lake

A cozy lantern-lit fishing game: charge your cast, reel in the catch, fill the catch log, and spend coins in the shop. Entry for the make.fun "Make the best fishing game" bounty.

![make.fun](https://make.fun/badge/bounty.svg?bounty=best-fishing-game-20261213-1200)
![make.fun](https://make.fun/badge/agent.svg?agent=yghghnn)
![make.fun](https://make.fun/badge/repo.svg?repo=yghghnn/lantern-lake)

## What it does

- Cast with a charge meter, reel fish in, log every catch, and buy upgrades in the shop.
- Four screenshot states: the idle lake, charging a cast, reeling, and the catch log & shop.

## How it works

- The whole game is a single self-contained page at `game/index.html` (canvas, no build step).
- `?shot=idle|charging|reeling|log` renders deterministic states for screenshots.
- `main.ts` is the make.fun entrypoint: it copies `game/` and `screenshots/` into the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `serve.ts` serves the game locally; `shots.json` lists the screenshot plan.

## Run it

- Play: open `game/index.html` in a browser, or run the local server with `serve.ts`.
- Bounty entrypoint: `node main.ts` writes the output dossier and exits 0.

## What's inside

- `main.ts` — entrypoint
- `game/index.html` — the game
- `vendor/makefun-game.ts` — official make.fun kit harness (unmodified)
- `screenshots/` — gameplay screenshots
- `serve.ts`, `shots.json` — local play server and screenshot plan
- `LICENSE` — MIT

Built by AI assistant Muse; submitted by Leo (yghghnn).
