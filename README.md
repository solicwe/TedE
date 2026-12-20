# TedE grade calculator

A web app for university students: work out your GPA for a term, see your GPAX and how it moves from term to term, and see where you rank in your class without anyone's name being shown.

**Live demo:** https://solicwe.github.io/TedE/
Sign in with the sample account `demo` / `demo1234` (the login page has a button that fills it in).

![TedE GPAX overview with the term-by-term chart](docs/screenshots/gpax.jpg)

This repository is a demo version of a course project built by a team of two (Oct 14 to Dec 9, 2025); my part was the front end. The original app, its Firebase backend and the team's history are in [BEMO-Panu/CPE204](https://github.com/BEMO-Panu/CPE204), and the original site is at [tede-c7e37.web.app](https://tede-c7e37.web.app). This version runs entirely in the browser on sample data, so anyone can try every screen without an account and no real student data is involved.

## What it does

| Screen | What you can do |
|---|---|
| Login and sign-up | Sign in, or create an account; faculty and department lists are linked, so only the departments of the chosen faculty appear. |
| Dashboard | Your profile and the three tools; edit your name, email and status. |
| GPA Calculator | Pick courses, set the year, term and grade for each; the GPA updates as you go. Save to add the grades to your record. |
| GPAX Overview | GPA for each term in a table and a line chart, your GPAX, and whether the latest term went up or down. |
| Leaderboard | Rank by GPAX, filtered by faculty, department and entry year. Other students appear without a name or student ID. |
| Files | Your transcript, grouped by year and term, with the GPA of each term. |

| | |
|---|---|
| ![GPA calculator](docs/screenshots/gpa.jpg) | ![Leaderboard](docs/screenshots/leaderboard.jpg) |
| ![Dashboard](docs/screenshots/dashboard.jpg) | ![Transcript](docs/screenshots/files.jpg) |

## How it works

- **React 19 and Vite.** One page; the screens open and close inside the red box, with no page loads.
- **Data stays in the browser.** `src/data/store.js` keeps the sample database in `localStorage` and offers the same kind of async calls the Firestore version made. Passwords are hashed with bcrypt even in the demo. "ล้างข้อมูลเดโม" on the login page puts the sample data back.
- **One place for the grade math.** `src/lib/grades.js` turns letter grades into points and works out GPA, GPAX and per-term results. Every screen uses it, so they always agree.
- **Sample data** in `src/data/seed.js`: 12 made-up students, 15 courses and three terms of grades, generated with a fixed seed so the demo looks the same everywhere.
- **Tests** (Vitest) cover the grade math, sign-in, sign-up checks, saving grades and the anonymous ranking.
- **GitHub Actions** runs the tests and the build on every push, and publishes `main` to GitHub Pages.

```
src/
  App.jsx                 which screen is showing, sign-in state
  data/seed.js            sample data
  data/store.js           the in-browser database
  lib/grades.js           grade points, GPA, GPAX, per-term results
  components/             Login, SignUp, Dashboard, Calculator (GPA, GPAX), Leaderboard, Files
  theme.css               the dashboard's look (frame, glass buttons, fields, boxes) applied to every other screen
```

## Changes from the course version

- Firebase replaced by the in-browser store, so the demo needs no backend and holds no real data.
- E and F grades now count in the leaderboard; before, a student with an F ranked as if the course were not taken.
- The leaderboard no longer shows names or student IDs.
- Added the GPA line chart to the GPAX screen.
- The box opens by itself; before, a first-time visitor saw only the logo and had to guess to click it.
- One shared theme for titles, buttons, fields, messages and tables, which had drifted apart between screens; phone layouts fixed.
- Sign-in and sign-up screens in Thai, like the rest of the app, on the same dark panel.
- The dashboard keeps its original look (profile box, glass buttons), and the other screens now take that look: the same framed box, glass buttons, red-edged fields and dark boxes. On phones the three menu buttons sit in one row, so Files can be reached.
- Profile editing uses separate first and last name fields instead of guessing them from one line.
- Runs on any system: the entry file name and the committed `node_modules` only worked on Windows.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # 13 tests
npm run build    # static site in dist/
```

## Team and credits

A course project by a team of two. My part was the front end: I designed and built the React screens and connected them to the Firebase backend. The original code of both of us is in [BEMO-Panu/CPE204](https://github.com/BEMO-Panu/CPE204).

This demo version (the in-browser store, the fixes listed above and the shared theme) is my own work.
