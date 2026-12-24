<div align="center">

# LeetCode Student Progress Tracker

**One dashboard for a whole cohort's LeetCode practice: daily sync, batch leaderboards, topic scores and what to practise next.**

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://leetcode-tracking-system-phi.vercel.app/)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Node](https://img.shields.io/badge/node-%3E%3D22-339933?logo=node.js&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Drizzle-4169E1?logo=postgresql&logoColor=white)
![Android](https://img.shields.io/badge/Android-TWA-3DDC84?logo=android&logoColor=white)

[Live app](https://leetcode-tracking-system-phi.vercel.app/) ·
[Screenshots](#screenshots) ·
[Features](#features) ·
[Architecture](#architecture) ·
[Getting started](#getting-started) ·
[Deployment](#deployment) ·
[Android app](#android-app)

<img src="docs/screenshots/directory.png" alt="Student directory with cohort totals, a progress chart and a ranked student table" width="100%" />

</div>

> **About the screenshots.** Every screenshot in this README uses a synthetic cohort of 60 fictional students. No real student data is shown. The live app is behind sign-in.

## Overview

Keeping track of how a whole cohort is doing on LeetCode usually means a spreadsheet that someone updates by hand. This app stores the student list (imported from CSV) in PostgreSQL, pulls each student's stats from LeetCode's public GraphQL endpoint on a daily schedule or on demand, and turns them into per-student, per-batch and university-wide dashboards. It also scores every student across LeetCode topic tags and suggests problems to practise next.

It was built for a university coding community that tracks two graduating batches (2027 and 2028), and it is used by students and mentors there.

## Screenshots

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/landing.png"><img src="docs/screenshots/landing.png" alt="Landing page with sign-in" /></a>
      <br/><b>Landing and sign-in</b><br/>
      <sub>Google, email and password, or a magic link, through Supabase Auth.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/student-overview.png"><img src="docs/screenshots/student-overview.png" alt="Student profile with stats, weekly goal, goal profile and practising now" /></a>
      <br/><b>Student profile</b><br/>
      <sub>Totals, rank, streaks, weekly goal, goal profile progress and what the student has been practising.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/student-insights.png"><img src="docs/screenshots/student-insights.png" alt="Category confidence, recommended problems and difficulty trend" /></a>
      <br/><b>Topic scores and recommendations</b><br/>
      <sub>Per-topic confidence, recommended problems and the difficulty mix over time.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/batch-dashboard.png"><img src="docs/screenshots/batch-dashboard.png" alt="Batch dashboard with progress, consistency, engagement and at-risk students" /></a>
      <br/><b>Batch dashboard</b><br/>
      <sub>Overall progress, consistency, engagement and at-risk students for one batch.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="docs/screenshots/university-dashboard.png"><img src="docs/screenshots/university-dashboard.png" alt="University dashboard comparing both batches" /></a>
      <br/><b>University dashboard</b><br/>
      <sub>Both batches side by side with a combined health score.</sub>
    </td>
    <td width="50%" valign="top">
      <a href="docs/screenshots/leaderboard.png"><img src="docs/screenshots/leaderboard.png" alt="Weekly leaderboard" /></a>
      <br/><b>Leaderboard</b><br/>
      <sub>Weekly rankings across batches, refreshed on every sync.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <a href="docs/screenshots/analytics.png"><img src="docs/screenshots/analytics.png" alt="Analytics dashboard: improvement since a baseline and what students are practising" width="100%" /></a>
      <br/><b>Analytics: what students are practising</b><br/>
      <sub>Improvement against weekly checkpoints, plus the problems each student got accepted in the last 7, 14 or 30 days, the topics the batch is working on and who has been quiet.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" align="center" valign="top">
      <a href="docs/screenshots/mobile.png"><img src="docs/screenshots/mobile.png" alt="Mobile layout of the directory and a student profile" width="60%" /></a>
      <br/><b>Mobile</b><br/>
      <sub>Responsive layout, installable as a PWA, with an Android app in <a href="#android-app"><code>android/</code></a>.</sub>
    </td>
  </tr>
</table>

## Features

**LeetCode sync**
- Fetches solved counts by difficulty, the submission calendar, recent accepted submissions, badges and profile info from `leetcode.com/graphql`.
- Runs once at startup and then every 24 hours. Admins can also trigger it for one student or for everyone.

**Dashboards and leaderboards**
- Student directory, individual student pages, batch dashboards (2027 and 2028), a university-wide view and an analytics page.
- Overall, per-batch and university rankings. The real-time tracker and analytics pages refresh every 30 seconds.
- Student page widgets: activity heatmap, difficulty breakdown and trend, language breakdown, recent submissions, weekly goal and progress, ranking overview and LeetCode badges.
- Compare up to four students side by side.

**Topic scores and recommendations**
- Per-category scores built from the problems a student has solved, mapped to LeetCode topic tags.
- "Fundamental", "refresh" and "new" problem suggestions for each student.
- Goal profiles: built-in targets (for example "Amazon" and "Google") or a custom one, compared against the student's topic scores.

**What students are practising**
- Accepted problems per student in the last 7, 14 or 30 days, their difficulty mix and focus topics.
- The topics the batch is working on, problems several students solved, and who solved nothing.
- A "Practising now" card on every student page.

**Admin tools**
- CSV import (students and weekly progress) and CSV export, bulk delete, student editing, GitHub handles for profile photos and sync controls.

**Auth**
- The dashboard sits behind Supabase Auth: email and password, magic link, or Google. Write and sync API routes verify the Supabase access token.

**Apps**
- Installable PWA, an Android app built as a Trusted Web Activity (`android/`) and an older Expo WebView wrapper (`mobile/`).

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, TypeScript, Vite, Wouter, TanStack Query, Tailwind CSS, shadcn/ui (Radix UI), Recharts, vite-plugin-pwa |
| Backend | Node.js 22, Express, TypeScript (run with `tsx` in development, bundled with esbuild for production) |
| Database | PostgreSQL (Neon serverless driver) with Drizzle ORM and drizzle-zod |
| Auth | Supabase Auth |
| Hosting | Vercel (frontend), Render (API), Neon (database). `railway.json` and `.replit` are included too |
| Mobile | Android Trusted Web Activity (`android/`), Expo / React Native WebView (`mobile/`) |

## Architecture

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
- `server/services/analytics.ts` and `practice.ts` build the analytics and "what students are practising" views from the daily snapshots and solved problems.
- The schema lives in `shared/schema.ts` and is shared by the client and the server.
- In development a single Express process serves both the API and the Vite dev client on port 5000. In production the frontend can be deployed separately (Vercel) and pointed at the API with `VITE_API_URL`. CORS is then controlled by `FRONTEND_URL`.

### Data model

| Table | Holds |
| --- | --- |
| `students` | Name, LeetCode username and profile link, batch, weekly goal, optional GitHub handle, selected goal profile |
| `daily_progress` | One snapshot per student per day: totals by difficulty, ranking, acceptance rate, language stats |
| `weekly_trends`, `weekly_progress_data` | Weekly increments and imported weekly progress |
| `badges` | Badges awarded by LeetCode, mirrored locally |
| `problems`, `problem_tags` | Local problems catalog with difficulty and topic tags |
| `student_solves` | Accepted problems per student with the solve time |
| `student_category_scores` | Per-topic estimated score, confidence and evidence |
| `goal_profiles`, `goal_profile_targets` | Built-in and custom targets per topic |
| `leetcode_realtime_data`, `app_settings` | Live tracker data and sync settings |

### How scoring works

Each accepted problem counts as evidence for the topics it is tagged with. The evidence is weighted by the problem's difficulty and decays with a **90-day half-life**, so recent practice counts more than old practice. Each topic ends up with an estimated score, a confidence level and a confidence-adjusted score. Goal profiles compare those scores with weighted per-topic targets to give an overall progress figure.

## API overview

All routes are under `/api`. The routes that change data or start a sync require a Supabase access token.

| Area | Routes |
| --- | --- |
| Dashboards | `GET /dashboard/student/:username`, `/dashboard/admin`, `/dashboard/batch/:batch`, `/dashboard/university` |
| Students | `GET /students`, `/students/all`, `/students/batch/:batch`; `PATCH /students/:id`; `DELETE /students/:username`; `POST /students/bulk-delete` |
| Rankings | `GET /leaderboard`, `/leaderboard/batch/:batch`, `/leaderboard/university`, `/rankings/all` |
| Practice and analytics | `GET /practice?days=7\|14\|30`, `/students/:username/practice`, `/analytics`, `/badges/all` |
| Goals | `GET /goal-profiles`, `/categories`; `PATCH /students/:id/goal`; custom profile routes under `/students/:id/goal-profile` |
| Sync and import | `POST /sync/student/:id`, `/sync/all`, `/sync/profile-photos`, `/admin/catalog/sync`; `GET /export/csv` |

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
| `npm run assets:screenshots` | Capture the PWA manifest screenshots with Playwright. Needs a running app, so point it at sample data rather than real students |

## Deployment

| Part | Where | Notes |
| --- | --- | --- |
| Frontend | Vercel | `vercel.json` runs `npm run build:client`, serves `dist/public` and rewrites every route to `index.html`. Set `VITE_API_URL`, `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` |
| API | Render (Blueprint in `render.yaml`) | Builds with `npm run build:server`, starts with `npm run start`, health check at `/health`. Set `DATABASE_URL` and `FRONTEND_URL` |
| Database | Neon | Run `npm run db:push` against it |
| Auth | Supabase | Redirect URLs are described in [SUPABASE_AUTH_SETUP.md](SUPABASE_AUTH_SETUP.md) |

On Render's free tier the API sleeps when idle, so the first request after a pause can be slow. The optional keep-alive variables above address that.

## Android app

`android/` builds the Android app as a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity): the tracker opens in Chrome without an address bar, so Google sign-in, magic links and the PWA offline page all work as on the web.

- **Install:** open the [android-latest release](../../releases/tag/android-latest) on the phone, download `lc-tracker.apk` and allow installing from your browser when asked. `lc-tracker.aab` is the file for the Google Play Console.
- **Build:** the *Android app* GitHub Actions workflow builds a signed APK and App Bundle and attaches them to that release.
- **Signing:** builds use the permanent key from the repository secrets `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Its SHA-256 fingerprint is published in `client/public/.well-known/assetlinks.json`; if the two don't match, Chrome shows its address bar inside the app. If you publish on Google Play with Play App Signing, add Play's app-signing fingerprint to that file too.
- **Another domain:** build with `gradle -p android assembleRelease -PsiteUrl=https://your-host` and serve the same `assetlinks.json` there.

The older Expo wrapper in `mobile/` loads the site in a WebView, where Google blocks sign-in, so `android/` replaces it. To try it anyway: `cd mobile && npm install && npm run android`, and change `SITE_URL` in `mobile/App.tsx` to point it somewhere else.

## Project structure

```
.
├── client/            React SPA (pages, dashboard components, shadcn/ui)
│   └── public/        PWA icons, manifest screenshots, offline page
├── server/            Express API
│   ├── routes.ts      REST endpoints under /api
│   ├── services/      LeetCode sync, scheduler, CSV import, scoring, recommendations, analytics, practice
│   └── middleware/    Supabase auth check
├── shared/            Drizzle schema, topic categories and practice summaries shared by client and server
├── migrations/        Drizzle SQL migrations
├── android/           Trusted Web Activity app (Gradle)
├── mobile/            Expo / React Native WebView wrapper (older)
├── scripts/           Icon/screenshot generation and one-off data migration scripts
├── docs/screenshots/  Images used in this README (synthetic data)
├── vercel.json        Frontend deploy config
└── render.yaml        API deploy config (Render Blueprint)
```

## Data and privacy

- The app reads only what a student's **public** LeetCode profile exposes (solved counts, submission calendar, accepted submissions, badges).
- The student list is imported by an admin from CSV. GitHub handles are optional and only used for profile photos.
- Please get your students' agreement before tracking them, and delete a student's record when they ask.

## Known gaps

- There is no automated test suite yet.
- `package.json` declares the MIT license, but there is no top-level `LICENSE` file yet.
- `server/mongodb.ts` is legacy migration code. The app runs on PostgreSQL.
