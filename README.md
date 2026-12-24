# LeetCode Student Progress Tracker

A full-stack dashboard that lets a university or coding club track their students' LeetCode progress by batch, with leaderboards, weekly trends and topic-level recommendations.

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://leetcode-tracking-system-phi.vercel.app/)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)

**Live:** https://leetcode-tracking-system-phi.vercel.app/ (sign-in required)

![Desktop screenshot](client/public/screenshot-desktop.png)

## Overview

Keeping track of how a whole cohort is doing on LeetCode usually means a spreadsheet someone updates by hand. This app stores the student list (imported from CSV) in PostgreSQL, pulls each student's stats from LeetCode's public GraphQL endpoint on a daily schedule or on demand, and turns them into per-student, per-batch and university-wide dashboards. It also scores each student across LeetCode topic tags and suggests problems to practise next.

## Features

- **LeetCode sync**: fetches solved counts by difficulty, submission calendar, recent accepted submissions, badges and profile info from `leetcode.com/graphql`. Runs once at startup and then every 24 hours, and admins can trigger it for one student or everyone.
- **Dashboards**: a student directory, individual student pages, batch dashboards (e.g. 2027 / 2028), a university-wide view, and an analytics page.
- **Leaderboards and live tracker**: overall, per-batch and university rankings. The tracker and analytics pages refresh every 30 seconds.
- **Student dashboard widgets**: activity heatmap, difficulty breakdown and trend, language breakdown, recent submissions, weekly goal and weekly progress, ranking overview and LeetCode badges.
- **Topic scores and recommendations**: per-category scores built from solved problems (weighted by difficulty, with a 90-day half-life decay), plus "fundamental / refresh / new" problem suggestions for each student.
- **Goal profiles**: built-in target profiles (e.g. "Amazon", "Google") or custom ones, compared against the student's topic scores.
- **Compare**: put up to 4 students side by side.
- **Admin tools**: CSV import (students and weekly progress), CSV export, bulk delete, student editing, GitHub handles for profile photos, and sync controls.
- **Auth**: the whole app sits behind Supabase Auth (email + password, magic link, Google). Write and sync API routes check the Supabase access token.
- **What students are practising**: an Analytics section showing the problems each student got accepted in the last 7, 14 or 30 days, their difficulty mix and focus topics, the topics the batch is working on, problems several students solved, and who solved nothing. Each student page has a "Practising now" card.
- **Android app**: `android/` is a Trusted Web Activity that runs the site in Chrome, full screen. Google sign-in works there (Google blocks it inside WebViews) and the session is shared with Chrome. The *Android app* workflow builds a signed APK and App Bundle and attaches them to the [android-latest release](../../releases/tag/android-latest).
- **PWA and Android wrapper**: installable as a PWA, plus a small Expo / React Native WebView app in `mobile/` that loads the deployed site.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite, Wouter, TanStack Query, Tailwind CSS, shadcn/ui (Radix UI), Recharts, vite-plugin-pwa
- **Backend:** Node.js, Express, TypeScript (run with `tsx` in dev, bundled with esbuild for production)
- **Database:** PostgreSQL (Neon serverless driver) with Drizzle ORM and drizzle-zod
- **Auth:** Supabase Auth
- **Deploy configs:** Vercel (frontend), Render (API), plus `railway.json` and `.replit`
- **Mobile:** Expo / React Native WebView (`mobile/`)

## How it works

```mermaid
flowchart LR
    LC[LeetCode GraphQL API] -->|daily + manual sync| API[Express API<br/>server/]
    CSV[CSV imports] --> API
    API <--> DB[(PostgreSQL<br/>Drizzle ORM)]
    UI[React SPA<br/>client/] -->|REST /api/*| API
    UI -->|sign in| SB[Supabase Auth]
    API -->|verify token| SB
```

- `server/services/leetcode.ts` queries LeetCode for each student and writes daily progress, weekly trends, badges and solved problems to the database.
- `server/services/scoring-engine.ts` and `recommendations.ts` turn solved problems (mapped to topic tags through a local problems catalog) into category scores and suggestions.
- The schema lives in `shared/schema.ts` and is shared by the client and the server.
- In development a single Express process serves both the API and the Vite dev client on port 5000. In production the frontend can be deployed separately (Vercel) and pointed at the API with `VITE_API_URL`. CORS is then controlled by `FRONTEND_URL`.

## Getting started

### Prerequisites

- Node.js 22 or newer (see `engines` in `package.json` and `.node-version`)
- A PostgreSQL database (the project is set up for [Neon](https://neon.tech))
- A [Supabase](https://supabase.com) project for authentication (see [SUPABASE_AUTH_SETUP.md](SUPABASE_AUTH_SETUP.md))

### Install and run

```bash
git clone https://github.com/ISHANT57/LEETCODE-TRACKER.git
cd LEETCODE-TRACKER
npm install
cp .env.example .env    # then fill in the values
npm run db:push         # create the tables with Drizzle
npm run dev             # API + client on http://localhost:5000
```

### Environment variables

See `.env.example` for the template. Never commit `.env`.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | server, drizzle-kit | PostgreSQL connection string (required) |
| `PORT` | server | Port to listen on (default `5000`) |
| `NODE_ENV` | server | `development` or `production` |
| `VITE_SUPABASE_URL` | client (build time) | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | client (build time) | Supabase anon/public key |
| `SUPABASE_URL` | server | Supabase project URL, used to verify access tokens |
| `SUPABASE_ANON_KEY` | server | Supabase anon key, used to verify access tokens |
| `VITE_API_URL` | client (build time) | API origin when the frontend is deployed separately |
| `FRONTEND_URL` | server | Comma-separated allowed CORS origins (supports `*` wildcards) |
| `KEEP_ALIVE_URL`, `KEEP_ALIVE_INTERVAL_MS` | server | Optional self-ping to keep a free Render instance awake (Render's `RENDER_EXTERNAL_URL` is used if set) |
| `MONGODB_URL` | `server/mongodb.ts` | Optional. Only for the legacy MongoDB migration code. The app runs on PostgreSQL |

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Express server with the Vite dev client |
| `npm run build` | Build the client, copy the build output, and bundle the server into `dist/` |
| `npm run build:client` | Build only the frontend (used by Vercel) |
| `npm run build:server` | Bundle only the server (used by Render) |
| `npm run start` | Run the production build (`dist/index.js`) |
| `npm run db:push` | Push `shared/schema.ts` to the database |
| `npm run assets:icons` | Regenerate PWA icons |
| `npm run assets:screenshots` | Capture PWA screenshots with Playwright |

### Mobile app (optional)

```bash
cd mobile
npm install
npm run android   # or: npm start
```

The app is a WebView around the deployed site. Change `SITE_URL` in `mobile/App.tsx` to point it somewhere else.


## Android app

`android/` builds the Android app as a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity): the tracker opens in Chrome without an address bar, so Google sign-in, magic links and the PWA offline page all work as on the web.

- **Install:** open the [android-latest release](../../releases/tag/android-latest) on the phone, download `lc-tracker.apk` and allow installing from your browser when asked. `lc-tracker.aab` is the file for the Google Play Console.
- **Signing:** builds use the permanent key from the repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Its SHA-256 fingerprint is published in `client/public/.well-known/assetlinks.json`; if the two don't match, Chrome shows its address bar inside the app. If you publish on Google Play with Play App Signing, add Play's app-signing fingerprint to that file too.
- **Another domain:** build with `gradle -p android assembleRelease -PsiteUrl=https://your-host` and serve the same `assetlinks.json` there.

The older Expo wrapper in `mobile/` loads the site in a WebView, where Google sign-in is blocked; `android/` replaces it.

## Project structure

```
.
├── client/            React SPA (pages, dashboard components, shadcn/ui)
│   └── public/        PWA icons, screenshots, offline page
├── server/            Express API
│   ├── routes.ts      REST endpoints under /api
│   ├── services/      LeetCode sync, scheduler, CSV import, scoring, recommendations
│   └── middleware/    Supabase auth check
├── shared/            Drizzle schema and topic categories shared by client and server
├── migrations/        Drizzle SQL migrations
├── scripts/           Icon/screenshot generation and one-off data migration scripts
├── mobile/            Expo / React Native WebView wrapper
├── vercel.json        Frontend deploy config
└── render.yaml        API deploy config (Render Blueprint)
```

## License

The `package.json` declares MIT. There is no top-level `LICENSE` file yet.
