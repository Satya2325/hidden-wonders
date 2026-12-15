# Hidden Wonders

[![Bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Satya2325/hidden-wonders/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![Reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/Satya2325/hidden-wonders/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

An offline spot-the-difference game for make.fun. Follow a pair of owls through Whisperwood, explore a palace courtyard in Jaipur, dive into the Sunken Court and visit the Midnight Bazaar.

Open **game/index.html** in Chrome. Click a difference in either painting. Each discovery earns 100 points. A miss costs 15. Press H for a hint at a cost of 30 points, up to twice per scene. Press P to pause. Finish within three minutes for a point per full second saved, rounded up. Each numbered button starts that scene afresh.

![Whisperwood gameplay](screenshots/01.jpg)

## Development

Use Node.js 22.18 or later. Run `node serve.ts` for a local preview at http://localhost:8080. No npm install or network connection is needed.

Build into a fresh output directory in Windows CMD.

```cmd
set "MAKEFUN_OUTPUT_DIR=out"
node main.ts
```

The program copies game/ and screenshots/ and generates out/dossier.json with the unchanged make.fun library. The grader uses /output by default.

Run `node test.mjs` with desktop Chrome installed on Windows to play each scene and refresh the four screenshots. The test uses Chrome's debugging pipe and a temporary profile.

Original AI-generated illustrations, canvas details and synthesized Web Audio tones. MIT licensed.
