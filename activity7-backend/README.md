# Activity 7 — Backend Development

## Run on Windows
1. Install the current Node.js LTS release from https://nodejs.org/.
2. Extract this folder, then open PowerShell or Command Prompt inside `activity7-backend`.
3. Run `npm install` (first run may take a few minutes).
4. Run `npm start`.
5. Open http://localhost:3000/ and http://localhost:3000/health.

SQLite file `records.db` is created automatically and seeded with eight fictional records on first launch. It remains after server restarts. Do not delete it if you want to keep your records.

## Test API
Use Postman or another API client. For POST/PUT select raw JSON and `Content-Type: application/json`.

Example body:
```json
{
  "title": "Broken classroom light",
  "category": "Electrical",
  "description": "The light in Room B12 does not switch on.",
  "status": "Pending"
}
```

Test in order: GET `/health`; GET `/api/records`; POST `/api/records`; copy returned `id`; GET `/api/records/{id}`; PUT `/api/records/{id}` with all four fields; DELETE `/api/records/{id}`; then GET the deleted id (expected 404).

## Important hosting note
This package is runnable locally with SQLite. The assignment's Render deployment instructions mention PostgreSQL (`pg`) and hosted persistent storage; SQLite files on a Render service are not persistent across service replacement/redeploy. For a reliable hosted submission, use a PostgreSQL database and adapt `db.js` to `pg`, then set `DATABASE_URL` in Render. Do not submit a made-up live URL.
