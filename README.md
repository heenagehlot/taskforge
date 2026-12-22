# TaskForge

TaskForge is a responsive personal task and project management dashboard built with MongoDB, Express.js, React, and Node.js.

## Project owner

Heena Gehlot

## Problem and solution

Personal work is often spread across notes, messages, and spreadsheets. TaskForge brings tasks into one MongoDB-backed dashboard where they can be created, edited, searched, filtered, sorted, and tracked.

This is a single-user application without login or registration. It does not provide multi-user access control.

## Features

- Database-backed dashboard summary cards
- Create, view, edit, and delete tasks
- Category, priority, status, and due date fields
- Title and description search
- Status, priority, and category filters
- Newest, oldest, and earliest-due-date sorting
- Overdue indicators for incomplete past-due tasks
- Frontend and backend validation
- Loading, empty, success, and error states
- Responsive desktop, tablet, and mobile layouts

## Technology stack

- React 19 and Vite
- Node.js and Express.js
- MongoDB and Mongoose
- CORS, Helmet, Morgan, and dotenv
- Node test runner, Supertest, and mongodb-memory-server

## Architecture

```mermaid
flowchart LR
  User --> React["React dashboard"]
  React --> Service["taskService.js"]
  Service --> API["Express /api routes"]
  API --> Controller["Task controller"]
  Controller --> Model["Mongoose Task model"]
  Model --> MongoDB["MongoDB"]
  MongoDB --> Model
  Model --> Controller
  Controller --> API
  API --> React
```

The React components do not access MongoDB directly. HTTP operations are organized in `client/src/services/taskService.js`; Express routes call controllers, and controllers use the Mongoose model.

## Folder structure

```text
taskforge/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       ├── styles/
│       └── utils/
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   └── utils/
├── screenshots/
└── package.json
```

## Prerequisites

- Node.js 20 or newer
- npm
- MongoDB 8 or a compatible MongoDB connection
- A browser

## Installation

```bash
cd taskforge
npm install
npm run install:all
```

## Environment setup

Copy the examples and keep real environment files uncommitted:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Backend defaults:

```env
PORT=5050
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/taskforge
CLIENT_URL=http://localhost:5173
```

Frontend default:

```env
VITE_API_BASE_URL=http://localhost:5050/api
```

Start MongoDB locally, then run:

```bash
npm run dev
```

This starts the backend on `http://localhost:5050` and the frontend on `http://localhost:5173`. Port 5050 avoids macOS AirPlay Receiver, which commonly uses port 5000.

Alternative commands:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health |
| GET | `/api/tasks` | Search, filter, and sort tasks |
| GET | `/api/tasks/:id` | Retrieve one task |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| GET | `/api/tasks/stats/summary` | Dashboard summary counts |

Supported task list query parameters are `search`, `status`, `priority`, `category`, and `sort` (`newest`, `oldest`, or `dueDateAsc`).

## Testing

Run automated API tests:

```bash
npm test
```

Build the frontend:

```bash
npm run build
```

Actual automated result: 10 tests passed and 0 failed. The suite verifies health, create/read, validation, update/delete, description/title search, filter and sort validation, sorting modes, summary/overdue counts, invalid due dates, missing records, and malformed/missing IDs using an isolated in-memory MongoDB.

Actual manual browser verification performed:

- The application loaded with the MongoDB-backed summary cards and empty-state/created-task states.
- A task was created through the form and appeared in the task list.
- The task was edited, including title and status.
- A past-due incomplete task displayed the `Overdue` indicator and increased the overdue summary count.
- A past-due completed task was not marked overdue.
- Combined title search, status, priority, category, and due-date sorting were exercised.
- A confirmed browser delete removed a task and refreshed the summary counts.
- Genuine desktop and 390px mobile viewport screenshots were captured.

The edit/delete and combined-filter checks require the browser viewport to remain at a stable desktop size for reliable interaction, but the workflows were exercised successfully.

## Screenshots

Genuine screenshots generated from the running application:

- `dashboard.png`
- `task-list.png`
- `create-task.png`
- `filters-search.png`
- `responsive-view.png`

## Code0 usage

The Code0 VS Code extension is installed (`frigga.code0`, versions 2.3.5 and 2.3.6 were found locally). This section intentionally does not claim any unperformed interaction.

The owner must complete 3–5 genuine Code0 activities and replace each `PENDING` slot below with actual details.

| Slot | Development activity | Actual Code0 assistance | Independent verification | Actual outcome |
|---|---|---|---|---|
| 1 | PENDING | PENDING | PENDING | PENDING |
| 2 | PENDING | PENDING | PENDING | PENDING |
| 3 | PENDING | PENDING | PENDING | PENDING |
| 4 | PENDING | PENDING | PENDING | PENDING |
| 5 | PENDING | PENDING | PENDING | PENDING |

## Known limitations
- Single-user application with no authentication.
- MongoDB must be running or supplied by an accessible connection string.
- Code0 activities remain pending and must be performed by the owner.
- The GitHub repository has not been created or pushed because no authenticated GitHub session or GitHub CLI credentials were available during this pass.
- No deployment pipeline or hosted demo URL is configured.

## GitHub submission status

Target repository: `https://github.com/heenagehlot/taskforge`

The repository has not been created or pushed because the local environment did not have an authenticated GitHub CLI session or configured Git credentials. No repository URL is claimed as live until it is created under `heenagehlot`, made public, and verified.

## Important code paths

- `server/models/Task.js`: Mongoose fields, defaults, enums, timestamps, and validation
- `server/controllers/taskController.js`: CRUD, search, filter, sorting, and summary logic
- `server/routes/taskRoutes.js`: REST endpoint definitions
- `server/app.js`: middleware and API registration
- `client/src/pages/Dashboard.jsx`: application state and API refresh flow
- `client/src/components/TaskForm.jsx`: create/edit form and frontend validation
- `client/src/services/taskService.js`: fetch-based API communication
