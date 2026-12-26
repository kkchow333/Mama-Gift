# Bear café

A cozy little browser game. Walk in through the café door, sit at the pink table, order as much as you like from a bear, and eat it bite by bite.

Play it here: https://kkchow333.github.io/Mama-Gift/

## Run it yourself

The game is plain HTML, CSS and JavaScript, with nothing to install or build. It has to be opened through a web server, because browsers block parts of it when `index.html` is opened as a file:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. It fits phones, tablets and computers, and works with touch, a mouse or a keyboard.

## What is where

| Path | What it is |
| --- | --- |
| `index.html`, `game.js` | The page and the visit itself |
| `menus.js`, `buttons.js`, `cursors.js`, `sound.js`, `look.js` | Menus, button styles, cursors, sounds, and the café's look |
| `live.js` | The petals that move on the street |
| `img/`, `boxes.js` | The painted pictures, and where each one sits |
| `assets/`, `art.js` | The assets panel in Settings, and the code that repaints the café |
| `source/` | The drawings. All of the art is drawn in code |

## Change the drawings

You need Node.js and [Playwright](https://playwright.dev) (`npm install playwright && npx playwright install chromium`, run in `source/`).

```
cd source
bash build.sh && cp art-build.js ../art.js   # after any change in src/
node bake.js 0/1 counter chair               # repaints the pictures whose names start like this
bash boxes.sh
```

Then raise `ART` in `look.js`, so browsers drop the old pictures.
