# CalmCampus web preview (PWA)

A reviewer preview of CalmCampus that runs in any phone or desktop browser and installs to the home screen. It is built for non-technical reviewers at a university (student services, student associations): they open a link, add it to the home screen and try it for a few days. No account, no backend, no analytics. Answers live in the browser's local storage on the device and are never sent anywhere.

Each university is one JSON file in `config/universities/`. Adding a university is a config change, not a code change.

```bash
cd web
npm run check     # validates every config and string file (EN/FR/NL parity, voice, references)
npm test          # unit tests: scoring, weeks, storage, example data, phone signals, language, config
npm run build     # check + build into dist/ (default at the root, one folder per university)
npm run dev       # build and serve dist/ at http://localhost:8080
npm run e2e       # end to end in WebKit and Chromium (phones, a desktop window, offline)
E2E_URL=https://uni.calmcampus.app/<id>/ npm run e2e     # the same checks against a deployed copy that still matches its build
npm run build:unil   # UNIL showcase (unil/) into ../published/unil/, with the shared styles, then its tests
npm run build:tuu    # TUU concept page (tuu/) into ../published/tuu/, with the shared styles, then its tests
npm run e2e:unil     # UNIL and TUU end to end in WebKit and Chromium, served from ../published/
npm run e2e:tuu
```

Node 20+. No `npm install` is needed to build or run. Playwright is only needed for `npm run e2e` and `scripts/make-icons.mjs`; install it outside the project's dependencies with `npm i --no-save playwright && npx playwright install webkit chromium`. CI (`.github/workflows/ci.yml`, job `web`) runs check, test, build and e2e.

## Branches: one general version, one branch per university config

- `main` holds the general preview: the app and the `default` config ("your university", services without contact details, the European emergency number). It is what any university sees before it has its own version.
- Each university that uses the reviewer preview as a config gets its own branch, `<id>-web-demo`, created from `main`. It only adds what is specific to that university: `config/universities/<id>.json`, its QR code in `config/qr/`, `test/<id>.test.mjs` and a `HANDOFF.md` with the state of that demo. Everything else stays identical to `main`.
- UNIL and TUU are presentation pages, not configs of the reviewer preview. They live on `main` under `web/unil/` and `web/tuu/`, use the shared house styles in `web/shared/`, and are built with `npm run build:unil` and `npm run build:tuu`.
- App changes are made on `main` (or a feature branch into `main`) and then merged from `main` into each university branch. A university branch is never merged into `main`.
- `npm run e2e` tests the university of the branch it runs on (the one config besides `default`, else `default`), with every expected text taken from that config.

## What a reviewer sees

- **Welcome** on first open: what CalmCampus is, that this is a preview, and, when opened in the browser instead of the installed app, how to add it to the home screen: numbered steps on iPhone and Android, and on a computer a QR code to the phone link (`publicUrl` and `qr` in the config). The language switch sits in the header on every screen (one button per other language); About also has the full list of languages.
- **Home**: the weekly check-in and "This week on your phone": example sleep, phone use after midnight and steps, each compared with the student's usual week. Three example weeks (calm, exams, difficult) show how the check-in adapts; after picking another one, Home offers to redo the check-in.
- **Check-in**: questions with a notable phone signal come first and say what the phone noticed; questions whose signal looks usual, or that no phone signal can measure, say so. Yes, No and Skip stay pinned at the bottom. A double tap answers one question only, and the whole check-in is one step in the browser history, so the phone's back button never returns into a finished check-in.
- **Result**: the level, what the student noticed (and how many questions were skipped), what the phone noticed in the example week the check-in was done with, one next step (a service from the config), the emergency numbers, and in a preview the next thing to try.
- **My weeks**: the history, with the reviewer's own check-ins and the example weeks in separate groups.
- **Support**: every service from the config and the emergency numbers.
- **About**: "Things to try" (a five-step guide that ticks off what the reviewer has done), "Every possible result" (each level, the number of yes answers that leads to it and the service it suggests), language, feedback, a button to book a 20-minute call, privacy, Start over, and the build version.

Opened inside another app's own browser (an iOS WKWebView or an Android WebView, for example from a student app's link), the app hides the home-screen steps, works without a service worker, and falls back to memory if storage is switched off. `npm run e2e` checks the check-in in both.

In the web preview, the result depends on the four answers and the phone data is example data. The iPhone app reads optional health data (sleep and steps, from Apple Health) only on the phone and is designed to combine it with the answers; screen time is planned. In the preview, the example data only decides which question comes first and what context is shown. A browser cannot read Apple Health, Screen Time or Health Connect, so the web preview uses examples; the native iOS app ([CalmCampus](https://github.com/CalmCampus-FV/CalmCampus)) is where real phone data belongs.

## Choosing a university

- Folder: `dist/<id>/` opens that university, `dist/` opens the default setup.
- URL: `?u=<id>` on any folder overrides it. `?lang=en`, `?lang=fr` or `?lang=nl` picks the language.
- `?demo=1` / `?demo=0` turn the example data on or off, only for a university without `"preview": true`. A preview build always shows the examples.
- Build one only: `node scripts/build.mjs --only <id>`

## How to add a university in 15 minutes

1. Create the branch: `git switch main && git switch -c <id>-web-demo`.
2. Copy `config/universities/default.json` to `config/universities/<id>.json`. The file name, without `.json`, is the id and the folder name (`/<id>/`).
3. Set `name`, `languages` and `defaultLanguage`. Every language listed needs a file in `src/i18n/` (English, French and Dutch exist). Set `nameInText` for the name as it reads inside a sentence, with its article where the language needs one (in French, "l'…" or "la …"). Keep `"preview": true` for a reviewer preview. Optional: `logo.text`, or `logo.image` once you have permission to use the logo.
4. Translate the four `questions` into every language. Never change a question `id` later. Bump its `version` when the wording changes. Each question can list `signals` (`sleep`, `lateScreen`, `steps`): the phone signals that belong to it.
5. Fill in `services`: for each one a `name`, a `purpose` and `contact` (`link` per language, `email`, `phone`, `hours`). Use `null` for anything you do not know and list it in `todo`. If the university's pages do not publish it at all (for example a service reached only by email), list it in `notPublished` with where you looked instead: no warning, and the app simply leaves it out. Copy details only from the university's own pages, and put that page in `source` and today's date in `verified`.
6. Fill in `emergency`: the campus emergency number first, then national lines. `number` is what people read, `tel` is what the phone dials.
7. Point each entry in `levels` at a service with `service` (`null` points to the support list). `minYes` is how many of the four answers must be yes for that level. The default is `0 steady`, `1 notice`, `2 support`, `3 care`.
8. Set `feedback.email` and `feedback.subject` (one text, or one per language). For the computer view, set `publicUrl` (the address the preview will have) and `qr` (an SVG QR code of that address in `config/qr/<id>.svg`, made once with any QR tool).
9. Optional, for a preview that is not one university:
   - `institutions`: for students of several universities (for example a student app used across a region). Each entry has an `id`, a `name` (and optional `nameInText`, `hint`), its own `services`, `levels` and campus `emergency` numbers (shown before the config's own `emergency`, which then holds the national lines). An entry without services needs `advice`: what to do instead, shown on Support and as the next step. The student picks once ("Which university are you at?", stored as `cc:<id>:uni`) and can change it in About. Start over asks again.
   - `pages`: extra screens at `#/<page id>` (also `#<page id>`), made of blocks: `h`, `p`, `note`, `list`, `items` (steps with `h` and `p`), `box` (blocks in a card), `links` (to other pages), `button` (an outside https link, `href` and `label`, opened in a new tab) and `table`. A table's `label` is `"example"` (made-up numbers, shown with the Example label) or `"target"` (with a `note` saying what the numbers are); the check refuses any other. A page can show a `frame`: a plainly generic phone with one CalmCampus `card` (`text`, `button`) and a `label` saying it is a mockup.
   - A page block can also be a `concept`: an interactive phone mockup of something not built (screens of type `banner`, `questions`, `overview`, `permissions`), with its `label` ("Concept: not built") on every screen. It uses example data only, keeps its state in memory, and every permission switch starts off. A table can also be `"info"` (text only; the check refuses digits in it).
   - `welcomeNote` (a card on the welcome screen and in About; a demo named after a real organisation says here that it is unofficial and not affiliated), `welcomeLinks` and `aboutPages` (`heading` and page `ids`): where those pages are linked from.
   - `privacyNote`: the config's own privacy line, shown instead of the welcome screen's third point and at the top of the privacy page. `privacyPrinciples`: the privacy page's closing line (the shared one cites the GDPR; EPFL's config adds the Swiss nLPD).
   - `languageFromBrowser: false`: the first visit always opens in `defaultLanguage`, whatever the browser's language. `languageSwitch: "all"`: the header shows every language, with the active one marked.
   - Website buttons say when the page is not in the reader's language, for example "Open the website (Dutch only)" or "Ouvrir le site web (en anglais)": the page's language comes from its address (a `/nl/`, `/en/`, `/fr/` or `/english/` path segment), or from `contact.linkLang` (per reading language, for example `{"nl": "nl"}`) when the address does not say. `contact.linkNote` overrides the label with your own text. The link also gets `hreflang`, and `npm run e2e` fails if a page in another language has no label.
   - A `frame` can also be a page block, so it sits under its own heading.
   - `share`: the link preview when the address is pasted in an email or a chat app (`og:` and Twitter tags, in `defaultLanguage`): `title`, `description`, and optionally `image` (`config/share/<name>.png`, 1200 × 630, copied as `share.png` next to that build's `index.html` and not kept offline) with `imageAlt`. Needs `publicUrl`. The page stays `noindex`.
   - `tries`: the reviewer's guide in About, instead of the five generic steps. Each step has `id`, `href`, `h`, `p` and `marks`: it is ticked once every mark was recorded. Marks: `checkin`, `results`, `support`, `feedback`, `uni` (a university picked), `frame` (the mockup's card opened), `page:<id>` (a page opened).
10. Add `test/<id>.test.mjs` for what matters at that university (routing, sources, emergency numbers) and a `HANDOFF.md` for the state of that demo.
11. Run `npm run check`. It fails on a missing translation, an unknown service, signal or page, a bad email or link, an exclamation mark, an emoji, a time in seconds (the check-in "takes less than a minute"), or a clinical word such as "disorder". TODOs show up as warnings. Then `npm test`, `npm run build` and `npm run e2e`.
12. Run `npm run dev`, open `http://localhost:8080/<id>/` and go through About > Things to try yourself.
13. Deploy (below).

Checklist before sending to a university: every `todo` is resolved or accepted, a staff member there has confirmed the service details, and the contact email in `feedback` is one you read.

## Deploying to uni.calmcampus.app

The files that go live are kept in `published/<id>/` at the root of this repo. Vercel serves them at `https://uni.calmcampus.app/<id>/` (the address in `publicUrl` and the QR codes), configured by `vercel.json` at the root of this repo. The links already sent on cc.braunf.com redirect to the same address there, so nothing is copied to another repo.

The general preview, EPFL and Quivr copies in `published/demo/`, `published/epfl/` and `published/quivr/` are hand-maintained and no longer match a source build: edit them directly and never copy a build over them. Make the same string changes in `src/i18n/` and `config/` here, bump the `CACHE` string in that demo's `sw.js`, run `python3 scripts/check-published.py`, open a PR into `main` and merge it once CI is green.

UNIL and TUU are built from `unil/` and `tuu/` with `npm run build:unil` and `npm run build:tuu`: each copies its folder and the shared house styles (`shared/`: `tokens.css`, `components.css`, `fonts/`) into `published/<id>/`, writes the English entry page `published/<id>/en/index.html` (`scripts/entry-page.mjs`), then runs its tests (no service worker, so no `CACHE` string). The university demos also get `shared/cobrand.css`, the university accent layer: colour tokens per university keyed by `<body data-uni="<id>">`, colours only, no logos, fonts unchanged. It is copied to `published/unil/` and `published/tuu/`, not to the landing page; `published/epfl/cobrand.css` is a hand copy kept equal by `test/cobrand.test.mjs` (the `epfl-web-demo` branch does not carry this theme, because the published EPFL copy is hand-maintained).

How to add a university accent:
1. Add a `body[data-uni="<id>"]` block with the five `--uni-*` colours to `shared/cobrand.css`, with a one-line source comment.
2. Put `data-uni="<id>"` on the demo's `<body>` and load `cobrand.css` after `components.css`, before `styles.css`; add the colours to `test/cobrand.test.mjs`, which checks every contrast pair. Both are in two languages: UNIL French and English (`unil/strings.fr.js`, `unil/strings.en.js`), TUU Dutch and English (`tuu/strings.nl.js`, `tuu/strings.en.js`; the settings without text stay in `tuu/config.js`). The two files of a page must keep the same keys and placeholders, which the tests check. `?lang=en` or `/<id>/en/` opens English, the header pill switches in memory, and nothing is stored. `npm run e2e:unil` and `npm run e2e:tuu` click through them in WebKit and Chromium.

Only for a brand-new demo whose `published/<id>/` folder does not exist yet, start from a build. Copy only its own folder, never all of `dist/`:

```bash
cd web && npm run build                       # on the new university's branch
# then, on a branch made from main, from the root of the repo:
test ! -e published/<id> && cp -R web/dist/<id> published/<id>
python3 scripts/check-published.py            # add <id> to the X-Robots-Tag rule in vercel.json, open a PR, CI green, merge
```

Vercel deploys `main` within a minute or two. `E2E_URL=https://uni.calmcampus.app/<id>/ npm run e2e` only fits a live copy that still matches its build; check the hand-maintained copies in a browser. Every preview is `noindex`: search engines index the site's home page, which links to the demo. Installed apps update themselves: the service worker fetches the new files past the browser cache, and the page reloads once the new version is ready (never during a check-in). The build version is shown at the bottom of About, so a tester can tell which build a phone runs.

## Accessibility

`npm run e2e` runs [axe-core](https://github.com/dequelabs/axe-core) (WCAG 2.1 A and AA rules, contrast included) on every screen in every language and fails on any serious or critical finding; it also tabs through the main screens and checks that each focused element has a visible outline (2 px or more, 3:1 against what is behind it), that every link and button has a label, that `<html lang>` follows the language, and that nothing moves when the phone asks for reduced motion. Install axe-core next to Playwright: `npm i --no-save playwright axe-core`.

## Privacy design

- Answers are stored in `localStorage` under keys that start with `cc:`. Start over (or Delete my data, outside preview builds) removes all of them.
- The app makes no request to any other origin. Fonts (Caprasimo, Figtree, both SIL OFL) and Lucide icons are bundled. A Content Security Policy in `index.html` (`connect-src 'self'`) enforces this in the browser.
- The only network traffic is loading the app files from the host. The host can keep ordinary request logs; the privacy screen says so. Choose a host with analytics off.
- Example weeks are written to their own key (`cc:<id>:demo`) and carry `demo: true`; the student's own check-ins never get that flag. Examples and example phone data are always labelled Example. This is the one place the product shows made-up data, as an exception to the "no synthetic data" rule, so a reviewer can see trends, adaptation and every result without waiting weeks.
- The guide's progress (`cc:<id>:tried`) only records which preview steps were opened, on the device.
- "Send feedback" opens a `mailto:` draft with a few neutral prompts. Nothing from the app is attached.
- "Book a 20-minute call" is a plain link to the team's Google Calendar booking page, opened in a new tab. Nothing is loaded from Google until it is tapped.
- Display text goes through `typography()` (`src/lib/i18n.js`): typographic apostrophes, French spacing before ? ! ; :, and no line break inside numbers, phone numbers or "24 h/24". Links never do.

## Hosting elsewhere

`dist/` is plain static files. Every folder is a complete app with its own manifest and service worker, using relative paths, so it works under any path.

- Any static host works: Cloudflare Pages, Netlify, GitHub Pages, or a folder in an existing site repo.
- Serve over HTTPS (required for install and offline).
- The build writes no header file. On uni.calmcampus.app the headers come from `vercel.json`; on another host, set `Cache-Control: no-cache` on `sw.js`. The service worker also bypasses the HTTP cache itself when it installs.

## Known limitations

- On iPhone, Safari and the installed home-screen app have separate storage. Install first, then use the app only from its icon. The welcome screen says how.
- Clearing browser data deletes the answers. They are not backed up anywhere, by design.
- Answers are not shared between a phone and a laptop.
- Checked end to end in WebKit (iPhone SE, iPhone 14) and Chromium (Pixel 7, desktop), including offline. Emulators do not replace a pass on a real iPhone and a real Android phone before sending a version to a university.
- The old cc.braunf.com links only redirect now. That redirect runs through Cloudflare, which adds Network Error Logging headers: browsers that support it may report a failed load of the old address to Cloudflare. It can be turned off in the Cloudflare dashboard.
