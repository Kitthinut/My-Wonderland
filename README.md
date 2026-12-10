# My Wonderland: setup guide

How the pieces connect:

```
Phone / tablet / iPad  ──(installed PWA)──>  GitHub Pages (hosts index.html)
        │
        ├── Firebase Auth (Email/Password) ── gives you a user id
        │        └── Firestore : users/{uid} = habits, food, money, journals, tasks, layout
        ├── Google Calendar : opens calendar.google.com in a new tab (no API or OAuth)
        └── YouTube / YouTube Music : plain links, no setup needed
```

Sign in with an email and password to sync your data across devices. No Google sign-in or Google Cloud setup is needed — the Calendar section simply opens Google Calendar.

**Optional background:** put an image at `asset/bg.jpg` (or `assets/bg.jpg` / `assets/background.jpg`) in the repo. It is drawn behind the room furniture at full opacity, and also used as a fixed page background darkened with a brightness filter (no see-through overlay). If none of those files exist, the original room art and plain dark background are used.

**Focus timer:** edit the focus/break minutes, save named presets, and get a `notify.mp3` sound, vibration and device notification when a session ends (tap 🔔 once to allow notifications). Put `notify.mp3` in the repository root; the built-in chime plays if the file is unavailable.

**Daily guidance and reminders:** the home screen shows one dismissible suggestion based on an existing open task, today's plan, or an unfinished routine; the 🧭 button beside stats opens the recommended furniture and why it was chosen. It never creates or edits entries. Enable a daily check-in time in ⚙ Settings to receive a browser notification (if allowed) or an in-app reminder. The schedule is checked only while Wonderland is open; if the app is closed at the selected time, the reminder may appear when you reopen it later that day. This static, zero-cost app cannot deliver notifications while fully closed.

**Calendar:** the daily schedule lists all 24 hours (12AM–11PM), and each hour has a repeat selector — None / Daily / Weekly / Monthly. Repeating entries show up automatically on matching days and are marked with ♥ on the calendar grid. The **✨ Vision board** has separate monthly and yearly tabs, each with 10 picture slots. Boards sync to a signed-in Firebase account in a separate `visionBoards` subcollection.

**Storage housekeeping:** ⚙ → Storage shows the current data size. Old dated entries (notes, habit ticks, meals, money, plans, journals, wins, etc.) are removed oldest-first before the single Firestore document approaches its ~1 MB limit. You can change the MB threshold and run **Clean now** manually. Vision-board pictures are stored separately per month/year and are retained during ordinary cleanup and tracker resets.

**Project structure:** `index.html` loads its styles from `css/style.css`, core behavior from `js/app.js`, and the room’s separate SVG furniture fragments from `furnitures/*.html`. Keep the furniture filenames in sync with the loader in `index.html`. The furniture panels remain data-driven in `js/app.js`.

**Add-on (`addon.js`):** the page loads this after `js/app.js`; it replaces the theme with pastel purple (non-cursive text uses Athiti for English and Thai; cursive headings keep Dancing Script with Thai glyphs from Athiti), adds the Routine tree with optional notes and no per-item fixed times, plus Phone-detox broom furniture — drop `assets/tree.png` and `assets/broom.png` in to replace their drawn versions, as with the other furniture, merges the two journals into **Journal**, renames the manifest corner to **Logs**, adds self-ticking habits and habit links, and adds **⬇ Export all data to Excel**, three settings data-cleanup actions, and a storage warning banner. The tracker reset exports separate workbook tabs before clearing tracker data; full deletion also clears vision boards and archived Firebase data. The priority table can be reordered manually or sorted by priority. `js/gym.js` then adds the Gym Room: swipe left or use **◀ Gym Room** to enter it, and swipe right or use **Main Room ▶** to return. The gym has its own fridge and shares the habits board; its art is in `assets/gym.png`, `assets/gym_tv.png`, and `assets/treadmil.png`. Keep `sw.js` and all files in `css/`, `js/`, and `furnitures/` together for offline use.

**Data management:** Settings can delete completed-task records and habit check-ins older than six months; export each tracker to a separate Excel tab before resetting tracker entries and setup; or delete all app data, including vision boards. Ordinary cleanup and tracker resets preserve monthly/yearly boards. Full deletion requires Firebase sign-in to remove the matching cloud data.

**Arrange mode:** tap ⚙ → Start arranging in either room. The arrange panel is a movable popup — drag its "🛋 Arrange" header anywhere so it doesn't cover where you want to place things. Tap a furniture to select it. Drag to move; use the editor panel to change its width/height (W/H), toggle the 🔗 lock to keep the aspect ratio, or reset to 1:1. Labels can be nudged with the arrows, resized with A−/A+, given a font, hidden, or reset. Layer order is managed independently per room. All changes save and sync.

**Tasks desk:** tasks are organized into editable category notebooks with add, rename and delete controls. The overview lists tasks by category and counts open tasks in four importance bands; task pages use a notebook layout while retaining plan date, deadline, effort, importance and notes. Tasks can repeat every day, week, month, or a custom number of days. Completed tasks and rewards remain available.

**What's in the room:** Calendar (daily schedule, top priorities, appointments, goal, notes + Google Calendar links and a 10-picture vision board), habit board with streaks and custom colors, fridge with meals and water tracking, daily and manifestation journals, money tracker with weekly/monthly/yearly budgets and breakdowns, tasks with priority/urgency/repeat and points/rewards, focus timer with a floating Picture-in-Picture option, YouTube watchlist and music playlists, and a manifest hub (affirmations, guided morning/night prompts, vision goals and a win log).

**Gym progress:** quest progress, streaks and attributes come from your real dated logs — nothing is pre-filled. The Progress TV shows only the **Insight** view: your five clickable stats, challenge progress and a summary of what you've done today and recently (tap a stat for its explanation). Skipped quests do **not** count as done in the gym habits. **Day 1** is detected from your first recorded workout. Challenge start date/length and old-history cleanup live in **⚙ → 🏋️ Gym challenge**, not on the TV.

**Period tracker:** the Calendar has **📅 Schedule / 🌸 Period** tabs — period tracking is on its own compact tab. Pick any real start/end date (not just today), edit or delete logged cycles from a short list, set your usual cycle and period lengths, and it learns your average from recorded cycles to predict the next start, estimate ovulation (next start − 14 days) and highlight a fertile window (ovulation − 5 to +1 day). Each of the four phases has its own emoji: 🌸 sakura for your logged period days, 🌱 follicular, 🌼 ovulation and 🍃 luteal; predicted period days use a 🌷 flower instead of sakura. The Period tab shows the same legend and your current phase.

**Card style:** Journal, Habit board and Safe box now use the same segmented tabs, header cards, progress bars and action buttons as Tasks and the Gym Room, while keeping their own colours.

**Stats insights:** the 📊 view has an **Insights check** tab that shows the exact formula and raw inputs behind each attribute plus a Recalculate button that verifies every value against the logs and auto-corrects (and saves) any mismatch.

**Shared stats:** the 📊 button in the header (and the stat tiles in the Gym TV) opens your five shared attributes. Tap any stat for a mini guide showing exactly what raises it and what you have done so far. One rule set is used in both rooms: finishing tasks feeds Wisdom, Confidence and Focus; a good mood plus a real journal entry boosts Confidence; gym quests feed Strength (and Wisdom/Confidence); daily consistency and habit ticks feed Discipline; focus sessions and tasks feed Focus. Gym quests also feed the stat printed on their card (♠ STR, ♦ WIS, ✦ FOC, ♥ CON, ♣ DIS), so editing a quest's attribute or finishing it updates both rooms' numbers immediately. Every quest edit, completion and move tick is saved and synced to your account; **↻ Sync now** is in ⚙ Settings.

**Sync:** ⚙ Settings → Profile shows the live sync state and a **↻ Sync now** button. Sign-in waits for Firebase to finish loading. Undefined values are stripped before writing to Firestore, and local edits made since the last sync are uploaded rather than silently ignored.

## 1. GitHub Pages (hosting)
1. Create a repo (e.g. `My-Wonderland`) and upload everything in this folder, including `index.html`, `addon.js`, `manifest.json`, `sw.js`, `css/`, `js/`, `furnitures/`, `icon/`, and `assets/`.
2. Settings → Pages → Build and deployment: choose **GitHub Actions** if you use the config-injection workflow below, or "Deploy from branch" → `main` / root. Your URL will be `https://YOURNAME.github.io/My-Wonderland/`.

## 2. Firebase project (sync + login)
1. https://console.firebase.google.com → Add project.
2. Project settings → Your apps → Web (`</>`) → register → copy the `firebaseConfig`.
3. Put your Firebase web app values in `firebase-config.js` as a plain `const firebaseConfig = { ... }` object. Do not include SDK imports or call `initializeApp()` in that file; the app loads the Firebase SDK and initializes it. `firebase-config.js` is ignored by Git (the GitHub Actions workflow below generates it at build time). Firebase web API keys are client identifiers, not secrets; restrict them where possible and rely on Firebase security rules to protect data.
4. Build → Authentication → Get started → **Sign-in method** → enable **Email/Password**.
5. Authentication → Settings → **Authorized domains** → add `YOURNAME.github.io` (and `localhost` for local testing).
6. Build → Firestore Database → Create database (production mode). Rules tab, paste and publish:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{db}/documents {
    match /users/{uid} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
      match /archive/{archiveId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
      match /visionBoards/{boardId} {
        allow read, write: if request.auth != null && request.auth.uid == uid;
      }
    }
  }
}
```

**Using GitHub variables/secrets:** static files served by Pages cannot read Actions variables at runtime. The workflow in `.github/workflows/deploy.yml` writes them into `firebase-config.js` at build time (either `window.FIREBASE_CONFIG` or a plain `const firebaseConfig` works). Set these four values in **Settings → Secrets and variables → Actions** (Variables or Secrets; repository-wide or in the `github-pages` environment):

- `FIREBASE_API_KEY`
- `FIREBASE_AUTH_DOMAIN`
- `FIREBASE_PROJECT_ID`
- `FIREBASE_APP_ID`

(Short names `API_KEY`, `AUTH_DOMAIN`, `PROJECT_ID`, `APP_ID` also work.) Choose **GitHub Actions** as the Pages source (step 1), otherwise the workflow will not publish anything. If you stored the values in a differently named environment, change `environment.name` in the workflow's `build` job to match. Check the Actions run log — a warning there means a name or scope didn't match.

## 3. Google Calendar
No API, OAuth client, or test-user setup is required. In the app:
- **📅 Open Google Calendar** opens your calendar in a new tab.
- Enter a plan, pick a time, and press **Add to Google Calendar** to open Google's pre-filled event editor in a new tab; save it there.

Stay signed in to Google in your browser so the calendar opens on the right account. Plans are stored in Google Calendar, not in the app.

## 4. Install on your devices
- iPhone / iPad: open the URL in Safari → Share → Add to Home Screen.
- Android: Chrome menu → Install app (or the 📲 Install button in the app).
- Sign in with the **same email and password** on each device; data syncs through Firestore.

## 5. How data flows
| Furniture | Stored in | Notes |
|---|---|---|
| Everything except Google Calendar | Firestore `users/{uid}` + local cache; vision boards in `users/{uid}/visionBoards/{mode_period}` | Planner, water, journals and tracker data work offline and sync when online; monthly/yearly board pictures sync separately |
| Google Calendar | Your Google Calendar | Plain links — no token or API in the app |
| TV / Radio | YouTube / YouTube Music links | Only your saved titles/playlists are stored |
| Room layout, level/XP | Firestore `users/{uid}` | Arrange mode saves positions |

## 6. Troubleshooting
- **"auth/unauthorized-domain":** add the exact hostname from the address bar (e.g. `kitthinut.github.io`, `localhost`, or `127.0.0.1`) to Firebase → Authentication → Settings → Authorized domains.
- **"Password is too weak / account not found":** passwords must be at least 6 characters. Create the account once with **Create account** in Settings.
- **Forgot password:** Firebase Console → Authentication → Users → select the user → Reset password.
- **Google Calendar event editor:** it opens in a new tab and needs you signed in to Google in that browser.
- **Photos:** meal photos are saved as small thumbnails; Firestore's 1 MB per-document limit means a few hundred photos is the ceiling.
- **First sign-in on a new device with local data:** the cloud copy wins, so sign in before adding data on the new device.
