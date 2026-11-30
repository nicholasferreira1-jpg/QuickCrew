# QuickCrew
QuickCrew connects small businesses with local workers for short-notice jobs. Owners post a job, workers claim spots first-come, first-served, and when a job is full, workers can join a waitlist, and if the owners declines someone, the worker on top of the waitlist moves up to the spot automatically.

**  **: _ _ 

## Table of Contents

- The Problem
- Features
- Screenshots
- Tech Stack
- Getting Started
- API Endpoints
- Architecture
- testing
- Known limitations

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


## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `DB_STORAGE` | `server/.env` | Path to the local SQLite database file |
| `PORT` | `server/.env` | Port the API runs on (default `3000`) |
| `DATABASE_URL` | Hosting platform | PostgreSQL connection string. When set, the server uses PostgreSQL instead of SQLite. |
| `VITE_API_URL` | Hosting platform | The deployed API address, such as `https://your-api.onrender.com/api`. Defaults to `http://localhost:3000/api`. |
 

## API Endpoints
 
| Method | Endpoint | Purpose | Success | Errors |
|---|---|---|---|---|
| `GET` | `/api/jobs` | List all jobs with their claims and spot summary | 200 | 500 |
| `POST` | `/api/jobs` | Post a new job | 201 | 400 invalid data |
| `POST` | `/api/jobs/:id/claim` | Claim a spot, or join the waitlist if the job is full | 201 | 400 no name, 404 job not found, 409 already claimed |
| `PATCH` | `/api/claims/:id` | Approve or decline a workerv | 200 | 400 invalid action, 404 claim not found, 409 already reviewed or waitlisted |


## Architecture
 
![Architecture diagram](docs/architecture.png)
 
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
