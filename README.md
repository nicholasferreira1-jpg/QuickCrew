# QuickCrew

QuickCrew connects small businesses with local workers for short-notice jobs. Owners post a job, and workers claim spots first come, first served. When a job is full, workers join a waitlist, and if the owner declines someone or a worker cancels, the next worker in line moves into the spot automatically.

**Live app:** https://quickcrew-9c5r.onrender.com

> The app runs on Render's free plan, which puts the server to sleep when nobody is using it. The first request after a while can take up to a minute while it wakes up.

## Table of Contents

- [The Problem](#the-problem)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [Architecture](#architecture)
- [Design Patterns](#design-patterns)
- [API Endpoints](#api-endpoints)
- [Testing](#testing)
- [CI/CD Pipeline](#cicd-pipeline)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)

## The Problem

Small businesses like moving companies handle most of their work with a small team, but their workload isn't steady. When two jobs land on the same day, the owner needs extra help for just that day. Today that usually means texting several people one by one and hoping someone answers. Sometimes nobody replies in time, and sometimes several people say yes and the owner has to turn people away.

QuickCrew replaces that chain of texts with one job post. Spots go to workers in the order they respond, a spot can never be given to two people, and the owner still decides who they trust on the job.

## Features

| Feature | What it does | Sprint |
|---|---|---|
| **Post a job** | Owners post a job with a date, start time, hours, location, pay and number of workers needed. Invalid data is rejected with clear messages. | 1 |
| **Claim a spot** | Workers claim an open spot. A spot can never be claimed twice, even if two workers click at the same moment. | 1 |
| **Join a waitlist** | When every spot is held, new workers join a waitlist and see their place in line. | 1 |
| **Approve or decline** | Owners approve or decline workers holding a spot. Declining moves the first waitlisted worker into the spot. | 1 |
| **Job status** | Each job shows **Open**, **Pending Approval** or **Filled**, with a square for every spot. | 1 |
| **Accounts** | Workers and business owners sign up and sign in. Each role only sees and does what it's allowed to. | 2 |
| **Contact info** | Owners see a worker's phone number only after approving them. | 2 |
| **Follow companies** | Workers search for businesses and follow the ones they want to hear from. | 2 |
| **Notifications** | Followers are notified when a business posts a job. Workers are notified when they're approved, declined or move up from the waitlist, and owners when someone claims or cancels. | 2 |
| **Live updates** | Job lists and the notification bell update instantly for everyone, without reloading. | 2 |
| **Cancel a claim** | Workers can cancel their spot or leave the waitlist before the job starts. The next worker in line moves up. | 2 |

## Screenshots

| Sign in | Business owner view |
|---|---|
| ![Sign in](docs/screenshots/signin.png) | ![Owner view](docs/screenshots/owner-jobs.png) |

| Worker view | Notifications |
|---|---|
| ![Worker view](docs/screenshots/worker-jobs.png) | ![Notifications](docs/screenshots/notifications.png) |

Each job is shown as a work ticket. The color of the date stub on the left shows the status (green for Open, yellow for Pending Approval, dark for Filled), and each square is one spot: green with a check for approved, striped yellow for pending, dashed for open.

<img src="docs/screenshots/mobile.png" alt="Phone view" width="300">

## Tech Stack

| Layer | Technology | Why |
|---|---|---|
| Frontend | **React** (built with **Vite**) | Job tickets update whenever claims change, which React handles automatically. Vite builds the project quickly. |
| Backend | **Node.js** + **Express** | One language (JavaScript) across the whole app, and Express makes API routes simple. |
| Database | **SQLite** (local) / **PostgreSQL** (deployed), with **Sequelize** | The same code runs on SQLite during development and PostgreSQL in production. Both support the locked transactions that prevent double claims. |
| Accounts | **bcrypt** + **JSON Web Tokens** | Passwords are stored as hashes, never as plain text. A signed token proves who's making each request. |
| Live updates | **Socket.IO** | Pushes changes to every open browser as soon as they happen. |
| Testing | **Jest** + **Supertest** | Unit tests for business rules, and integration tests that send real HTTP requests to the API. |
| CI/CD | **GitHub Actions** + **Render** | Tests and a frontend build run on every pull request. Render deploys only after they pass. |

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) version 20 or newer
- [Git](https://git-scm.com/)

Check your Node.js version with:

```bash
node -v
```

### 1. Clone the repository

```bash
git clone https://github.com/nicholasferreira1-jpg/QuickCrew.git
cd QuickCrew
```

### 2. Set up and start the backend

```bash
cd server
npm install
```

Create a file named `.env` inside the `server` folder:

```
DB_STORAGE=./database.sqlite
PORT=3000
JWT_SECRET=any-long-random-text
```

Start the server:

```bash
npm start
```

You should see `QuickCrew server running on http://localhost:3000`. The database file and tables are created automatically on the first run. Leave this terminal running.

### 3. Set up and start the frontend

Open a **second terminal**:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DB_STORAGE` | `server/.env` | Path to the local SQLite database file |
| `PORT` | `server/.env` | Port the API runs on (default `3000`) |
| `JWT_SECRET` | `server/.env` and Render | Secret used to sign sign-in tokens. Use a different long random value in production. |
| `DATABASE_URL` | Render | PostgreSQL connection string. When set, the server uses PostgreSQL instead of SQLite. |
| `TZ` | Render | Set to `America/Los_Angeles` so job dates and the "job has started" check use local time |
| `VITE_API_URL` | Render (static site) | The backend address followed by `/api`. Defaults to `http://localhost:3000/api`. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Render (optional) | Turns on real text messages. Without them, texts are written to the server log instead. |

## Usage

### As a business owner

1. Sign up as **I own a business** and enter your business details.
2. Fill in the **Post a job** form. The job appears with a green **Open** stub, and workers who follow your business are notified.
3. As workers claim spots, they appear on the ticket as **Pending approval** and you get a notification.
4. Click **Approve** to confirm a worker and see their phone number, or **Decline** to give their spot to the next person on the waitlist.
5. When every spot is approved, the job is marked **Filled**.

### As a worker

1. Sign up as **I'm looking for work**.
2. Search for businesses and click **Follow** on the ones you want to hear from.
3. Click **Claim spot** on an open job. If every spot is taken, the button says **Join waitlist** and shows your place in line.
4. Watch the bell for updates: approved, declined, or moved up from the waitlist.
5. Click **Cancel** or **Leave waitlist** if you can't make it, any time before the job starts.

### Example: what happens when a worker is declined

A job needs 2 workers. Maria and James claim the spots, and Ana joins the waitlist.

| Action | Result |
|---|---|
| Owner approves Maria | Maria is **Approved** and gets a notification. The job is still **Pending Approval**. |
| Owner declines James | James is declined, and **Ana moves up** to Pending approval automatically. Both are notified. |
| Owner approves Ana | Every spot is approved, so the job is **Filled**. |

## Architecture

```mermaid
flowchart LR
    subgraph Client["React client (View)"]
        UI["Components<br/>AuthForm, PostJobForm, Joblist,<br/>JobCard, CompanySearch, NotificationBell"]
        API["services/api.js"]
        SOCK["services/socket.js"]
        UI --> API
        UI --> SOCK
    end

    subgraph Server["Express server"]
        R["Routes"] --> MW["Auth middleware<br/>requireAuth, requirePermission"]
        MW --> C["Controllers"]
        C --> S["Services + business rules"]
        S --> M["Sequelize models (Model)"]
        F["UserFactory<br/>(Factory pattern)"] -.-> MW
        S -- "notify after commit" --> E["jobEvents<br/>(Observer subject)"]
        E --> O1["ActivityLogger"]
        E --> O2["InAppNotifier"]
        E --> O3["SmsNotifier"]
        E --> O4["LiveUpdates"]
    end

    API -- "HTTP + token" --> R
    O4 -- "Socket.IO" --> SOCK
    M --> DB[("SQLite / PostgreSQL")]
```

QuickCrew uses a three-layer architecture organized with **Model-View-Controller (MVC)**, plus a **service layer** for business logic. The **Factory** and **Observer** patterns are explained in the next section.

```
QuickCrew/
├── client/                   # View: React frontend
│   └── src/
│       ├── components/       # AuthForm, PostJobForm, Joblist, JobCard, CompanySearch, NotificationBell
│       ├── services/         # api.js (requests), socket.js (live updates)
│       ├── utils/            # format.js: dates and times for job tickets
│       └── App.jsx
├── server/                   # Backend: Node.js + Express
│   ├── src/
│   │   ├── routes/           # Map URLs to controllers
│   │   ├── middleware/       # Check the sign-in token and permissions
│   │   ├── controllers/      # Controller: handle requests and responses
│   │   ├── services/         # Business logic and rules
│   │   ├── models/           # Model: Sequelize models and UserFactory
│   │   ├── events/           # Observer subject and observer registration
│   │   ├── notifications/    # Observers: logging, in-app, SMS, live updates
│   │   ├── sockets/          # Socket.IO setup
│   │   ├── utils/            # Shared error responses and ID checks
│   │   ├── config/           # Database and token settings
│   │   ├── __tests__/        # Jest tests
│   │   └── app.js
│   └── server.js
├── docs/                     # Debugging notes, test results, screenshots
└── .github/workflows/ci.yml  # CI pipeline
```

### Key technical decisions

**1. Locked transactions prevent double claims.**
Checking for an open spot and saving a claim are two separate steps. If two workers click at the same moment, both could see one spot left before either saves. Claims run inside a database transaction that locks the job, so the second request waits until the first finishes, then sees the job is full and joins the waitlist instead.

**2. Business rules are pure functions, separate from the database.**
Rules like `canClaimSpot`, `getNextInLine`, `getJobStatus` and `canCancelClaim` live in `claimRules.js` and only use plain data. They're easy to unit test without a database, and the services use them for every decision.

**3. One Claims table for spots and the waitlist.**
Each claim has a status: `pending`, `approved`, `waitlisted`, `declined` or `cancelled`. The time each claim was created sets the waitlist order, so moving someone up is a single status change.

**4. The backend always checks.**
The frontend hides buttons that don't apply, but the backend checks every request, because a page that hasn't refreshed can show a button that's out of date, and anyone can send requests without the app.

**5. Errors never crash the server.**
Every controller sends errors through one shared `sendError` function, so known problems return a clear message with the right status (400, 401, 403, 404, 409) and unexpected ones return a generic 500 while the details go to the server log. Unknown routes return a 404 and broken JSON returns a 400.

## Design Patterns

### Model-View-Controller (MVC)

| Part | Where | Job |
|---|---|---|
| **Model** | `server/src/models/` | Defines how jobs, claims, users, businesses, follows and notifications are stored |
| **View** | `client/src/components/` | Shows the data and sends user actions to the API |
| **Controller** | `server/src/controllers/` | Reads the request, calls a service, and sends the response |

Business rules sit in a **service layer** between the controllers and models, so controllers stay small and the rules can be tested on their own.

**Why:** Each part can change without breaking the others. The whole frontend was redesigned in Sprint 3 without touching a single line of the backend.

### Factory pattern

`UserFactory` (`server/src/models/UserFactory.js`) turns a stored user into the right kind of object:

```js
const user = UserFactory.create(storedUser);   // WorkerUser or OwnerUser
user.canClaimJobs();   // true for workers
user.canPostJobs();    // true for owners
```

Both classes inherit from `BaseUser`, where every permission defaults to `false`, so each user type only turns on what it's allowed to do. The `requirePermission` middleware uses these methods to protect routes, for example `requirePermission('canPostJobs')` on posting a job.

**Why:** The rest of the code asks *"can this user do this?"* instead of checking `role === 'owner'` all over the app. Adding a new user type, such as an admin, means adding one class to the factory.

### Observer pattern

When something happens to a job, the service announces it once, and every interested part of the app reacts on its own.

| Piece | File | Role |
|---|---|---|
| Subject | `events/EventSubject.js`, `events/jobEvents.js` | Keeps the list of observers and notifies them |
| Events | `JOB_POSTED`, `CLAIM_CREATED`, `CLAIM_REVIEWED`, `CLAIM_CANCELLED` | What can happen |
| Observers | `ActivityLogger`, `InAppNotifier`, `SmsNotifier`, `LiveUpdates` | Log it, save a notification, send a text, push a live update |
| Registration | `events/registerObservers.js` | Connects the observers when the app starts |

```js
await jobEvents.notify(EVENTS.CLAIM_REVIEWED, { job, claim });
```

Observers run with `Promise.allSettled`, so if one fails (for example, the text service is down), the others still run and the failure is logged. Events are announced only **after** the database transaction commits, so nobody is notified about a change that was rolled back.

**Why:** `claimService` doesn't need to know that texts, notifications or sockets exist. Live updates were added in Sprint 2 as one new observer, without changing any job or claim code.

## API Endpoints
 
All endpoints start with `/api`. Endpoints marked 🔒 need a sign-in token in the `Authorization: Bearer <token>` header.
 
| Method | Endpoint | Who | Purpose |
|---|---|---|---|
| `POST` | `/auth/signup` | Anyone | Create a worker or owner account |
| `POST` | `/auth/login` | Anyone | Sign in and get a token |
| `GET` | `/auth/me` 🔒 | Signed in | Get the current user |
| `GET` | `/jobs` | Anyone | List all jobs with their claims and spot summary |
| `GET` | `/jobs/mine` 🔒 | Owner | List your business's jobs, with phone numbers of approved workers |
| `POST` | `/jobs` 🔒 | Owner | Post a new job |
| `POST` | `/jobs/:id/claim` 🔒 | Worker | Claim a spot, or join the waitlist if the job is full |
| `PATCH` | `/claims/:id` 🔒 | Owner | Approve or decline a worker |
| `POST` | `/claims/:id/cancel` 🔒 | Worker | Cancel your claim or leave the waitlist |
| `GET` | `/businesses?search=` 🔒 | Signed in | Search businesses |
| `GET` | `/businesses/following` 🔒 | Worker | List the businesses you follow |
| `POST` | `/businesses/:id/follow` 🔒 | Worker | Follow a business |
| `DELETE` | `/businesses/:id/follow` 🔒 | Worker | Unfollow a business |
| `GET` | `/notifications` 🔒 | Signed in | List your notifications |
| `POST` | `/notifications/read` 🔒 | Signed in | Mark all your notifications as read |
 
**Error responses** always look like `{ "error": "message" }`, plus an `errors` list for invalid job data:
 
| Status | Meaning |
|---|---|
| 400 | Invalid data, invalid ID or broken JSON |
| 401 | Missing, invalid or expired token |
| 403 | Signed in, but this role can't do that |
| 404 | Job, claim or route not found |
| 409 | Conflict, such as claiming the same job twice |
| 500 | Unexpected server error (details are only in the server log) |

## Testing

Every feature was built with **test-driven development**: failing tests were written and pushed first, then the code was written to make them pass.

```bash
cd server
npm test                 # run all tests
npm run test:coverage    # run all tests and create a coverage report
```

| Type | What it covers |
|---|---|
| **Unit tests** | Job validation, claim and waitlist rules, job status, cancel rules, Factory permissions, the Observer subject and each observer |
| **Integration tests** | Real HTTP requests against the API with an in-memory database: accounts, posting, claiming, approving, cancelling, following and notifications |
| **Error handling tests** | Unknown routes, broken JSON, invalid IDs, missing, fake, expired and forged tokens, and unexpected server errors in every controller |
| **Socket tests** | A signed-in user joins their own live-update room, and a bad token doesn't |

**Results:** 22 test suites, 175+ tests passing, with **97% line coverage** and **88% branch coverage**.

![Coverage report](docs/screenshots/coverage.png)

The app was also tested by hand on the live site, with an owner and workers signed in at the same time in separate browsers.

- [Full test results](docs/TESTING.md): every manual test with its result
- [Debugging notes](docs/DEBUGGING.md): real bugs found during development, how they were tracked down, and how they were fixed

## CI/CD Pipeline

Every pull request to `main` runs two checks in GitHub Actions (`.github/workflows/ci.yml`):

| Check | What it does |
|---|---|
| **Backend tests** | Installs the server and runs every Jest test |
| **Frontend build** | Installs the client and runs `npm run build` |

A branch ruleset makes both checks required, so a pull request **can't be merged until they pass**. Render is set to deploy **only after CI checks pass** on `main`, so broken code never reaches the live app.

![CI history](docs/screenshots/ci-history.png)

The failed runs above include the TDD "failing tests first" commits, and two real bugs that CI caught before they reached the live app.

### Example: CI catching a real bug

CI runs on Linux, where file names are case-sensitive. `registerObservers.js` required `'../notifications/SmsSender'`, but the file is `smsSender.js`. It worked on Windows but failed in CI (2 of 4 checks), which blocked the merge. After the file name fix, all 4 checks passed and the pull request could be merged.

![Failed backend tests](docs/screenshots/ci-failed.png)

![Fixed and passing](docs/screenshots/ci-passed.png)

| Required checks | Deploy after checks pass |
|---|---|
| ![Ruleset](docs/screenshots/ruleset.png) | ![Render auto-deploy](docs/screenshots/render-autodeploy.png) |

## Troubleshooting

| Problem | Fix |
|---|---|
| The live app takes a long time to load | Render's free plan puts the server to sleep. Wait up to a minute for the first request. |
| "Could not load jobs. Is the server running?" | Start the backend: `cd server` then `npm start`. |
| `npm start` crashes with `SequelizeForeignKeyConstraintError` or `no such column` | The local database is out of date after a model change. Stop the server, delete `server/database.sqlite`, and start it again. This removes your local test data. |
| Works on Windows but fails in CI with `Cannot find module` | A file name's capital letters don't match the import. CI runs on Linux, which is case-sensitive. |
| `npm test` says `Could not read package.json` | Run it from the `server` folder, not the project root. |
| `npm start` says `Missing script: "start"` in `client` | The frontend uses `npm run dev`. |
| `Error: listen EADDRINUSE: address already in use :::3000` | The server is already running in another terminal. Stop it with **Ctrl + C**, or change `PORT` in `.env`. |
| Every request says the token is invalid after deploying | `JWT_SECRET` changed, so old tokens no longer work. Sign out and sign in again. |
| Job dates or the "job has started" check are off by hours on Render | Set `TZ=America/Los_Angeles` in Render's environment variables. |
| Backend changes don't show up | `npm start` doesn't reload on its own. Stop the server and start it again. |

## Known Limitations

- **Text messages are logged, not sent.** Twilio's trial account can't send texts without a paid number. The SMS observer is fully built and tested with a fake Twilio. Adding the three Twilio environment variables turns real texts on with no code change. In-app notifications and live updates work either way.
- **Basic account security only.** Passwords are hashed and tokens expire after 7 days, but there's no password reset, email verification or limit on sign-in attempts. The token is stored in the browser's local storage.
- **Owners can't edit or delete a job** after posting it.
- **Cancelling locks at the start time.** Workers can't cancel after a job starts, but there's no earlier cutoff (like 24 hours before).
- **Postgres-only code paths** (the production database connection) are only tested on Render, not in the automated tests.
- **Process note:** the waitlist feature (FP-10) was committed directly to `main` instead of through a pull request. Branch protection was added afterward, and every change since has gone through a pull request with required CI checks.

## Future Enhancements

- Real text messages with a paid Twilio number, and a setting for each user to choose texts, in-app or both
- Owners editing, cancelling and reposting jobs
- Ratings after a job, so owners can see a worker's history
- A cancellation cutoff, such as no cancelling within 12 hours of the start time
- Password reset, email verification and limits on sign-in attempts
- A map and distance filter for jobs near the worker