# Bootyhole First

A single-player rhythm runner built around the 106-second MIDI rendition of “It’s Over.” The miner carries the coal in his shorts. More cargo makes him wider and slows his lateral movement. The rodent on the progress bar is wearing the title of the game.

## Play

Open Bootyhole-First.html in a current desktop browser. The game runs from one file and needs no server, account or network. On mobile, open in a browser that allows JavaScript in local HTML files. A file-preview app may display only the splash screen.

Use Left and Right or A and D to switch tracks. Press Space to slam on the gold line. The 1, 2 and 3 keys select lanes directly. On a touch screen use the arrow and slam controls, or tap a track to move and tap the current track to slam. Escape pauses. H opens the guide. M toggles audio. Enter starts a shift or retries the same track after the results appear.

Bank **1,950** by the end of the song. Coal, coins, gold and fries collect on contact. Slam within 172 ms of a beat to double the pickup value or within 79 ms to triple it. Blue crystals require a slam. Red crates spill your pocket loot. At the six cart crossings, choose the green lane for a 12% deposit bonus and a one-hit hard hat, or stay on a purple lane to raise the multiplier up to 3×. The exit automatically deposits what remains. A hit never takes points from the bank.

A track number identifies one deterministic layout. Retry repeats it. New track rolls another. The best score stays on the current device when the browser allows local storage.

## Build

The HTML in this archive is ready to play. With Python 3, run the following from the extracted folder to rebuild it from editable source and packaged assets.

```sh
python arcade/package.py
```

The game uses the embedded stereo MP3 rendered from Its-Over.mid. The original models and poses were rendered into transparent sprite sheets for the browser. The game draws a scrolling perspective tunnel with those sprites. No external scripts are needed. The archive includes the Lilita One, Luckiest Guy and Fredoka font licenses.

- engine.js owns the timing map, score, movement, and track generation.
- game.js handles controls, musical feedback, effects, menus and the results screen.
- track.js draws the mine, runner, and pickups.
- interface.js draws the title, buttons and shared widgets.
- art contains the rendered assets. To change the 3D models, see the optional Python rendering files at the project root and the sprite scripts in arcade. These require an EGL context, NumPy, Pillow, PyGLM, trimesh and ModernGL. Run them from the folder containing this README.

## Verify

From arcade/qa, run with Node 20 or newer.

```sh
node bots.js 1000
node adversarial.js 10000
node fuzz.js
node props.js
```

The first three commands ran 11,000 policy simulations, 10,000 adversarial simulations, and 10,000 additional games with distinct seeds and randomized timing. Seeds repeat across policies to compare them on identical layouts. The last command compared 500 deterministic replays across different frame schedules and checked beat boundaries. Failures write a replay seed or stop on the relevant assertion.

The checks cover legal lanes, one outcome per row, an independent ledger of deposits and losses, nondecreasing bank totals, rejection of stale clocks and invalid lane inputs, and exactly one final settlement. The engine has no multiplayer server or simulated wall geometry. There are three legal tracks. The results cover only the inputs tested.

For the browser checks install Python Playwright and set BROWSER to the full path of a Chromium executable. Run python ui.py and python live.py in the qa directory. The recorded full-length automated runs used a 1280 × 720 software-rendered Chromium window. See the logs for performance, timing and control checks. Performance will vary by device.

A 492 ms tapping loop used to win all 1,000 correctly steered courses. After adding the repeated-tap guard it won zero. A stationary bot with perfect timing won zero. A blind bot alternating lanes with perfect timing still passed 20 of 1,000 courses. This preserves the value of musical timing. The simulated beginner and skilled policies in policies.log use scripted inputs.
