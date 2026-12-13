# Debugging Notes

Real problems I ran into while building QuickCrew, how I tracked each one down, and what I changed.

## How I debug

| Tool | What I use it for |
|---|---|
| Jest (`npm test`) | Most bugs showed up first as a failing test with an expected vs. received value |
| GitHub Actions logs | Errors that only happen on Linux, not on my Windows machine |
| Stack traces | The `at file.js:line` lines point to where the error started, not just where it crashed |
| `Invoke-RestMethod` (PowerShell) | Calling the API directly to see if a bug is in the backend or the frontend |
| Browser DevTools | Console errors, the Network tab for failed requests, and the phone-size view for layout bugs |
| Render logs | Errors that only happen on the live app |

## Bugs

### 1. An import worked on Windows but failed in CI

**Problem:** After adding notifications, every test passed on my computer, but the Backend tests check failed in GitHub Actions with `Cannot find module '../notifications/SmsSender'`.

**How I found it:** The CI log showed the exact `require` line. The file is named `smsSender.js` (lowercase s). Windows ignores capitalization in file names, but CI runs on Linux, which doesn't.

**Fix:** Changed the import to `require('../notifications/smsSender')`.

**Lesson:** Match file names exactly, including capitals. CI catching this before merging kept it from breaking the live server on Render, which also runs Linux.

### 2. Renaming a component file broke the frontend build

**Problem:** After renaming `JobList.jsx`, the app still worked locally, but `npm run build` failed in CI because it couldn't find the component.

**How I found it:** Same cause as bug 1. Git on Windows didn't record the capitalization change, so the file name in the repo and the import in `App.jsx` didn't match.

**Fix:** Kept the file as `Joblist.jsx` and made the import in `App.jsx` match it exactly: `import JobList from './components/Joblist'`.

**Lesson:** Run `npm run build` before pushing frontend changes, since that's the same check CI runs.

### 3. The server crashed on start after a model change

**Problem:** After adding new models in Sprint 2, `npm start` crashed with `SequelizeForeignKeyConstraintError`.

**How I found it:** The stack trace pointed to `sequelize.sync({ alter: true })`. SQLite can't change tables that have foreign keys, so Sequelize rebuilt the tables and broke the links between them.

**Fix:** `alter` now only runs on PostgreSQL (Render), where it works safely. Locally, I delete `server/database.sqlite` after a model change and the server creates fresh tables.

**Lesson:** The same Sequelize option behaves differently on different databases.

### 4. A typo caused a 500 error when loading jobs

**Problem:** Loading the job list returned `500 Something went wrong`.

**How I found it:** The server terminal showed a database error about a column named `createAt`, which doesn't exist.

**Fix:** Changed `createAt` to `createdAt` in the order clause.

**Lesson:** A 500 tells the user something broke without exposing details. The real error is in the server log, so check there first.

### 5. A route crashed the server after renaming a function

**Problem:** After renaming the controller function `patchClaim` to `handleReviewClaim`, the server wouldn't start. Express said the route expected a callback function but got `undefined`.

**How I found it:** The stack trace pointed to the claim routes file, which still imported the old name.

**Fix:** Updated the import and the route to use `handleReviewClaim`.

**Lesson:** When renaming an exported function, search the whole project (Ctrl+Shift+F) for the old name.

### 6. The same function declared twice

**Problem:** During cleanup, 6 test files failed with `Identifier 'sendError' has already been declared`.

**How I found it:** I had added `const { sendError } = require('../utils/sendError')` to `jobController.js` but hadn't deleted the old copy of the function below it.

**Fix:** Deleted the copy, so every controller now uses the one shared `sendError`.

**Lesson:** One syntax error in a shared file fails every test that loads it, so many failures can have one cause.

### 7. node_modules was committed to GitHub

**Problem:** A commit included thousands of files from `node_modules`.

**Fix:** Added `node_modules/` to `.gitignore` and removed the folder from Git without deleting it locally: `git rm -r --cached node_modules`.

**Lesson:** Set up `.gitignore` before the first commit.

### 8. Job dates showed one day early

**Problem:** A job on January 15 showed January 14 on its ticket.

**How I found it:** `new Date("2026-01-15")` reads the date as midnight UTC, which is the evening before in Pacific time.

**Fix:** `getDateParts` in `client/src/utils/format.js` builds the date from its year, month and day, so no time zone is applied.

**Lesson:** Dates without a time need special care in JavaScript.

### 9. The notification panel went off screen on phones

**Problem:** On a narrow screen, the start of each notification was cut off.

**How I found it:** Using the phone view in DevTools. The panel was lined up with the bell's right edge, but the Sign out link sits to the right of the bell, so the panel spilled past the left edge of the screen.

**Fix:** On screens under 600px, the panel is fixed to both sides of the screen instead of hanging off the bell.

### 10. Twilio text messages couldn't be sent

**Problem:** Twilio's trial account couldn't send texts without a paid phone number and a compliance profile.

**Fix:** `smsSender.js` checks for Twilio settings. Without them, texts are logged in the server console instead of sent, and in-app notifications still work. Adding the three Twilio environment variables on Render turns real texts on with no code change.

**Lesson:** Make outside services optional, so the app still works when one isn't available.

## Problems prevented on purpose

**Two workers claiming the last spot at the same time:** Claims run inside a locked database transaction, so the second request waits and then sees the spot is taken.

**A failing observer stopping the others:** `EventSubject` uses `Promise.allSettled`, so if the text service fails, in-app notifications and live updates still go out. The failure is logged instead.

**Following the same business twice:** A unique index on `workerId` + `businessId` makes the database refuse duplicates, even if two requests arrive at once.