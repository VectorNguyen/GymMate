<div align="center">

# 🏋️ GymMate

### Your first gym plan in one minute. Your friends' best lifts in one place.

**A mobile-first web app for gym beginners in Vietnam: answer four questions to get a weekly plan, learn every exercise with images and form tips, log your sets, and see who lifts the most on a leaderboard shared with your friends.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-vectornguyen.github.io%2FGymMate-000000?style=for-the-badge&logo=github&logoColor=white)](https://vectornguyen.github.io/GymMate/)
[![React](https://img.shields.io/badge/React-19-149ECA?style=for-the-badge&logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_+_Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=black)](https://firebase.google.com)

[**Try it**](https://vectornguyen.github.io/GymMate/) · [Features](#-what-it-does) · [How it was built](#-how-it-was-built) · [How it works](#-how-it-works) · [Testing](#-testing) · [Run it locally](#-getting-started)

[Spec](docs/spec.md) · [Plan](docs/plan.md) · [Verification](docs/verification.md)

</div>

---

## 💡 The problem

I train regularly, and my friends who are just starting keep asking me the same things:

- *How many days a week should I go?*
- *Which muscles do I train on which day?*
- *Which exercises, how many sets, and am I doing them right?*

Answering everyone one by one in chat does not scale, and a plan written for me rarely fits someone who only has dumbbells at home or can go twice a week.

There is a second group too: my friends who have trained for years. We used to train together and push each other, but now everyone is too busy to meet at the gym. We still want to know **who lifts more**.

**GymMate covers both.** Beginners get a plan that fits their schedule and equipment, with every exercise explained. Experienced friends log their best lifts and compete on a shared leaderboard, even when they train at different gyms and at different times.

---

## 🎮 Try it in one minute

Open [**vectornguyen.github.io/GymMate**](https://vectornguyen.github.io/GymMate/) on your phone. No sign-up needed to get a plan.

1. Answer four questions: **sessions per week** (2–6), **focus** (balanced, upper body or lower body), **goal** (build muscle or tone up) and **equipment** (full gym, dumbbells, or body weight at home).
2. Tap a day to see its muscle groups and exercises, then tap an exercise for demo images, steps and common mistakes.
3. Prefer your own schedule? Switch to **Tự tạo lịch** and build the week day by day.
4. Sign in with Google to log your sets and join the leaderboard.

---

## ✨ What it does

### 1. A weekly plan from four questions
- Proven splits chosen by how often you can train:

  | Sessions / week | Split |
  |---|---|
  | 2 | Full body ×2 |
  | 3 | Full body ×3 |
  | 4 | Upper / Lower ×2 |
  | 5 | Upper / Lower / Push / Pull / Legs |
  | 6 | Push / Pull / Legs ×2 |
  | 5–6 at home | Body-weight versions for home training |

- Exercises are picked by muscle sub-region and filtered by your equipment (body weight → dumbbells → full gym).
- Sets, reps and rest follow the goal: **build muscle** = 3–4 sets × 8–12 reps on compound lifts with 90 s rest; **tone up** = 3 × 12–15 reps with 60 s rest, plus cardio.
- The flow mirrors how people think in the gym: **day → muscle group → exercise → how to do it**.

### 2. Make the plan your own
- Build a week **from a blank page** (day 1, day 2… then tap each day to pick exercises) or start from the suggested plan.
- Turn training days on or off, rename a day, choose muscle groups, get suggested exercises for them, or search the library.
- Add, remove and reorder freely, up to 12 exercises a day.
- **Swap** any exercise when a machine is taken: you get alternatives for the same muscle that fit your equipment.

### 3. Share the plan with one link
- The whole plan, custom edits included, is encoded in the URL. Send it to a friend and they open exactly the same week, no account needed.

### 4. Learn every exercise properly
- **77 exercises** organised by muscle group and sub-region (upper / mid / lower chest; lats, mid and lower back; front, side and rear delts…).
- Each has two-frame demo images, step-by-step instructions, form cues, common mistakes and video links.
- Names are shown **in English first, with the Vietnamese name underneath**, so beginners learn the names used in every gym.
- Search works in English or Vietnamese, with or without diacritics, and with gym slang.

### 5. Log your sets
- Log weight × reps per set with a built-in rest timer.
- See last session's numbers and a suggestion for the next step up.
- Edit or delete any set later in the **Journal**.

### 6. Compete with friends who train somewhere else
- A **leaderboard** for six lifts: Chest Press Machine, Machine Shoulder Press, Leg Press, Romanian Deadlift, Lat Pulldown and Barbell Curl.
- **Top 5 on a podium**, ranked by heaviest weight; on a tie, whoever lifted it first stays ahead. Your own rank shows even if you are not in the top 5.
- **All-time** and **This month** tabs, so a new month gives everyone a fresh race.
- Your personal best goes to the board automatically from your log. You choose a nickname, and you can hide yourself from the board at any time.

### 7. Your data, your call
- Google sign-in, a unique nickname, full history, and **complete account deletion** (sets, board entries and nickname are removed).

---

## 🛠️ How it was built

The project follows a **spec-driven workflow**: decide first, design second, code third, and prove every requirement with a test.

| Step | What happened | Output |
|---|---|---|
| **1. Brainstorm** | Collected the questions beginners actually ask, reviewed two training plans I had written before, and agreed the two audiences: beginners who need a plan, and experienced friends who want to compete. | Ideas and scope |
| **2. Spec** | Wrote the goals, scope, user roles, business rules, data conflicts and offline cases, edge cases, a log of every decision, and **27 acceptance criteria** (AC-01 … AC-27). | [`docs/spec.md`](docs/spec.md) |
| **3. Choose the backend** | Picked Firebase (Auth + Firestore) on the free plan, with no custom server: leaderboard rows are computed on the phone and protected by security rules. | Decision log in the spec |
| **4. Design** | Prototyped every screen and state (empty, loading, error, offline) in Google Stitch from a written prompt, then reviewed them before coding. The colour of each muscle group comes from bumper weight plates. | [`docs/stitch-prompt.md`](docs/stitch-prompt.md) |
| **5. Plan** | Split the work into small pull requests, each reviewable on its own. | [`docs/plan.md`](docs/plan.md) |
| **6. Build** | Built in order: plan generator and exercise library, the Stitch UI, custom plans, Firebase (sign-in, logging, leaderboard), then custom plans from a blank page. | Pull requests #1–#7 |
| **7. Verify** | Mapped every acceptance criterion to the automated test that proves it, added security-rule tests on the Firebase emulator, and wrote a manual checklist for real phones. | [`docs/verification.md`](docs/verification.md) |
| **8. Ship** | Every push to `main` runs the checks and deploys to GitHub Pages automatically. | Live site |

> I later turned this way of working into a reusable template for building apps with AI: [spec-first-template](https://github.com/VectorNguyen/spec-first-template).

---

## 🧠 How it works

| Piece | What it does |
|---|---|
| `src/lib/plan.ts` | Picks the split from sessions and equipment, fills each day with exercises by muscle sub-region, applies sets/reps/rest by goal, and finds swap alternatives |
| `src/lib/custom.ts` | Custom weeks: suggestions per muscle group, day names, reordering, and packing the whole week into a short URL |
| `src/lib/pr.ts` | Personal bests, ranking (heaviest first, earliest wins ties), monthly periods in Vietnam time, and input checks (0–500 kg in 0.5 kg steps, 1–100 reps, no future dates) |
| `src/data/exercises.ts` | The 77 exercises with Vietnamese and English names, steps, tips and mistakes |
| `src/data/api.ts` | All Firebase access: sign-in, nicknames, saving sets, the leaderboard and account deletion. Writes need a connection (a 12 s timeout shows a clear offline message) and use IDs made on the phone, so a retry never saves the same set twice |
| `firestore.rules` | Server-side checks: people only touch their own data, nicknames stay unique, board rows must match the allowed lifts and valid weights |

```mermaid
flowchart LR
  P["Phone (browser / PWA)"] -->|"plan, library, swaps<br/>(runs on the phone)"| P
  P -->|"share link"| F["Friend's phone"]
  P <-->|"Google sign-in"| AUTH["Firebase Auth"]
  P <-->|"sets, nickname, saved plan,<br/>personal bests"| DB[("Cloud Firestore<br/>+ security rules")]
  F <-->|"leaderboard"| DB
```

### Data model (Firestore)

| Collection | Purpose | Access |
|---|---|---|
| `users/{uid}` | Nickname, leaderboard visibility, saved plan | Owner only |
| `users/{uid}/sets/{setId}` | Logged sets | Owner only |
| `nicknames/{lowercase}` | Unique nicknames, case-insensitive | Public read, claim your own only |
| `board/{period}_{exercise}_{uid}` | Personal best per lift, all-time and per month | Public read, write your own row only |

---

## 🧰 Tech stack

| Area | Tools |
|---|---|
| App | React 19, TypeScript (strict), Vite 8, React Router 7 (hash routing for GitHub Pages) |
| Backend | Firebase Authentication (Google) and Cloud Firestore, no custom server |
| Design | Google Stitch prototype, custom CSS tokens, Barlow Condensed + Be Vietnam Pro, Lucide icons |
| Content | Exercise images from [free-exercise-db](https://github.com/yuhonas/free-exercise-db), converted to small WebP files |
| Delivery | PWA (installable, auto-updates), GitHub Actions, GitHub Pages |
| Quality | Vitest, Firebase Emulator Suite with `@firebase/rules-unit-testing`, Oxlint, TypeScript checks |

---

## ✅ Testing

| Kind | What it covers |
|---|---|
| **Unit tests** (Vitest, 28) | Plan generator for every split and equipment level, custom weeks and share links, ranking and personal bests, input checks, formatting and search, exercise data integrity |
| **Emulator tests** (14) | On the Firebase emulator: only owners read or change their data, impossible numbers are rejected, nobody can take someone else's nickname, guests can view the board; logging a set updates the board without duplicates, top 5 and my rank, hiding from and returning to the board, renaming, and deleting an account removes everything |
| **CI** (GitHub Actions) | Every pull request runs type checks, unit tests, emulator tests (Java 21) and a production build; pushes to `main` also deploy |
| **Manual** | A checklist for real phones in [`docs/verification.md`](docs/verification.md) |

---

## 🚀 Getting started

**Prerequisites:** Node.js 24+. Java 21+ only for emulator tests.

```bash
git clone https://github.com/VectorNguyen/GymMate.git
cd GymMate
npm install
npm run dev            # http://localhost:5173
```

```bash
npm test               # unit tests
npm run test:emulator  # security rules + data flows on the Firebase emulator
npm run lint && npm run build
```

The Firebase web config is read from `VITE_FB_*` variables (see `.env.production`). These are public identifiers, not secrets. Without them the app still runs: plans, the library and sharing work, and account features show a "not connected" notice.

<details>
<summary><b>Deploy your own copy</b></summary>

1. Create a Firebase project, enable **Google** sign-in, and create a **Firestore** database.
2. Put your web config in `.env.production` (`VITE_FB_API_KEY`, `VITE_FB_AUTH_DOMAIN`, `VITE_FB_PROJECT_ID`, `VITE_FB_APP_ID`) and your project ID in `.firebaserc`.
3. Deploy the security rules and indexes:
   ```bash
   npx firebase login
   npm run deploy:rules
   ```
4. In Firebase Authentication, add your site's domain (e.g. `<you>.github.io`) to **Authorized domains**.
5. Enable GitHub Pages (source: GitHub Actions). Every push to `main` then builds and publishes the site.

</details>

---

## 🧭 Known limits & next steps

- **Logging needs a connection.** Saving a set waits for the network and says so clearly when you are offline, so the leaderboard never shows numbers that were not saved.
- **The leaderboard trusts the logger.** There is no video proof; it is meant for friends who know each other.
- **Next:** a body map to pick muscles visually, short knowledge articles for beginners, and offline logging.

---

## 👤 Author

**Thắng Nguyễn (Vector)** · [@VectorNguyen](https://github.com/VectorNguyen). Designed, specified and built solo, for friends who train.

<div align="center">
<sub>Exercise images: <a href="https://github.com/yuhonas/free-exercise-db">free-exercise-db</a> (Unlicense). Content is for healthy beginners and is not medical advice.</sub>
</div>
