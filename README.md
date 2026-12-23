# CalmUni

[![CI](https://github.com/CalmCampus-FV/CalmUni/actions/workflows/ci.yml/badge.svg)](https://github.com/CalmCampus-FV/CalmUni/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Quality Gate Status](https://sonarcloud.io/api/project_badges/measure?project=CalmCampus-FV_CalmUni&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=CalmCampus-FV_CalmUni)
[![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=CalmCampus-FV_CalmUni&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=CalmCampus-FV_CalmUni)
[![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=CalmCampus-FV_CalmUni&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=CalmCampus-FV_CalmUni)
[![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=CalmCampus-FV_CalmUni&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=CalmCampus-FV_CalmUni)
[![Coverage](https://sonarcloud.io/api/project_badges/measure?project=CalmCampus-FV_CalmUni&metric=coverage)](https://sonarcloud.io/summary/new_code?id=CalmCampus-FV_CalmUni)

University demos and prototypes for **CalmCampus**, a weekly wellbeing check-in for students that takes less than a minute and keeps every answer on the phone.

> We are students, not medical professionals. CalmCampus does not diagnose or treat. If you need help, we strongly suggest a doctor or your student support service. If you are in crisis, contact your local emergency number or a crisis line.

## What's here

| Path | What it is |
|---|---|
| [`web/`](web/) | The reviewer preview, an installable web app (PWA). One config file per university, no backend, no analytics. See [`web/README.md`](web/README.md) |
| [`web/shared/`](web/shared/) | The CalmCampus house style (tokens, components, fonts) shared by the presentation pages, and `cobrand.css`, the university accent layer (colour tokens per university keyed by `data-uni`, no logos, fonts unchanged) for UNIL, TUU and EPFL, not the landing page |
| [`web/unil/`](web/unil/), [`web/tuu/`](web/tuu/) | The UNIL showcase (French and English) and the TUU concept page (Dutch and English), built into `published/` with `npm run build:unil` and `npm run build:tuu` |
| [`published/`](published/) | The exact files of each live demo: [`/quivr/`](https://uni.calmcampus.app/quivr/), [`/demo/`](https://uni.calmcampus.app/demo/), [`/epfl/`](https://uni.calmcampus.app/epfl/), [`/unil/`](https://uni.calmcampus.app/unil/), and the unlisted `/tuu/` |
| [`scripts/`](scripts/) | `check-published.py`, the check CI runs on the published copies |

The reviewer preview demos that are a config of the shared app each have their own branch, `<id>-web-demo`; `main` holds the general preview. UNIL and TUU are presentation pages and live on `main` under `web/unil/` and `web/tuu/`, with the shared house styles in `web/shared/` and their own build scripts `npm run build:unil` and `npm run build:tuu`.

## How a demo goes live

The demos are live at [uni.calmcampus.app](https://uni.calmcampus.app/), hosted on Vercel (configured by [`vercel.json`](vercel.json)). Vercel deploys `published/` on every push to `main`, after `scripts/check-published.py` passes. The general preview, EPFL and Quivr copies in `published/demo/`, `published/epfl/` and `published/quivr/` are hand-maintained and no longer match a source build: edit them directly and never copy a build over them. UNIL and TUU are built from `web/unil/` and `web/tuu/` on `main` with `npm run build:unil` and `npm run build:tuu`, which also copy the shared house styles from `web/shared/`. Open a PR into main and merge it. The links already sent on cc.braunf.com redirect to the same address on uni.calmcampus.app, so nothing has to be copied to another repo. Details in [AGENTS.md](AGENTS.md).

Security headers (Content-Security-Policy, frame protection, HSTS and the rest) live in [`vercel.json`](vercel.json) on every path: `script-src` is `'self'` only, `style-src` keeps `'unsafe-inline'` because the demos use `style` attributes (chart bar heights among them), `img-src` also allows `data:` for the empty favicon of UNIL and TUU, and [`web/test/security-headers.test.mjs`](web/test/security-headers.test.mjs) guards the values; the end-to-end tests serve them and fail on any CSP violation.

## Related repositories

- [CalmCampus](https://github.com/CalmCampus-FV/CalmCampus): the iOS app
- [CalmWeb](https://github.com/CalmCampus-FV/CalmWeb): the website at calmcampus.app
- [CalmBiz](https://github.com/CalmCampus-FV/CalmBiz): company demos
- [CalmCampus/archive](https://github.com/CalmCampus-FV/CalmCampus/tree/main/archive): research and design archive

## Team

Florian Braùn and Hélène David.

## License

[MIT](LICENSE) © 2026 Florian Braùn, Hélène David.
