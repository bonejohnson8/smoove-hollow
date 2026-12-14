# Smoove Hollow • Grand Tour 10

Play online at **[slop.cc/smoov](https://slop.cc/smoov)**.

Choose Grand Tour on the title screen or press T for 12 playable stops. Try Mine No. 1, Bellwater, Signal Tower and Porchlight. These previews use a temporary journal. Return to the title and choose Move in or Continue to play for keeps. Transfer existing campaigns by exporting a save in the previous version and loading it here if your browser isolates local files.

The v9 Porchlight source is the foundation. This release adds a desktop and phone tour picker with real game thumbnails, controller navigation, per-session visit stamps and automatic selection of the next stop. It also reduces scenery drawing outside the camera. The radio records, original score and arcade remain intact. The supplied Porchlight-Demo.json is optional. Loading it replaces your slot.

See hollow10/checks for verification, including the completed v9 journal round trip, all 12 stops, the campaign, touch and simulated controller routes, offline installation, 20,000 randomized histories and scenery comparisons. The 54-second reel cuts together fixed-step gameplay from editions 7 to 10 with a separate mix from the score. Physical phones and controllers, Safari, device frame rates and live TV remain unverified. No public deployment was performed.

See hollow10/README.md for the game guide, phone controls, home-screen install, save transfer, movie controls, hosting and QA.

Run npm ci followed by python host.py from the hollow10 directory. This produces Smoove-Hollow-10.html and Grand-Tour-Host.zip next to this file. The portable game runs offline. For direct TV playback on the station origin see the section on serving the web build. No deployment is included.

The arcade folder and MIDI belong to the original rhythm game. For the radio scores and their sources, open hollow10/score. To test save transfers from earlier releases, run python qa/history.py inside hollow10. The checks directory contains recorded test results.

## License

Released under the [MIT License](LICENSE). Bundled third-party fonts (`Fredoka`, `Lilita One`, `Luckiest Guy`) and `Three.js` retain their respective licenses in `hollow10/assets/` and `arcade/node_modules/@fontsource/`.
