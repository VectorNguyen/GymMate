# GymMate

**A mobile-first workout companion for gym beginners in Vietnam.**
Answer four questions and get a weekly training plan. Then drill down from day → muscle group → exercise → correct technique, log every set, and see how your lifts compare on a public leaderboard.

🔗 **Live:** [vectornguyen.github.io/GymMate](https://vectornguyen.github.io/GymMate/)

---

## Why

New lifters keep asking the same questions: *how many days a week, how should I split muscle groups, which exercises, how do I do them right?* Answering everyone one by one doesn't scale. GymMate packages that advice into a shareable link. A friend opens it, gets a plan that fits their schedule and equipment, and can start training the same day.

## Features

| | |
|---|---|
| **Plan generator** | Four inputs (sessions per week, focus area, goal, available equipment) produce a 7-day plan using proven splits: full body, upper/lower, push/pull/legs. Sets, reps and rest times adapt to the goal (hypertrophy vs. toning). |
| **Custom plans** | Start from the suggestion, then toggle training days, pick muscle groups per day, get exercise suggestions for those groups, and add, remove or reorder exercises freely. |
| **One-link sharing** | The full plan, custom edits included, is encoded in a URL you can send to friends. |
| **Smart swaps** | Machine taken? Swap any exercise for an alternative that targets the same muscle region and fits your equipment. |
| **Exercise library** | 77 exercises organised by muscle group and sub-region (upper/mid/lower chest, lats/mid/lower back, front/side/rear delts…). Each has two-frame demo images, step-by-step instructions, form cues, common mistakes and video links. Search works in English, Vietnamese, with or without diacritics, and gym slang. |
| **Workout logging** | Log weight × reps per set with a built-in rest timer. Shows last session's numbers and suggests the next progression. |
| **Public leaderboard** | Top 5 per lift on a podium layout, ranked by heaviest weight, with *All-time* and *This month* tabs plus your own rank. Users can opt out at any time. |
| **Journal & account** | Full history with per-set edit and delete, Google sign-in, unique nicknames and complete account deletion. |

Exercise names are always shown in **English first, with the Vietnamese name underneath**.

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

Domain logic in `src/lib` is framework-free and fully unit-tested. Firebase access is isolated in `src/data/api.ts`.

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
npm test               # unit tests: plan generator, custom plans, ranking, data integrity
npm run test:emulator  # security rules + end-to-end data flows on the Firebase emulator
npm run build          # type-check and production build
```

Firebase web config is read from `VITE_FB_*` variables (see `.env.production`). These are public identifiers, not secrets. Without them the app still runs, and account features show a "not connected" notice.

### Deploying Firestore rules

```bash
npx firebase login
npm run deploy:rules
```

The web app itself is deployed automatically: every push to `main` runs CI (type-check, unit tests, emulator tests, build) and publishes to GitHub Pages.

## Development process

The project follows a **spec-driven workflow**:

1. **Spec** (`docs/spec.md`): goals, scope, decisions log, business rules and 27 acceptance criteria (AC-01 … AC-27).
2. **Design**: screens and states prototyped in Google Stitch (`docs/stitch-prompt.md`), reviewed before implementation.
3. **Plan** (`docs/plan.md`): work broken into reviewable pull requests.
4. **Verification** (`docs/verification.md`): every acceptance criterion mapped to the automated test that proves it.

## Credits

- Exercise images: [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (Unlicense).
- Exercise content was compiled from widely accepted strength-training guidance and reviewed by the author. It is for healthy beginners and is not medical advice.

## Author

**Vector Nguyen** · [GitHub @VectorNguyen](https://github.com/VectorNguyen)
