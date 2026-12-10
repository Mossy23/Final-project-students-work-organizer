# Student Work Organizer

A full-stack assignment tracker for college students. The dashboard lets students add, view, edit, delete, and complete assignments while keeping class names, due dates, and descriptions organized in one place.

## Features

- Add assignments with a title, class, due date, description, and completion status
- Edit or delete an assignment
- Mark assignments complete or move them back to incomplete
- Filter assignments by class and completion status
- Sort assignments by due date or class
- Store data in SQLite so assignments remain after a page reload or server restart
- Responsive Vue dashboard

## Tech stack

- Front end: Vue 3 and Vite
- API: Node.js and Express
- Database: SQLite using `better-sqlite3`

## Requirements

- Node.js 20 or newer
- npm

## Setup from a fresh clone

1. Clone the repository:

   ```bash
   git clone https://github.com/YOUR-USERNAME/student-work-organizer.git
   cd student-work-organizer
   ```

2. Install the root and frontend dependencies:

   ```bash
   npm install
   npm install --prefix client
   npm install --prefix server
   ```

3. Create the server environment file:

   ```bash
   cp server/.env.example server/.env

   On Windows PowerShell, use:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```
   ```

   The example settings work locally. Change `PORT` or `DATABASE_FILE` only if needed.

4. Create the SQLite database and add sample assignments:

   ```bash
   npm run db:setup
   ```

   This creates `server/data/student-work-organizer.sqlite`, applies `server/db/schema.sql`, and runs the seed script. The database file is generated locally and is not committed.

5. Start the API and Vue development server in separate terminals:

   Terminal 1:

   ```bash
   npm run server
   ```

   Terminal 2:

   ```bash
   npm run client
   ```

6. Open the local Vite URL printed in the client terminal (normally `http://localhost:5173`). The API runs at `http://localhost:3001`.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run db:setup` | Creates the database, applies the schema, and inserts sample data |
| `npm run server` | Starts the Express API |
| `npm run client` | Starts the Vite frontend |
| `npm run dev` | Starts the API and frontend together |
| `npm run build` | Builds the Vue frontend for production |

To reset the sample database, stop the server, delete `server/data/student-work-organizer.sqlite`, and run `npm run db:setup` again.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/api/assignments` | Get all assignments; optional `?className=...` and `?status=complete\|incomplete` |
| GET | `/api/assignments/:id` | Get one assignment |
| POST | `/api/assignments` | Create an assignment |
| PUT | `/api/assignments/:id` | Update an assignment |
| PATCH | `/api/assignments/:id/complete` | Toggle completion |
| DELETE | `/api/assignments/:id` | Delete an assignment |
| GET | `/api/classes` | Get the distinct class names |
| GET | `/api/health` | Check whether the API is running |

## Database

The schema is in `server/db/schema.sql`. The seed data is in `server/db/seed.js`. Assignments include a title, class name, due date, description, completion flag, and timestamps.

## AI Disclosure Statement

I used ChatGPT to help plan the project structure, generate an initial version of some setup code, explain how the Vue frontend should communicate with the Express API, and help draft documentation and styling. I reviewed and tested the generated code, then adjusted it to fit the Student Work Organizer idea. For example, I changed the suggested generic task fields into assignment-specific fields such as class name, due date, description, and completion status. I also checked the add, edit, complete, delete, and filter workflows in the running application and corrected issues found during testing.

Update this statement before submitting if your actual AI use or testing differs from what is described.

## Project status

This repository is a course-project starting point. Before submission, test it on your own computer, make meaningful commits as you work, add your final video link below, and replace the GitHub clone URL above with your actual repository URL.

## Uploading to GitHub

Create an empty **public** repository on GitHub named `student-work-organizer`. Then, from this project folder, run:

```bash
git init
git add .
git commit -m "chore: add Student Work Organizer project starter"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/student-work-organizer.git
git push -u origin main
```

Continue making real, focused commits as you build and test the project. The assignment requires at least 10 commits; the suggested stages in `docs/COMMIT_PLAN.md` can help you plan that work. Do not create pretend commits or backdate work.

## Video demonstration

Add your unlisted video link here: (https://www.youtube.com/watch?v=EptwCzt8E6I)
