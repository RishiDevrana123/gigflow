# GigFlow — Task Manager for Gig Workers

A polished, production-minded **React Native** task manager built for people who run their day on the move — delivery partners, freelancers, and independent gig workers. GigFlow pairs a Material 3 foundation with a custom editorial **“ink & ember”** design system — warm paper, ink-black typography, a vermilion stamp — alongside **Firebase Authentication**, **Cloud Firestore**, and a custom **Bloc** state layer written in TypeScript.

> **Assignment:** React Native Developer Intern — Whatbytes
> **Stack:** React Native · Expo SDK 58 · TypeScript · Expo Router · Firebase · Bloc

**Repository:** [github.com/RishiDevrana123/gigflow](https://github.com/RishiDevrana123/gigflow) · **Android APK:** [download preview build](#android-apk) · **Firebase project:** `gigflow-rishi` (free Spark plan)

<p>
  <img src="docs/screenshots/04-tasks.png" width="240" alt="GigFlow task list" />
  <img src="docs/screenshots/12-task-detail.png" width="240" alt="Task detail screen" />
  <img src="docs/screenshots/13-insights.png" width="240" alt="Insights dashboard" />
  <img src="docs/screenshots/17-tasks-dark.png" width="240" alt="Dark theme task list" />
</p>

---

## Highlights

- **Runs with zero setup.** Without Firebase keys the app boots in a local **demo mode** (AsyncStorage-backed) with a pre-seeded workspace, so the reviewer can explore every feature immediately.
- **Real Firebase implementation included.** Add six `EXPO_PUBLIC_FIREBASE_*` values and the same app switches to Firebase Auth + Firestore with live snapshots — no code changes required.
- **Clean Architecture + Bloc.** Domain, data, and presentation layers are separated by interfaces, with a hand-rolled typed Bloc/Cubit core and React bindings (`BlocProvider`, `BlocBuilder`, `BlocListener`, `useBloc`, `useBlocState`, `useOwnedBloc`).
- **Complete task management.** Create, view, edit, delete (with confirmation), complete/uncomplete, search, filter by status / priority / due date, with active filter chips and due-date sorting.
- **Designed for mobile, in light and dark.** A custom “ink & ember” editorial system — Fraunces display serif, Space Mono metadata, Plus Jakarta Sans UI, hairline rules, square stamps, inverted ticket cards and offset shadows — plus purpose-built cross-platform components (calendar date picker, bottom sheets, extended FAB, SVG charts), haptics, and accessibility labels.
- **Tested and verified.** **175 Jest tests across 20 suites**, strict TypeScript, ESLint, expo-doctor 20/20, and 20 real UI screenshots captured from a 390 × 844 mobile viewport.

---

## Android APK

<a id="android-apk"></a>

The ready-to-install Android build is produced by EAS Build (`preview` profile, internal distribution, signed APK) and is wired to the live Firebase project `gigflow-rishi`:

- **Download:** [gigflow-preview.apk](https://expo.dev/artifacts/eas/vwu9J5HBOqAav7tT0Ma_pV6AS4wjHtU6tmTE24wWSBk.apk) (direct EAS artifact, ~100 MB; built 19 Dec 2026)
- **EAS build page:** [Android preview build `e2338493`](https://expo.dev/accounts/rishidevrana/projects/gigflow/builds/e2338493-af29-4049-a4bc-a080fac05263) (source commit `849a630`)
- **Backend:** Firebase Authentication + Cloud Firestore (create an account on the **Sign up** screen; no demo account is needed)
- **Install:** transfer the APK to an Android phone and allow installation from unknown sources, or connect a device with USB debugging and run `adb install gigflow-preview.apk`

> Prefer a local run without downloading? `npm install && npm start` boots in zero-config **demo mode** with `demo@gigflow.app` / `Demo@1234`.

---

## Screenshots

All screenshots are captured from the running app at a phone viewport (390 × 844 @ 2x) by `scripts/capture-screenshots.mjs`. They show the ink & ember editorial identity in both light and dark themes.

### Authentication

| Sign in | Sign up | Forgot password |
| :---: | :---: | :---: |
| <img src="docs/screenshots/01-sign-in.png" width="240" /> | <img src="docs/screenshots/02-sign-up.png" width="240" /> | <img src="docs/screenshots/03-forgot-password.png" width="240" /> |

### Tasks

| Task list | Filters | Filtered results |
| :---: | :---: | :---: |
| <img src="docs/screenshots/04-tasks.png" width="240" /> | <img src="docs/screenshots/06-filters-selected.png" width="240" /> | <img src="docs/screenshots/07-tasks-filtered.png" width="240" /> |

| List (scrolled) | Create task | Date picker |
| :---: | :---: | :---: |
| <img src="docs/screenshots/08-tasks-list.png" width="240" /> | <img src="docs/screenshots/10-task-form.png" width="240" /> | <img src="docs/screenshots/09-date-picker.png" width="240" /> |

| Task created | Completed — Undo snackbar | Task detail |
| :---: | :---: | :---: |
| <img src="docs/screenshots/11-task-created.png" width="240" /> | <img src="docs/screenshots/11b-task-completed-undo.png" width="240" /> | <img src="docs/screenshots/12-task-detail.png" width="240" /> |

### Insights & profile

| Insights | Weekly breakdown | Profile |
| :---: | :---: | :---: |
| <img src="docs/screenshots/13-insights.png" width="240" /> | <img src="docs/screenshots/14-insights-breakdown.png" width="240" /> | <img src="docs/screenshots/15-profile.png" width="240" /> |

### Dark theme

| Profile | Tasks | Filter sheet | Insights |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/16-profile-dark.png" width="240" /> | <img src="docs/screenshots/17-tasks-dark.png" width="240" /> | <img src="docs/screenshots/18-filters-dark.png" width="240" /> | <img src="docs/screenshots/19-insights-dark.png" width="240" /> |

---

## Features

### Task management (CRUD)

- **Create** a task with title, description, due date, and priority (low / medium / high). Validation gives inline, human-readable feedback.
- **View** a task on a detail screen with its due-date status, priority, timestamps, and quick actions.
- **Edit** any task from the detail screen (or the card's action sheet) — the form pre-fills and keeps completion state intact.
- **Delete** from the detail screen or card action sheet, always guarded by a confirmation dialog.
- **Complete / uncomplete** from the task card checkbox, the detail screen, or the action sheet. Completing a task from the list updates optimistically (with haptic feedback) and shows a Snackbar with **Undo**; failures roll the change back automatically.

### Find what matters

- **Search** across title, description, and due date, with a clear button.
- **Quick status segmented chips** — All · To do · Done.
- **Filter sheet** for Status (All / To do / Completed), Priority (Any / High / Medium / Low), and Due date (Any date / Today / Next 7 days / Overdue).
- **Active filter chips** with individual removal and a one-tap **Clear** action; the filter button shows the number of active filters.
- **Live result count** inside the sheet's primary action ("Show 3 tasks").
- **Due-date sorting** — earliest due date first. Incomplete tasks are always listed before completed ones; equal due dates break ties by priority (high → medium → low), then creation time. Completed tasks sink to the bottom in their own section.

### Authentication

- Email + password **sign in**, **sign up** (with display name and password-strength meter), and **forgot password**.
- Clear, mapped error messages for every failure path (wrong credentials, email already in use, weak password, network, too many attempts, invalid email, etc.).
- **Protected routes** with Expo Router `Stack.Protected`: unauthenticated users are redirected to sign-in, authenticated users land on the task list. State survives reloads.
- **One-tap demo account** on the sign-in screen when running in demo mode.
- New accounts (demo and Firebase) start with a small starter set of realistic tasks so the app is never empty.

### Insights

- Editorial **report cover** with the completion rate in large serif numerals, a done/total summary, contextual copy, and a progress track.
- **Ledger** grid: Active, Overdue, Due today, Done this week — each with a colour-coded marker.
- **This week** bar chart of tasks completed per day (pure `react-native-svg`, no chart library).
- **Priority balance** bars comparing completed vs total for High, Medium and Low.
- **Up next** list previewing the three earliest-deadline open tasks.

### Profile & settings

- **Member pass card** with square monogram avatar, email, pass ID, data-source badge, and join date.
- Theme selector: **System / Light / Dark**, persisted across launches.
- **Haptic feedback** toggle, persisted across launches.
- **Reset demo data** (demo mode) to restore the original seeded tasks.
- Sign out with confirmation.
- About section: version, architecture summary, data & privacy note.

### Polish

- **Ink & ember editorial design system:** warm paper surfaces (`#F3EEE3` / `#FBF7EE`), ink (`#17150F`), vermilion ember (`#E2542C`) and acid-lime accents, with teal, ochre and blue supporting tones. Flat colour only — no gradients, no glass, no glow.
- **Typography trio:** **Fraunces** serif for mastheads, numerals and card titles, **Space Mono** for eyebrows, metadata and stamps, and **Plus Jakarta Sans** for body copy and controls — all mapped into React Native Paper’s MD3 theme.
- **Editorial layouts:** date-stamped mastheads, numbered form sections (`01 / 02 / 03`), inverted “daily brief” and report-cover ticket cards that flip to paper in dark mode, underlined status tabs, square checkboxes, hairline rules, and hard offset shadows.
- **Custom cross-platform components:** calendar **date picker** (month navigation, "Pick today", quick chips), **bottom sheet** with spring slide-up, **snackbar host** with Undo actions, **skeleton loaders** with shimmer, **empty states**, **error banner**, square-stamp **avatar**, and the ink tile **brand mark**.
- Light and dark themes verified screen-by-screen; every surface, chip, stamp and chart adapts.
- Responsive layout: content is column-capped on tablets and web while staying edge-to-edge on phones.
- Accessibility: roles, labels, and selected/disabled states on interactive elements; generous 44+ px touch targets.
- Haptics on task completion, selection, and success/error moments.

---

## Demo mode vs. Firebase mode

GigFlow picks its backend at startup from `src/core/config/env.ts`:

| | **Demo mode** (default, no env needed) | **Firebase mode** (when keys are set) |
| --- | --- | --- |
| Trigger | No Firebase env vars, or `EXPO_PUBLIC_DATA_MODE=demo` | `API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID` present |
| Authentication | Local accounts in AsyncStorage; passwords salted + SHA-256 hashed via `expo-crypto` | Firebase Authentication (email/password) |
| Tasks | Local store, seeded with 11 realistic tasks relative to today, live watch stream, 180–420 ms simulated latency | Cloud Firestore `users/{uid}/tasks`, live `onSnapshot` stream |
| Sign-in shortcut | "Use demo account" button | Hidden |
| Reset demo data | Shown in Profile | Hidden |

**In this submission**, the signed Android APK and `preview` / `production` EAS profiles run in **Firebase mode** against the live `gigflow-rishi` project, while running the source locally without a `.env` file runs in **demo mode**.

### Demo credentials (demo mode only)

```
Email:    demo@gigflow.app
Password: Demo@1234
Name:     Alex Morgan
```

You can also create a brand-new account from **Sign up** — new accounts receive the same starter tasks in both modes.

---

## Tech stack

| Concern | Choice |
| --- | --- |
| Runtime | React Native **0.88.2**, React **19.3**, Expo SDK **58** |
| Language | TypeScript **6.0** (`strict`, path alias `@/*` → `src/*`) |
| Routing | Expo Router **58** (file-based routes in `src/app/`) with typed routes |
| State management | Custom typed **Bloc/Cubit** core (`src/core/bloc/`) — inspired by flutter_bloc |
| UI | React Native Paper **5.15.5** (Material 3 foundations) + a custom ink & ember editorial design system |
| Backend | Firebase JS SDK **12.19** (Authentication + Cloud Firestore) |
| Local persistence | `@react-native-async-storage/async-storage` (demo backend + settings) |
| Validation | Zod **4** in the domain layer, mirrored with friendly field errors in forms |
| Dates | `date-fns` **4** + a custom timezone-safe `YYYY-MM-DD` date-key utility |
| Motion & visuals | `react-native-svg`, `Animated` spring bottom sheets, `expo-haptics`, `sharp` for raster brand assets |
| Fonts | Fraunces, Space Mono and Plus Jakarta Sans via `@expo-google-fonts/*` |
| Testing | Jest **30** + `jest-expo` + `@testing-library/react-native` **14** |
| Tooling | ESLint (expo config), expo-doctor, EAS Build profiles, `playwright-core` screenshot script |

---

## Architecture

GigFlow follows **Clean Architecture** with a feature-first folder layout and **Bloc** for state management. Dependencies only point inward: presentation → domain ← data.

```
┌─────────────────────────────────────────────────────────────────────┐
│  src/app/                 Expo Router routes & layouts              │
│  Stack.Protected auth guard · tabs shell · modal/form/detail screens│
└───────────────────────────────┬─────────────────────────────────────┘
                                │ uses
┌───────────────────────────────▼─────────────────────────────────────┐
│  presentation             Screens · components · Blocs/Cubits       │
│  AuthBloc, SignInBloc, SignUpBloc, ForgotPasswordBloc,              │
│  TaskListBloc, TaskFormBloc, TaskDetailBloc, SettingsCubit,         │
│  FeedbackCubit                                                      │
└───────────────────────────────┬─────────────────────────────────────┘
                                │ dispatches events / reads state
┌───────────────────────────────▼─────────────────────────────────────┐
│  domain                   Entities · Repository interfaces ·        │
│                           Use cases · Query/filter/stats services · │
│                           Validation schemas                        │
└───────────────────────────────▲─────────────────────────────────────┘
                                │ implements
┌───────────────────────────────┴─────────────────────────────────────┐
│  data                     Repository implementations · Data sources │
│  (Firebase or Demo) · DTO mappers · Failure mapping                 │
└─────────────────────────────────────────────────────────────────────┘
```

### Key building blocks

- **Composition root** — `src/core/di/container.ts` is the only place that knows which concrete data source backs the domain interfaces. `DependenciesProvider` exposes it to the tree.
- **Result + Failure** — repository calls return a typed `Result<T>` (`ok` / `failure`) instead of throwing. Each data source maps platform errors into domain `Failure` codes with user-facing messages (`mapAuthError`, `mapTaskError`).
- **Use cases** — small, single-purpose classes (`SignIn`, `SignUp`, `SendPasswordReset`, `WatchTasks`, `CreateTask`, `UpdateTask`, `DeleteTask`, `SetTaskCompleted`, `GetTask`, and others) that keep blocs free of business logic.
- **Bloc core** (`src/core/bloc/`) — a compact, fully typed implementation of the Bloc pattern:
  - `Bloc<Event, State>` and `Cubit<State>` with immutable state updates, synchronous `emit`, and stream subscriptions.
  - React bindings: `BlocProvider`, `useBloc`, `useBlocState`, `BlocBuilder`, `BlocListener`, and `useOwnedBloc` for blocs scoped to a screen or tab shell.
  - The shared `TaskListBloc` lives in the tabs layout (`useOwnedBloc`) so Tasks and Insights stay in sync; the list is re-keyed per user id so switching accounts starts clean.
- **Task query service** (`src/features/tasks/domain/services/taskQuery.ts`) — pure, unit-tested functions for filtering, sorting, counts, active-filter detection, and stats (today / overdue / completed this week / weekly breakdown).
- **Watch streams** — both the Firestore `onSnapshot` listener and the demo store expose the same `watchTasks(userId)` observable, so the UI updates in real time in either mode. Unsubscribes are cleaned up when blocs close.
- **Validation** — Zod schemas in `domain/validation/` define the rules (title 3–80 chars, description ≤ 500, valid due-date key, known priority). Forms surface field-level errors before calling use cases.

### Data flow example — completing a task

1. User taps the checkbox on `TaskCard` → `TaskListBloc.add(new TaskToggleRequested(task))`.
2. The bloc immediately applies an **optimistic update**, re-derives `visibleTasks` and `stats` with `taskQuery`, and adds the id to `pendingIds` so the card shows a pending state.
3. It awaits `SetTaskCompleted` → `TaskRepositoryImpl` → `FirebaseTaskDataSource` (or `DemoTaskDataSource`). On success, the confirmed task replaces the optimistic copy, the pending flag clears, and a success notice (`"Task completed."`, carrying `undoTaskId`) is emitted. A `BlocListener` shows the Snackbar with **Undo**; pressing it dispatches another `TaskToggleRequested` for the same task.
4. On failure, the optimistic copy is reverted, `pendingIds` clears, and the mapped failure message is surfaced through `FeedbackCubit` as an error Snackbar. Live stream updates (`TaskListReceived`) keep the list and stats in sync in both directions.

### Folder structure

```
.
├── src/
│   ├── app/                          # Expo Router routes (screens only)
│   │   ├── _layout.tsx               # Providers, boot gate, Stack.Protected
│   │   ├── (auth)/                   # sign-in, sign-up, forgot-password
│   │   ├── (tabs)/                   # tasks, insights, profile + shared Tab shell
│   │   └── task/                     # new, [id]/index, [id]/edit
│   ├── core/
│   │   ├── bloc/                     # Bloc, Cubit, React bindings, useOwnedBloc
│   │   ├── config/                   # env.ts (demo/Firebase switch), firebase.ts
│   │   ├── di/                       # container.ts, DependenciesContext
│   │   ├── errors/                   # Failure types + helpers
│   │   ├── feedback/                 # FeedbackCubit (global snackbars)
│   │   ├── settings/                 # SettingsCubit, SettingsRepository
│   │   ├── storage/                  # KeyValueStore, AsyncStorageStore, MemoryStore, JsonStore
│   │   ├── theme/                    # theme.ts (MD3 light/dark), tokens, priority palette
│   │   └── utils/                    # date keys, haptics, id, observable, result
│   ├── features/
│   │   ├── auth/
│   │   │   ├── data/                 # Firebase + Demo auth data sources, repo, error mapper
│   │   │   ├── domain/               # AppUser, AuthRepository, use cases, validation
│   │   │   └── presentation/         # AuthBloc, form blocs, AuthShell, screens
│   │   ├── tasks/
│   │   │   ├── data/                 # Firebase + Demo task data sources (seeded tasks)
│   │   │   ├── domain/               # Task, TaskFilter, query service, use cases, validation
│   │   │   └── presentation/         # blocs, screens, cards, sheets, charts, skeleton
│   │   └── profile/presentation/     # ProfileScreen
│   └── shared/
│       ├── components/               # AppButton, BottomSheet, DatePickerModal, Avatar, …
│       └── hooks/                    # useAppTheme
├── assets/                           # App icon, adaptive icons, splash, favicon
├── docs/screenshots/                 # Captured from the running app (390 × 844)
├── scripts/
│   ├── generate-assets.mjs           # Rebuilds icon/splash/favicon from the brand mark
│   └── capture-screenshots.mjs       # Playwright-core capture in a phone viewport
├── firestore.rules                   # Per-user task rules with field validation
├── firebase.json / firestore.indexes.json
├── eas.json                          # development / preview / production profiles
├── app.json                          # Expo config (icons, splash, fonts, web metadata)
└── .env.example                      # Firebase env template
```

Every test lives next to what it tests in a `__tests__/` folder.

---

## Getting started

### Prerequisites

- **Node.js 20+** and npm
- **Expo Go** on a physical device, or an Android emulator / iOS simulator
- Nothing else is required for demo mode

### Run it

```bash
npm install
npm start          # then press a (Android) / i (iOS) / w (web)
# or directly:
npm run android
npm run ios
npm run web
```

In a fresh clone the app starts in **demo mode** because no Firebase keys are configured. On the sign-in screen, tap **Use demo account** or sign in with `demo@gigflow.app` / `Demo@1234`. If a `.env` file with Firebase keys is present, the same commands run against Firebase instead (see below).

### Environment variables

Copy `.env.example` to `.env` and fill in the Firebase values to switch to Firebase mode:

| Variable | Purpose |
| --- | --- |
| `EXPO_PUBLIC_FIREBASE_API_KEY` | Firebase Web API key |
| `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN` | `<project>.firebaseapp.com` |
| `EXPO_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project id |
| `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET` | `<project>.firebasestorage.app` or `<project>.appspot.com` (optional for this app) |
| `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Sender id (optional for this app) |
| `EXPO_PUBLIC_FIREBASE_APP_ID` | Web app id (`1:…:web:…`) |
| `EXPO_PUBLIC_DATA_MODE` | Set to `demo` to force demo mode even when keys exist |

Restart the dev server after changing `.env` so Expo inlines the new values.

### Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` / `npm run ios` / `npm run web` | Start on a specific platform |
| `npm test` | Run the Jest suite (20 suites, 175 tests) |
| `npm run test:watch` | Jest in watch mode |
| `npm run test:coverage` | Jest with coverage for core + domain/data/blocs |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | `expo lint` |
| `npm run doctor` | `expo-doctor` project diagnostics |
| `npm run assets` | Regenerate app icon, adaptive icons, splash, and favicon |
| `npm run screenshots` | Capture `docs/screenshots/*.png` from the running web app (see below) |

**Screenshot capture:** start the web app on <http://localhost:8081>, then run `npm run screenshots`. The script uses `playwright-core` with your locally installed Chrome or Edge (override with `CHROME_PATH`; override the target with `APP_URL`). It drives a 390 × 844 touch viewport through sign-in, filters, creating a task with the date picker, details, insights, profile, and dark mode, then reports any console errors.

---

## Firebase setup

### Live project used by this submission

The preview APK and the `preview` / `production` build profiles are pre-wired to a free **Spark plan** Firebase project:

| Setting | Value |
| --- | --- |
| Project ID | `gigflow-rishi` (project number `334702706692`) |
| Console | [console.firebase.google.com/project/gigflow-rishi/overview](https://console.firebase.google.com/project/gigflow-rishi/overview) |
| Authentication | Email/Password provider enabled |
| Cloud Firestore | Native mode, `asia-south1` (Mumbai), free tier (`freeTier: true`) |
| Security rules | `firestore.rules` compiled and deployed to `cloud.firestore` |
| Client config | Public web app config in `eas.json` (`preview` + `production` `env`) and local `.env` |

Firebase web config values (`apiKey`, `appId`, `projectId`, …) are **public client identifiers**, not secrets — access is enforced by `firestore.rules` and Firebase Authentication. No service-account keys or admin credentials are stored in the repo, and no billing account is attached.

### Set up your own project (optional)

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com).
2. **Authentication → Sign-in method → Email/Password → Enable.**
3. **Firestore Database → Create database** (Production mode is fine).
4. **Project settings → General → Your apps → Web (`</>`)** and copy the SDK config values into `.env` (see table above).
5. Deploy the included security rules (and indexes):

   ```bash
   npm install -g firebase-tools
   firebase login
   firebase use <your-project-id>
   firebase deploy --only firestore:rules,firestore:indexes
   ```

6. Restart `npm start`. The Profile screen should now show a **Firebase connected** badge and the demo hint disappears.

### Firestore data model

```
users/{uid}/tasks/{taskId}
  title:        string    // 3–80 chars
  description:  string    // ≤ 500 chars ("" allowed)
  dueDate:      string    // "YYYY-MM-DD" date key
  priority:     "low" | "medium" | "high"
  isCompleted:  boolean
  createdAt:    string    // ISO-8601
  updatedAt:    string    // ISO-8601
  completedAt:  string | null
```

`firestore.rules` denies everything by default and only allows a signed-in owner to read, create, update, or delete their own tasks. It also enforces the task schema on writes: field whitelist, title/description lengths, date-key format, priority enum, types, that new tasks start incomplete, and that `createdAt` cannot be changed. No composite indexes are required — sorting and filtering happen client-side in `taskQuery.ts`.

---

## Testing & quality

```bash
npm test               # 20 suites · 175 tests
npm run test:coverage  # coverage for core, domain, data & blocs
npm run typecheck      # TypeScript strict — 0 errors
npm run lint           # ESLint — 0 problems
npm run doctor         # expo-doctor — 20/20 checks
```

What the suite covers:

- **Core** — Bloc/Cubit semantics (emit, subscriptions, error handling, close), `Result`/`Failure`, observable helpers, date-key utilities, result/ID helpers, settings repository + cubit, feedback cubit, app theme tokens.
- **Auth** — validation rules, use cases, repository + error mapping, `AuthBloc`, `SignInBloc`, `SignUpBloc`, `ForgotPasswordBloc`, demo data source behavior.
- **Tasks** — domain validation, use cases, repository mapping, demo data source, `taskQuery` filtering/sorting/stats (fixed clock `2026-12-19 10:00`), `TaskListBloc` (load, search, filters, toggle with optimistic update, rollback, completion notice + undo, delete, stats), `TaskFormBloc` (create, edit, validation, not-found), `TaskDetailBloc`.
- **Components** — `TaskCard` rendering in React Native Testing Library (title, due chip, priority pill, completion state, press handlers).

Additional verification performed for this submission:

- `npx expo export --platform web` production bundle succeeds.
- Live Firebase QA against `gigflow-rishi`: signed up a brand-new email/password account, created a task in Firestore, completed it, reloaded (auth + task persisted), signed in again from a fresh browser context (task loaded from Firestore), then deleted the QA account and its task. Zero console errors.
- Manual QA of sign-in errors, forgot password, demo one-tap entry, create/edit/delete, complete with undo, filter sheet, date picker navigation, not-found task route, reset demo data, sign out, and protected-route redirects.
- 20 screenshots captured from a mobile viewport with **zero console errors** (including the completion → Undo snackbar flow).

---

## Building with EAS

`eas.json` provides three profiles:

| Profile | Distribution | Backend | Use |
| --- | --- | --- | --- |
| `development` | Internal dev client | `EXPO_PUBLIC_DATA_MODE=demo` | Local development build |
| `preview` | Internal, Android APK | Firebase (`gigflow-rishi`) | Shareable install for reviewers |
| `production` | Store builds | Firebase (`gigflow-rishi`), auto-incrementing version code | Release |

```bash
npx eas-cli@latest build --profile preview --platform android
```

Native folders (`ios/`, `android/`) are generated by Expo Continuous Native Generation and intentionally not committed — configuration lives in `app.json`. The Firebase keys for the preview and production profiles are supplied through the `env` block in `eas.json`, so the same commands work from a fresh clone.

---

## Design system

- **Concept — “ink & ember” field notes:** GigFlow looks like a well-kept field notebook rather than a template. Warm paper stock, ink-black type, a single vermilion stamp and an acid-lime highlighter create an editorial, human identity; flat colour and hard rules replace the usual gradients and glow.
- **Brand mark:** a flat ink tile with a cream check mark and a slightly rotated ember square stamp. The same mark drives the in-app `BrandMark`, Android adaptive icons, iOS icon, splash screen and favicon — all generated from vectors by `scripts/generate-assets.mjs` (`npm run assets`).
- **Palette:** tokens in `src/core/theme/tokens.ts` — paper `#F3EEE3` / `#FBF7EE`, ink `#17150F`, ember `#E2542C` / `#C8441D`, acid lime `#D6F26A`, plus teal, ochre, blue and rose supporting tones. Priority colours (high / medium / low) adapt between light and dark. Full MD3 light and dark schemes live in `src/core/theme/theme.ts`.
- **Typography:** Fraunces (display serif, including italic for greetings and wordmark accents) for mastheads, numerals and card titles; Space Mono for uppercase eyebrows, stamps and metadata; Plus Jakarta Sans for body copy and controls. All three are loaded through `expo-font` and mapped into the Paper theme.
- **Surfaces & layout:** 10–16 px corners on cards and sheets, 1.2 px ink-tinted borders, hairline dividers, square checkboxes, inverted ink ticket cards (daily brief, report cover, member pass) that flip to paper in dark mode, and hard offset shadows on primary actions.
- **Components:** Material 3 buttons, text fields, switches, chips, and dialogs from React Native Paper, restyled to the design language and extended with purpose-built pieces — underlined status tabs, filter and action bottom sheets, a dependency-free calendar date picker, custom snackbar host with Undo, skeleton loaders and editorial insights charts.
- **Motion:** spring slide-up bottom sheets, fading/looping skeleton shimmer, and snackbar transitions; haptics are opt-out from Profile.

---

## Assignment requirement checklist

| Requirement | Status | Where |
| --- | --- | --- |
| React Native app | ✅ | Expo SDK 58 / React Native 0.88, Expo Router |
| Firebase Authentication (email/password) | ✅ | `src/features/auth/` — Firebase data source, error mapper, auth screens |
| Clear auth error messages | ✅ | `mapAuthError.ts`, inline `ErrorBanner` + field errors |
| Store tasks in Firebase (or backend) | ✅ | Firestore `users/{uid}/tasks` + `firestore.rules`; AsyncStorage demo backend as fallback |
| Task fields: title, description, due date, priority (low/medium/high) | ✅ | `Task` entity, validation, Firestore rules |
| Create, edit, delete, view tasks | ✅ | Form screen, detail screen, action sheet, confirm dialogs |
| Mark complete / incomplete | ✅ | Task card checkbox, detail toggle, action sheet, optimistic updates + Undo Snackbar |
| Filter by priority and status | ✅ | Filter sheet + quick status chips + active chips; also due-date filter |
| Sort by due date (earliest → latest) | ✅ | `taskQuery.ts` (incomplete first, priority tiebreak, completed at bottom) |
| Clean, responsive Material Design UI | ✅ | Material 3 foundations + custom ink & ember editorial design system, phone/tablet/web layouts, light & dark |
| Code quality: architecture & state management | ✅ | Clean Architecture layers, custom Bloc core, DI container, typed Result/Failure |
| Tests & verification | ✅ | 175 Jest tests, strict TS, lint, expo-doctor, web export, screenshot run |

---

## Notes & possible next steps

- **Why a custom Bloc core?** The Flutter-style Bloc pattern maps cleanly onto TypeScript streams and gives predictable, testable state transitions. Keeping the implementation in-repo (`src/core/bloc/`, ~small) avoids a heavyweight dependency and lets the React bindings be tailored to React 19 and Expo Router.
- **Client-side querying.** Task volumes for a personal gig worker are small, so filtering/sorting/stats run instantly on the live stream in `taskQuery.ts`; Firestore composite indexes are not needed. For very large lists the service can be swapped for server-side queries without touching the UI.
- **Demo mode exists for reviewability.** The assignment asks for Firebase; the Firebase implementation is complete and ships in the repo. Demo mode only activates when no Firebase credentials are present so the app can be run with a single `npm install && npm start`.
- **Ideas for a future iteration:** push-notification reminders for due tasks, recurring tasks, offline write queue for Firestore, and calendar sync.

---

## License

Released under the MIT License. See [LICENSE](LICENSE).
