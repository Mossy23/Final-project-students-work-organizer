# Main workflow: creating an assignment

1. The student fills out the assignment form in `client/src/App.vue`.
2. Vue's `saveAssignment()` sends a `POST` request to `/api/assignments` with JSON.
3. Vite forwards `/api` requests to the Express server on port 3001.
4. Express validates the submitted fields in `server/src/index.js`.
5. The API inserts the assignment into the SQLite `assignments` table using a parameterized SQL statement.
6. Express returns the saved row as JSON.
7. Vue reloads the assignment list from `GET /api/assignments` and displays the new item.

The SQLite database file is stored in `server/data/` by default. It is intentionally ignored by Git; the schema and seed script are committed instead.
