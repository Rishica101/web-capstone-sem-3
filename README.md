# FindIt Campus Lost and Found

FindIt is a MERN capstone project for reporting lost and found campus items, searching listings, reviewing claims, and suggesting likely matches.

## Features

- Register and log in with bcrypt password hashing, short-lived JWT access tokens, and rotating refresh tokens in an HttpOnly cookie.
- Roles: `user` and `admin`. Public registration creates regular users; admins can remove fake or inappropriate listings.
- Create lost/found listings with category, place, date, description, and optional photo URL. Found listings can include a suggested pickup/return place.
- Browse and filter listings by type, category, place, date range, and keywords.
- Submit one claim per found listing. The listing owner can approve or reject it.
- After approval, the claimant's dashboard shows the owner's email and suggested pickup place, if provided.
- Possible matches for a lost listing use the same category, at least one shared title keyword, and dates within seven days.
- In-app dashboard badge for pending claims and possible lost-item matches. It refreshes about every 30 seconds while signed in; the app does not send email/SMS notifications.
- Admin moderation, Mongoose validation, indexes, relationships, aggregation statistics, and centralized error handling.

## Requirements

- Node.js 18 or later
- MongoDB running locally or a MongoDB Atlas database
- npm

## Start locally

Open two terminals at the project root.

### Backend terminal

```powershell
cd backend
npm install
Copy-Item .env.example .env
```

Edit `backend/.env`. For a local MongoDB service, use:

```env
MONGO_URI=mongodb://127.0.0.1:27017/findit
CLIENT_URL=http://localhost:5173
```

Replace `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` with long, different random values. Start the API:

```powershell
npm run dev
```

The API listens on `http://localhost:5000`. Health check: `http://localhost:5000/api/health`.

### Frontend terminal

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`. Keep both terminals open while using the app. If an `.env` already exists, do not overwrite it; confirm its values instead.

## Create an admin account

Register normally in the website. Public registration intentionally cannot assign the admin role. In MongoDB Compass, open database `findit`, collection `users`, find the account, and change its `role` field from `user` to `admin`. Sign out and sign back in so the new role is included in a fresh access token. Never add a public admin-registration option.

## API documentation

Base URL: `http://localhost:5000/api`. Protected requests use `Authorization: Bearer <accessToken>`. The refresh token is an HttpOnly cookie.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| GET | `/health` | Public | API health |
| POST | `/auth/register` | Public | Register user |
| POST | `/auth/login` | Public | Login; returns access token |
| POST | `/auth/refresh` | Refresh cookie | Rotate refresh token and get a new access token |
| POST | `/auth/logout` | Public | Revoke refresh token and clear cookie |
| GET | `/auth/me` | Signed in | Current account |
| GET | `/items` | Public | Browse/filter; query: `type`, `category`, `place`, `from`, `to`, `q`, `page`, `limit` |
| GET | `/items/stats` | Public | Aggregated open listing counts by type/category |
| GET | `/items/mine` | Signed in | Current user's listings |
| POST | `/items` | Signed in | Create lost/found listing |
| GET | `/items/:id` | Public | Listing details |
| PATCH | `/items/:id` | Owner | Edit own listing |
| DELETE | `/items/:id` | Owner | Delete own listing and its claims |
| GET | `/items/:id/matches` | Public | Possible found-item matches for a lost item |
| POST | `/items/:id/claims` | Signed in | Submit a claim for an open found listing |
| GET | `/claims/mine` | Signed in | Claims submitted by current user; approved claims include handover details |
| GET | `/claims/for-my-items` | Signed in | Claims on current user's listings |
| PATCH | `/claims/:claimId` | Item owner | Approve/reject a pending claim |
| GET | `/admin/items` | Admin | List all listings for moderation |
| DELETE | `/admin/items/:id` | Admin | Remove listing and claims |

### Example request bodies

Register:

```json
{ "name": "Asha Student", "email": "asha@example.com", "password": "choose-a-long-password" }
```

Create item:

```json
{
  "title": "Blue water bottle",
  "description": "Blue steel bottle with a small sticker on the lid.",
  "type": "found",
  "category": "Bottle",
  "place": "Main library",
  "itemDate": "2026-11-29",
  "photoUrl": "",
  "handoverPlace": "Campus security desk"
}
```

Claim:

```json
{ "message": "I can identify the initials engraved on the bottom." }
```

Decide claim:

```json
{ "status": "approved" }
```

## Postman

The collection now runs as an ordered workflow covering authentication, listing/filter/stat endpoints, possible matches, claim submission and approval, handover details, regular-user admin denial, and test-listing cleanup. Import `postman/FindIt.postman_collection.json` and `postman/FindIt.local.postman_environment.json`, select `FindIt Local`, and use unique `ownerEmail` and `claimantEmail` values for each run. Keep the cookie jar enabled for refresh/logout. The run creates synthetic accounts and removes the synthetic listings and claim; remove the two test accounts from MongoDB afterward if needed. The successful Newman JUnit report from 2026-11-29 is `docs/Postman-run-report.xml` (24 requests, 45 assertions passed).
## Database schema

See [the ER diagram](docs/ERD.md) and [schema notes](docs/schema.md).

- `User` owns many `Item` records.
- `Claim` references one `Item` and the requesting `User`.
- One user can claim a specific item once; a compound unique index enforces this.

## Screenshots

Six screenshots of the local app are included in `docs/screenshots/`: home/browse, login, registration, new listing form, a demo found-item detail, and the browse view supplied by the student. The synthetic test records used in the demo were removed after capture. Separate workflow screenshots for possible matches, the owner's pending-claim inbox, and approved claimant handover remain to be added if required by the instructor. See `docs/screenshots/README.md`.
## GitHub and deployment hand-in

Create or use a Git repository rooted at this project folder, review `git status` before staging, and commit logical changes regularly. Do not commit `.env`, `node_modules`, or `dist`. Create a GitHub repository under your account and push only this project after reviewing the files. Deploy the frontend and API to services approved by your instructor, configure the production environment variables and allowed frontend origin, then put the deployed frontend/API URLs below. Do not use the example local URLs as deployment links.

- Frontend URL: _add after deployment_
- Backend URL: _add after deployment_
- Demo recording URL (if used instead of deployment): _add after recording_

## Security and handover notes

- Keep secrets in `backend/.env`; never commit it. `frontend/.env` contains only the API base URL and should also stay out of Git.
- In production use HTTPS and set `COOKIE_SECURE=true`; configure `CLIENT_URL` to the exact deployed frontend origin.
- The listing `place` is where the item was reported lost/found. `handoverPlace` is a suggested return location and is visible to the claimant only after approval.
- The app does not itself confirm physical collection. The two users arrange the time and handover directly.





