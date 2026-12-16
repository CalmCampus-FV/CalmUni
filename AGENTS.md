# CalmUni

CalmUni is the source of truth for the CalmCampus university demos and prototypes: the reviewer preview web app (PWA) in `web/`, one config per university, and the published copies of every demo that is live on uni.calmcampus.app. Company demos live in [CalmCampus-FV/CalmBiz](https://github.com/CalmCampus-FV/CalmBiz), the website in [CalmCampus-FV/CalmWeb](https://github.com/CalmCampus-FV/CalmWeb), the iOS app in [CalmCampus-FV/CalmCampus](https://github.com/CalmCampus-FV/CalmCampus), and the research and design archive in [CalmCampus-FV/CalmCampus](https://github.com/CalmCampus-FV/CalmCampus) under `archive/`.

## Layout

- `web/` - the reviewer preview PWA (vanilla JS, no runtime deps). One JSON config per university in `web/config/universities/`. History comes from `web/` in the CalmCampus repo. See `web/README.md`.
- `web/shared/` - the CalmCampus house style for the presentation pages: `tokens.css` (colours, radii, fonts, the same values as `web/src/styles.css`), `components.css` (header with wordmark and language pill, banner, buttons, cards, disclaimer, footer, phone frame) and `fonts/` (Figtree and Caprasimo with their OFL licences). `npm run build:tuu` and `npm run build:unil` copy them into `published/tuu/`, `published/unil/` and `published/` (the landing page), so each folder stays self contained. `cobrand.css` is the university accent layer of the unofficial university demos: five colour tokens per university keyed by `data-uni` on `<body>` (top stripe, soft wash, selected and progress fills, phone bezel, banner), colours read from each university's public identity pages or live site, no logos, fonts unchanged. It is copied to `published/unil/` and `published/tuu/` but not to the landing page; `published/epfl/cobrand.css` is a hand copy that `web/test/cobrand.test.mjs` keeps equal. The `epfl-web-demo` branch does not carry this theme, because the published EPFL copy is hand-maintained.
  How to add a university accent: (1) add a `body[data-uni="<id>"]` block with the five `--uni-*` colours to `web/shared/cobrand.css`, with a one-line source comment; (2) put `data-uni="<id>"` on that demo's `<body>` and load `cobrand.css` after `components.css` and before `styles.css`; (3) add the colours to `web/test/cobrand.test.mjs`, which checks every contrast pair, and rebuild (or copy the file by hand for a hand-maintained demo).
- `web/unil/` - the UNIL showcase (a staff-facing page with a mockup of CalmCampus inside UNIL Campus), in French (default) and English: all text in `strings.fr.js` and `strings.en.js`, the HTML in `views.js`. Built into `published/unil/` (and the English entry page `published/unil/en/`) with `npm run build:unil`.
- `web/tuu/` - the TUU concept page, in Dutch (default) and English: settings without text in `config.js`, all text in `strings.nl.js` and `strings.en.js`. Built into `published/tuu/` (and `published/tuu/en/`) with `npm run build:tuu`. Unlisted: noindex and not linked from any page.
- `published/<demo>/` - the exact files that are live at `https://uni.calmcampus.app/<demo>/` (`quivr`, `demo`, `epfl`, `unil`, `tuu`), served by Vercel (`vercel.json`). `published/index.html` is the landing page, with its own copy of the shared styles and fonts.
- `scripts/check-published.py` - checks that the published copies are complete and load nothing from other hosts.

## Branches

- `main` holds the general preview (`default` config), the published copies and the repo docs.
- The reviewer preview demos that are a config of the shared app have their own branch `<id>-web-demo` (today `epfl-web-demo` and `quivr-web-demo`), made from `main`. Such a branch only adds its config, QR code, `test/<id>.test.mjs` and `web/HANDOFF.md`. Make app changes on `main` and merge `main` into the university branches, never the other way.
- UNIL and TUU are presentation pages, not configs of the shared app. They live on `main` under `web/unil/` and `web/tuu/`, use the shared house styles in `web/shared/`, and are built into `published/unil/` and `published/tuu/` (plus the English entry pages) with `npm run build:unil` and `npm run build:tuu`. `unil-web-demo` keeps an older copy of the UNIL source and is not the source any more.

## Publishing a demo (links already sent must keep working)

Vercel serves `published/` from `main` at uni.calmcampus.app. This repo is the only copy of the demos: nothing is synced to another repo.

1. The general preview, EPFL and Quivr copies in `published/demo/`, `published/epfl/` and `published/quivr/` are hand-maintained and no longer match a source build: edit them directly and never copy a build over them. Make the same string changes in `web/src/i18n/` and `web/config/`, so the source does not bring old text back, and bump the `CACHE` string in that demo's `sw.js` so returning visitors get the new files. They keep their own `styles.css`; `web/test/shared.test.mjs` checks that their `:root` tokens still equal `web/shared/tokens.css`.
   UNIL and TUU are built, not hand-edited: change `web/unil/` or `web/tuu/` (or the shared styles in `web/shared/`), then run `cd web && npm run build:unil` or `npm run build:tuu`. Each copies its folder, the shared styles and fonts into `published/<id>/` (UNIL also `config/share/unil.png` as `share.png`) and runs its tests. Both have no service worker, so there is no `CACHE` string to bump.
2. Work on a branch from `main`, run the checks below, open a PR into `main`, CI green, then merge. Vercel deploys `main` within a minute or two.
3. Only for a brand-new demo whose `published/<id>/` folder does not exist yet: on its university branch run `cd web && npm run check && npm test && npm run build`, then on a branch from `main` copy that one build with `cp -R web/dist/<id> published/<id>`, and add `<id>` to the `X-Robots-Tag` rule in `vercel.json`. From then on, edit the published folder directly.

Never rename or remove a published folder: the URLs (`/quivr/`, `/quivr/?lang=en`, `/demo/`, `/epfl/`, `/unil/`) have been sent to universities, on uni.calmcampus.app and on cc.braunf.com. The same goes for `/tuu/`, `/unil/en/`, `/unil/?lang=en`, `/tuu/en/` and `/tuu/?lang=en`.

UNIL and TUU switch language with the `.lang` pill in the page header or `?lang=en`, in memory only: they store nothing (no localStorage, cookies or IndexedDB) and their CSP has `connect-src 'none'`. The `en/index.html` entry pages are generated by the build (`web/scripts/entry-page.mjs`) for English link previews; never edit them by hand.

## Hosting: Vercel at uni.calmcampus.app

- This repo is hosted on **Vercel**, configured by `vercel.json`: Vercel runs `python3 scripts/check-published.py` as the build command (a failing check blocks the deploy) and serves `published/` at **https://uni.calmcampus.app/<demo>/** on every push to `main`. `trailingSlash: true`, `cleanUrls: false`, and an `X-Robots-Tag: noindex, nofollow` header on `/` and every demo path. `vercel.json` also sends the security headers (`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`) on every path and `Cache-Control: no-cache` on each `sw.js`. `published/index.html` is the landing page for the root. When a page gets or loses a noindex tag, update the header rules in `vercel.json` to match. GitHub Pages is no longer used.
- The links already sent on cc.braunf.com (`/quivr/`, `/quivr/?lang=en`, `/demo/`, `/epfl/`, `/unil/`) redirect, keeping the path and query, to calmcampus.app and from there to the same address on uni.calmcampus.app (the redirect rules are in CalmWeb's `vercel.json`). CalmWeb keeps no copy of the demos, so there is nothing to sync there.

## Commands

```bash
python3 scripts/check-published.py
cd web && npm run check && npm test && npm run build   # then npm run e2e (needs Playwright, see web/README.md)
cd web && npm run build:unil && npm run build:tuu      # UNIL and TUU into published/, then npm run e2e:unil && npm run e2e:tuu
```

CI (`.github/workflows/ci.yml`) runs both on every branch. `.github/workflows/claude.yml` is the Claude Code action (write access, triggered by `@claude`); it needs the `CLAUDE_CODE_OAUTH_TOKEN` repository secret.

## Wording rules (all CalmCampus copy)

- Never claim pilots, results, partnerships or detection. No "early signs", no "stop burnout", no claim that CalmCampus finds burnout or gets students to seek help. Wellness wording only ("supports").
- Every user-facing surface carries the full disclaimer: we are students, not medical professionals; CalmCampus does not diagnose or treat; we strongly suggest a doctor or student support.
- The check-in takes less than a minute. Answers stay on the phone (in the browser's local storage for the web preview); nothing is sent anywhere.
- No em dashes. `web/scripts/check.mjs` and `scripts/check-published.py` fail CI on "early signs" (and its French and Dutch forms), "stop burnout", detection wording and em dashes.
- Names: Florian Braùn (with the ù) and Hélène David.
- No third-party scripts, fonts, analytics or embeds. Labelled example data is allowed only in preview builds and is always marked Example.

