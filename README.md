# QuickCrew
QuickCrew connects small businesses with local workers for short-notice jobs. Owners post a job, workers claim spots first-come, first-served, and when a job is full, workers can join a waitlist, and if the owners declines someone, the worker on top of the waitlist moves up to the spot automatically.

**QuickCrew**: _https://quickcrew-9c5r.onrender.com_ 

## Table of Contents

- [The Problem](#the-problem)
- [Features](#features)
- [Screenshots](#screenshots)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [API Endpoints](#api-endpoints)
- [Architecture](#architecture)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Known limitations](#known-limitations)
- [Future Enhancements](#future-enhancements)

## The Problem

Small businesses like moving companies often handle most of their work with a small team, but their workload isn't steady. When two jobs land on the same day, the owner needs extra help for just that day. Today, that usually means texting several people one by one and hoping someone answers. Sometimes nobody replies in time, and sometimes several people say yes and the owner has to turn people away.
 
QuickCrew replaces that chain of texts with one job post. Spots go to workers in the order they respond, a spot can never be given to two people, and the owner still decides who they trust on the job.

## Features
This MVP covers the five Sprint 1 user stories:

| Story | What it does |
|---|---|
| **Post a job** | Owners post a job with a date, start time, hours, location, pay and number of workers needed. Invalid data is rejected with clear messages. |
| **Claim a spot** | Workers claim an open spot. A spot can never be claimed twice, even if two workers click at the same moment. |
| **Join a waitlist** | When every spot is held, new workers join a waitlist and see their place in line. |
| **Approve or decline a worker** | Owners approve or decline workers holding a spot. Declining automatically moves the first waitlisted worker into the open spot. |
| **See job status** | Each job shows **Open**, **Pending Approval** or **Filled**, with a count of approved, pending, open and waitlisted spots. |

A **Viewing as** switch shows either the **Worker** view (claim spots, join waitlists) or the **Business Owner** view (post jobs, approve or decline workers).


## Screenshots

 
| Business Owner view | Worker view |
|---|---|
| ![Owner view](docs/screenshots/owner-view.png) | ![Worker view](docs/screenshots/worker-view.png) |
 
| Joining the waitlist | Validation errors |
|---|---|
| ![Waitlist](docs/screenshots/waitlist.png) | ![Validation errors](docs/screenshots/validation-errors.png) |


## Tech Stack
| Layer | Technology | Why |
|---|---|---|
| Frontend | **React** (built with **Vite**) | Job cards update whenever claims change, which React handles automatically. Vite sets up and builds the project quickly. |
| Backend | **Node.js** + **Express** | One language (JavaScript) across the whole app, and Express makes it simple to build API routes. |
| Database | **SQLite** (local) / **PostgreSQL** (deployed), with **Sequelize** | Sequelize lets the same code run on SQLite during development and PostgreSQL in production. Both support the transactions that prevent double-claims. |
| Testing | **Jest** | Unit tests for the business logic. |
| CI | **GitHub Actions** | Runs the tests on every push and pull request. |


## Getting Started
 
### Prerequisites
 
- [Node.js](https://nodejs.org/) version 18 or newer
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
```
 
Start the server:
 
```bash
npm start
```
 
You should see `QuickCrew server running on http://localhost:3000`. The database file and tables are created automatically on the first run.
 
Leave this terminal running.
 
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
| `DATABASE_URL` | Hosting platform | PostgreSQL connection string. When set, the server uses PostgreSQL instead of SQLite. |
| `VITE_API_URL` | Hosting platform | The deployed API address, such as `https://quickcrew-y9ia.onrender.com`. Defaults to `http://localhost:3000/api`. |
 

## Usage

### As a business owner

1. Set **Viewing as** to **Business Owner**.
2. Fill in the **Post a Job** form and click **Post Job**. The job appears with the status **Open**.
3. As workers claim spots, they appear on the job card with **Pending approval**.
4. Click **Approve** to confirm a worker, or **Decline** to give their spot to the next person on the waitlist.
5. When every spot is approved, the job is marked **Filled**.

### As a worker

1. Set **Viewing as** to **Worker**.
2. Type your name in **Claiming as**.
3. Click **Claim Spot** on an open job.
4. If every spot is taken, the button changes to **Join Waitlist**. Click it to see your place in line, such as "You're #2 on the waitlist."

### Example: what happens when a worker is declined

A job needs 2 workers. Maria and James claim the spots, and Ana joins the waitlist.

| Action | Result |
|---|---|
| Owner approves Maria | Maria is **Approved**. The job is still **Pending Approval**. |
| Owner declines James | James is declined, and **Ana moves up** to Pending approval automatically. |
| Owner approves Ana | Every spot is approved, so the job is **Filled**. |

## API Endpoints
 
| Method | Endpoint | Purpose | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/jobs` | List all jobs with their claims and spot summary | 200 | 500 |
| `POST` | `/api/jobs` | Post a new job | 201 | 400 invalid data |
| `POST` | `/api/jobs/:id/claim` | Claim a spot, or join the waitlist if the job is full | 201 | 400 no name, 404 job not found, 409 already claimed |
| `PATCH` | `/api/claims/:id` | Approve or decline a workerv | 200 | 400 invalid action, 404 claim not found, 409 already reviewed or waitlisted |


## Architecture
 
![Architecture diagram](docs/architecture/architecture.png)
 
QuickCrew uses a three-layer architecture organized with the **Model-View-Controller (MVC)** pattern, plus a **service layer** for business logic.
 
```
quickcrew/
├── client/                  # View: React frontend
│   └── src/
│       ├── components/      # PostJobForm,JobList, JobCard
│       ├── services/        # api.js: requests to the backend
│       └── App.jsx
├── server/                  # Backend: Node.js + Express
│   ├── src/
│   │   ├── routes/          # Map URLs to controllers
│   │   ├── controllers/     # Controller: handle requests and responses
│   │   ├── services/        # Business logic and rules
│   │   ├── models/          # Model: Sequelize models (Job, Claim)
│   │   ├── config/          # Database connection
│   │   └── app.js
│   └── server.js
└── docs/                    # Diagrams and screenshots
```
 
### Key technical decisions
 
**1. Locked transactions prevent double-claims.**
Checking for an open spot and saving a claim are two separate steps. If two workers click at the same moment, both could see one spot left before either saves. Claims run inside a database transaction that locks the job, so the second request waits until the first one finishes, then sees the job is full and joins the waitlist instead. 
 
**2. Business rules are pure functions, separate from the database.**
Rules like `canClaimSpot`, `getClaimStatus`, `getNextInLine` and `getJobStatus` live in `claimRules.js` and only use plain data. This makes them easy to unit test without a database, and the services use them for every decision.
 
**3. One Claims table for spots and the waitlist.**
Each claim has a status: `pending`, `approved`, `declined` or `waitlisted`. The time each claim was created sets the waitlist order. This keeps the data simple and makes moving someone up from the waitlist a single status change.
 
**4. The backend always checks.**
The frontend hides buttons that don't apply, such as **Claim Spot** on a full job. The backend still checks every request, because a page that hasn't refreshed can show a button that's out of date.


## Testing
 
QuickCrew uses **Jest** for unit tests. Tests were written before the code they check (test-driven development): each feature started with failing tests, then the code was written to make them pass.
 
### What's tested
 
The tests focus on the business logic that decides how jobs and claims behave.
 
| Test file | What it checks |
|---|---|
| `jobValidator.test.js` | Valid jobs pass; missing fields, past dates, 0 or decimal spots, and negative or zero pay or hours are rejected |
| `claimRules.test.js` | Claiming a spot, joining the waitlist when full, blocking duplicate claims and empty names, waitlist order, and which claims an owner can approve or decline |
| `jobStatus.test.js` | Open, Pending Approval and Filled statuses, and the spot summary counts |

### Tested manually
 
Database and API behavior was tested by hand, including:
 
- Two browser windows claiming the last spot: one worker gets the spot, the other joins the waitlist
- Declining a worker with a waitlist (the next worker moves up) and without one (the job reopens)
- Approving the same worker twice, and trying to approve a waitlisted worker
- Error messages for invalid job data, a missing worker name, and a stopped backend

## Troubleshooting
 
| Problem | Fix |
|---|---|
| `Cannot GET /` at `localhost:3000` | The API has no home page. Open **http://localhost:3000/api/jobs** instead. |
| "Could not load jobs. Is the server running?" | Start the backend: `cd server` then `npm start`. |
| `npm test` says `Could not read package.json` | Run it from the `server` folder, not the project root. |
| `npm start` says `Missing script: "start"` in `client` | The frontend uses `npm run dev`. |
| `Error: listen EADDRINUSE: address already in use :::3000` | The server is already running in another terminal. Stop it with **Ctrl + C**, or change `PORT` in `.env`. |
| `SQLITE_ERROR: no such column` or old data looks wrong | The local database is out of date. Stop the server, delete `server/database.sqlite`, and start it again. This removes your local test data. |
| `Cannot find module '...'` | A `require` path doesn't match the file's location or name. Check spelling, capital letters and the number of `../`. |
| Changes to the backend don't show up | `npm start` doesn't reload on its own. Stop the server and start it again. |
 
## Known Limitations
 
This is an MVP, so some features are simplified on purpose:
 
- **No sign-in yet.** The **Viewing as** switch stands in for accounts, so anyone can switch to the owner view and approve or decline workers.
- **Workers type their name to claim.** Anyone could enter someone else's name, and two different people with the same name are treated as one.
- **No contact information.** Approving a worker doesn't share their phone number yet, because worker profiles aren't built.
- **No notifications.** Workers and owners have to check the app to see new jobs and changes.
- **Pages don't update live.** Job cards refresh after your own actions, but you need to reload to see what others did.
- **Approved workers can't cancel.** Once approved, a worker keeps the spot.
---
 
## Future Enhancements
 
### Sprint 2: Feature Development
 
- **Worker and business profiles** with sign-up and sign-in, replacing the role switch and the name box
- **Follow companies**, so workers only hear about jobs from businesses they choose
- **Text notifications** through the Twilio SMS API when a followed company posts a job, and when a worker is approved, declined or moves up from the waitlist
- **Live updates** with Socket.IO, so job cards change without reloading
- **Cancel an approved job**, passing the spot to the next worker on the waitlist
- **Sharing contact information** with the owner after approval
### Sprint 3: Testing and Deployment
 
- More tests, including tests for the API endpoints
- Security checks such as password hashing and role-based access
- Final production deployment
