# GymMate

**A mobile-first workout companion for gym beginners in Vietnam.**
Answer four questions and get a weekly training plan. Then drill down from day → muscle group → exercise → correct technique, log every set, and see how your lifts compare on a public leaderboard.

🔗 **Live:** [vectornguyen.github.io/GymMate](https://vectornguyen.github.io/GymMate/)

![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth%20%2B%20Firestore-FFCA28?logo=firebase&logoColor=black)
![PWA](https://img.shields.io/badge/PWA-installable-5A0FC8?logo=pwa&logoColor=white)

---

## Why

New lifters keep asking the same questions: *how many days a week, how should I split muscle groups, which exercises, how do I do them right?* Answering everyone one by one doesn't scale. GymMate packages that advice into a shareable link. A friend opens it, gets a plan that fits their schedule and equipment, and can start training the same day.

## Try it in one minute

1. Open the [live app](https://vectornguyen.github.io/GymMate/) on your phone.
2. Answer four questions: **sessions per week** (2–6), **focus** (balanced, upper body, lower body…), **goal** (build muscle or tone up) and **equipment** (full gym, dumbbells, or body weight at home).
3. Tap a day to see its muscle groups and exercises, then tap an exercise for demo images, steps and common mistakes.
4. Prefer your own schedule? Switch to **Tự tạo lịch** and build the week day by day.
5. Sign in with Google to log your sets and appear on the leaderboard (optional; everything else works without an account).

## Features

| | |
|---|---|
| **Plan generator** | Four inputs (sessions per week, focus area, goal, available equipment) produce a 7-day plan using proven splits: full body, upper/lower, push/pull/legs. Sets, reps and rest times adapt to the goal (hypertrophy vs. toning). |
| **Custom plans** | Build your own week **from a blank page** (day 1, day 2… then tap each day to pick exercises) or start from the suggested plan. Toggle training days, rename days, pick muscle groups per day, get suggested exercises for those groups, search the library, and add, remove or reorder freely (up to 12 exercises a day). |
| **One-link sharing** | The full plan, custom edits included, is encoded in a URL you can send to friends. |
| **Smart swaps** | Machine taken? Swap any exercise for an alternative that targets the same muscle region and fits your equipment. |
| **Exercise library** | 77 exercises organised by muscle group and sub-region (upper/mid/lower chest, lats/mid/lower back, front/side/rear delts…). Each has two-frame demo images, step-by-step instructions, form cues, common mistakes and video links. Search works in English, Vietnamese, with or without diacritics, and gym slang. |
| **Workout logging** | Log weight × reps per set with a built-in rest timer. Shows last session's numbers and suggests the next progression. |
| **Public leaderboard** | Top 5 per lift on a podium layout, ranked by heaviest weight (ties go to whoever lifted it first), with *All-time* and *This month* tabs plus your own rank. Six lifts: Chest Press Machine, Machine Shoulder Press, Leg Press, Romanian Deadlift, Lat Pulldown and Barbell Curl. Users can opt out at any time. |
| **Journal & account** | Full history with per-set edit and delete, Google sign-in, unique nicknames and complete account deletion. |

Exercise names are always shown in **English first, with the Vietnamese name underneath**.

### Plan templates

| Sessions / week | Split |
|---|---|
| 2 | Full body ×2 |
| 3 | Full body ×3 |
| 4 | Upper / Lower ×2 |
| 5 | Upper / Lower / Push / Pull / Legs |
| 6 | Push / Pull / Legs ×2 |
| 5–6 at home | Body-weight versions for home training |

Exercises are picked by muscle sub-region and filtered by equipment (body weight → dumbbells → full gym). Doses follow the goal: **build muscle** = 3–4 sets × 8–12 reps for compound lifts, 90 s rest; **tone up** = 3 × 12–15 reps, 60 s rest, plus cardio.

### Screens

| Route | Screen |
|---|---|
| `/` | Weekly plan: suggested or custom, with the four questions |
| `/ngay/:i` | One training day: muscle groups and exercises, swap any exercise |
| `/bai/:id` | Exercise detail: images, steps, form cues, mistakes, videos |
| `/bai-tap` | Exercise library with search |
| `/tap/:i` | Workout logging with rest timer |
| `/chinh-lich`, `/chinh-lich/:i` | Custom week and custom day editors |
| `/xep-hang` | Leaderboard |
| `/nhat-ky` | Journal, settings and account deletion |
| `/biet-danh` | Choose a nickname |

## Tech stack

- **Frontend:** React 19, TypeScript (strict), Vite, React Router (hash routing for GitHub Pages)
- **Backend:** Firebase Authentication (Google) and Cloud Firestore. There is no custom server: leaderboard entries are computed client-side and protected by Firestore security rules.
- **Design:** custom CSS design tokens taken from a Google Stitch prototype. Barlow Condensed for headings, Be Vietnam Pro for body text, and colours based on bumper weight plates, one per muscle group.
- **Quality:** Vitest for unit tests, `@firebase/rules-unit-testing` with the Firebase Emulator Suite for security-rule and integration tests, and Oxlint.
- **Delivery:** GitHub Actions CI with GitHub Pages deployment; installable as a PWA.

## Architecture

```
src/
├── data/        # exercise library, muscle taxonomy, Firebase init, API layer, session
├── lib/         # pure logic: plan generator, custom plans, PR/ranking, formatting
├── screens/     # one component per route
└── ui/          # shared UI primitives (sheets, dialogs, toggles, exercise rows…)
```

Domain logic in `src/lib` is framework-free and fully unit-tested. Firebase access is isolated in `src/data/api.ts`: logging needs a connection (a 12 s timeout shows a clear offline message), and sets use client-generated IDs so a retry never saves the same set twice.

### Data model (Firestore)

| Collection | Purpose | Access |
|---|---|---|
| `users/{uid}` | Nickname, leaderboard visibility, saved plan | Owner only |
| `users/{uid}/sets/{setId}` | Logged sets; IDs are client-generated UUIDs, so retries never duplicate | Owner only |
| `nicknames/{lowercase}` | Guarantees unique nicknames, case-insensitive | Public read, claim own only |
| `board/{period}_{exercise}_{uid}` | Personal best per lift (all-time and per month) | Public read, write own row only |

All writes are validated server-side: weight range, rep range, date format, allowed lifts, and ownership.

## Getting started

**Prerequisites:** Node.js 24+. Java 21+ is only needed for emulator tests.

```bash
npm install
npm run dev            # start the dev server
npm test               # 28 unit tests: plan generator, custom plans, ranking, formatting, data integrity
npm run test:emulator  # 14 tests: security rules + real data flows on the Firebase emulator
npm run build          # type-check and production build
```

Firebase web config is read from `VITE_FB_*` variables (see `.env.production`). These are public identifiers, not secrets. Without them the app still runs, and account features show a "not connected" notice.

### Deploying Firestore rules

```bash
npx firebase login
npm run deploy:rules
```

The web app itself is deployed automatically: every push to `main` runs CI (type-check, unit tests, emulator tests on Java 21, build) and publishes to GitHub Pages. Pull requests run the same checks without deploying.

## Development process

The project follows a **spec-driven workflow**:

1. **Spec** (`docs/spec.md`): goals, scope, decisions log, business rules and 27 acceptance criteria (AC-01 … AC-27).
2. **Design**: screens and states prototyped in Google Stitch (`docs/stitch-prompt.md`), reviewed before implementation.
3. **Plan** (`docs/plan.md`): work broken into reviewable pull requests.
4. **Verification** (`docs/verification.md`): every acceptance criterion mapped to the automated test that proves it, plus a manual checklist for real phones.

## Credits

- Exercise images: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense).
- Exercise content was compiled from widely accepted strength-training guidance and reviewed by the author. It is for healthy beginners and is not medical advice.

## Author

**Vector Nguyen** · [GitHub @VectorNguyen](https://github.com/VectorNguyen)
