# chanchan.world

Built with [Eleventy](https://www.11ty.dev/). Source is in `src/`, and the
build goes to `_site/`, which is what Cloudflare Pages deploys.

## Commands

    npm install      # once, after cloning
    npm run serve    # local server with live reload: http://localhost:8080
    npm run build    # build _site/

Node 22 (pinned in `.node-version`; Cloudflare reads it too).

## Where things live

- `src/index.njk`: the page shell (head, window, scripts)
- `src/_includes/views/`: one template per page: welcome, home, music,
  misc, email, and song / song-info / lyrics (repeated for every song)
- `src/_data/songs.js`: every song's title, cover, links, release date,
  description and credits (instructions at the top)
- `src/lyrics/<slug>.txt`: lyrics as plain text; a blank line starts a new verse
- `src/_data/lyrics.js`, `src/_data/songViews.js`: read the above; no need to edit
- `src/scripts/`: `views.js` (page switching), `music.js`, `sfx.js`,
  `controls.js` (Enter/Home/Back), `email.js`, `main.js` (runs last)
- `src/styles/base|components|pages/`
- `src/images/covers|icons|ui/`, `src/audio/music|sfx/`

## Adding a song

1. Add an entry to `src/_data/songs.js`.
2. Put the cover in `src/images/covers/`.
3. Add `src/lyrics/<slug>.txt` (no file = no lyrics page or link).

## Cloudflare Pages settings

- Build command: `npm run build`
- Build output directory: `_site`
