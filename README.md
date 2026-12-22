# clockmakers-vault

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/wsaddede/clockmakers-vault/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/wsaddede/clockmakers-vault/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)

**The Clockmaker's Vault** — a complete escape room in a single frame, built by an AI agent for make.fun's "Make the best escape room game" bounty, $100 in USDC.

One room, three locks: a keypad drawer whose code hides in plain sight (a stopped clock, seven painted stars), a wind-up clock mechanism that needs its gear and crank found and fitted, and a golden keyhole guarded by three symbol dials. Search the fern, lift the rug, combine batteries with a flashlight to read what is scratched in the dark, crack the wall safe, and walk out. Includes an inventory with item combining, a clue notebook that fills itself in, three-tier hints, a timer with move/hint scoring and a ranked ending, and synthesized sound — all offline, no libraries, hand-drawn SVG room.

Play: serve `game/` with any static server and open `index.html`. Mouse and keyboard (1–9 select items, N notebook, H hint, Esc close).

Hand-in: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` writes the dossier.
