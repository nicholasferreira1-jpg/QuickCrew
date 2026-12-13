# Testing

QuickCrew is tested three ways: automated unit and integration tests, a CI pipeline that runs them on every pull request, and manual testing on the live app.

## Automated tests

Run them from the `server` folder:

```
npm test                # run all tests
npm run test:coverage   # run all tests and create a coverage report in server/coverage
```

| Type | What it covers | Examples |
|---|---|---|
| Unit tests | Business rules with no database | Job validation, claim and waitlist rules, job status, Factory permissions, Observer notify |
| Integration tests | Real HTTP requests against the API with an in-memory SQLite database | Sign up and sign in, posting jobs, claiming, approving, cancelling, following, notifications |
| Error handling tests | Requests that should fail cleanly | Unknown routes, broken JSON, invalid IDs, missing, fake, expired and forged tokens, unexpected server errors |
| Socket tests | Live updates | A signed-in user joins their own room, a bad token doesn't |

**Result:** 22 test suites, 175+ tests, all passing.

**Coverage:** 97% of lines, 88% of branches.

![Coverage report](screenshots/coverage.png)

What isn't covered, on purpose:
- The PostgreSQL branch in `config/database.js`, which only runs on Render
- The 500 fallback in the global error handler, which only runs when something unexpected breaks inside Express
- A few rare race-condition branches in `claimService.js`

## Manual testing on the live app

Tested on the deployed app with two browsers side by side (a normal window and a private window) so an owner and a worker were signed in at the same time.

Accounts used: Owner A (Fast Movers), Owner B (Green Lawn Co), Worker 1, Worker 2 and Worker 3.

### 1. Sign up and sign in

| Test | Expected | Result |
|---|---|---|
| Sign up as a worker | Lands on the job list | Pass |
| Sign up as an owner with business details | Lands on "Your jobs" | Pass |
| Sign up with an email that's already used | Error message, no crash | Pass |
| Sign up with an empty field | Error message | Pass |
| Sign in with the wrong password | Error that doesn't say which part was wrong | Pass |
| Sign in with an email that doesn't exist | Same error message as the wrong password | Pass |
| Refresh while signed in | Still signed in | Pass |
| Sign out, then refresh | Still signed out | Pass |

### 2. Posting a job

| Test | Expected | Result |
|---|---|---|
| Post a valid job | Shows right away with a green Open stub | |
| Empty title | "Missing required field (Title)" | Pass |
| Date in the past | "Invalid Date." | Pass |
| Spots needed = 0 or 1.5 | Error message | Pass |
| Pay or hours = 0 | Error message | Pass |
| No description | Posts fine (optional) | Pass |
| Date and time on the ticket | Right day (not one day early), time like 9:00 AM | Pass |
| Signed in as a worker | No Post a Job form | Pass |

### 3. Claiming and the waitlist (job with 2 spots)

| Test | Expected | Result |
|---|---|---|
| Worker 1 claims | Success message, button changes to Cancel | Pass |
| Owner's view | Worker 1 shows Pending approval, stub turns yellow | Pass |
| Worker 1 tries to claim again | Not possible | Pass |
| Worker 2 claims | Both spots taken | Pass |
| Worker 3 | Sees Join waitlist, then waitlist position #1 | Pass |
| Signed in as an owner | No claim button | Pass |

### 4. Approving and declining

| Test | Expected | Result |
|---|---|---|
| Approve Worker 1 | Approved, slot turns green with a check | Pass |
| Worker's phone number | Shown to the owner only after approval | Pass |
| Approve Worker 2 | Job turns Filled (dark stub) | Pass |
| Decline a worker with someone waiting | First worker on the waitlist moves into the spot | Pass |

### 5. Cancelling

| Test | Expected | Result |
|---|---|---|
| Cancel a pending claim | Spot opens, job goes back to Open | Pass |
| Cancel an approved claim | Job is no longer Filled | Pass |
| Leave the waitlist | Removed from the waitlist | Pass |
| Cancel, then claim the same job again | Works | Pass |
| Cancel after the job's start time | "This job has already started." | Pass |

### 6. Following companies

| Test | Expected | Result |
|---|---|---|
| Search "Fast" | Fast Movers shows up | Pass |
| Search for a name that doesn't exist | Empty message, no crash | Pass |
| Follow | Button changes to Unfollow, business shows in the following list | Pass |
| Double-click Follow quickly | No duplicate, no crash | Pass |
| Unfollow | Removed from the list | Pass |

### 7. Notifications and live updates

| Test | Expected | Result |
|---|---|---|
| Followed business posts a job | Worker's bell shows a badge without refreshing | Pass |
| Worker who doesn't follow | No notification | Pass |
| Worker claims | Owner gets a notification | Pass |
| Owner approves or declines | Worker gets a notification | Pass |
| Open the bell | Notifications marked read, badge goes away | Pass |
| Claim in one window | Job list updates in the other window without refreshing | Pass |

### 8. Edge cases

| Test | Expected | Result |
|---|---|---|
| Two workers claim the last spot at the same time | Only one gets it | Pass |
| Server down while claiming | Error message, page doesn't go blank | Pass |
| Very long title or description | Text wraps, layout doesn't break | Pass |
| Job with 10 spots | Slot squares wrap neatly | Pass |
| Delete the saved token and refresh | Signed out cleanly | Pass |

### 9. Layout and accessibility

| Test | Expected | Result |
|---|---|---|
| Phone size (DevTools device view) | Everything fits, no sideways scrolling | Pass |
| Notification panel on a phone | Stays on screen | Pass |
| Tab through the page | Every button shows a focus outline | Pass |
| Browser console | No red errors | Pass |
