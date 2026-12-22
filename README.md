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

Actual automated result: 7 tests passed and 0 failed. The suite verifies health, create/read, validation, update/delete, search/filter combinations, summary/overdue counts, and malformed/missing IDs using an isolated in-memory MongoDB.

Manual browser verification performed: the application loaded in a browser, the empty state appeared, a task was created through the form, dashboard counts updated, the created task appeared in the list, and search was exercised. Genuine screenshots are included for the dashboard, task list, create form, search/filter state, and mobile viewport. Edit, delete confirmation, sorting, and overdue behavior should receive additional manual verification before final submission if they are to be claimed as completed.

## Screenshots

Genuine screenshots generated from the running application:

- `dashboard.png`
- `task-list.png`
- `create-task.png`
- `filters-search.png`
- `responsive-view.png`

## Code0 usage

The Code0 VS Code extension is installed (`frigga.code0`, versions 2.3.5 and 2.3.6 were found locally). Actual task-by-task Code0 development activities and independent verification have not been claimed here. The owner should record only real interactions, prompts or feature usage, and verified outcomes after using the extension.

## Known limitations

- Single-user application with no authentication
- MongoDB must be running or supplied by an accessible connection string
- Screenshot and manual test evidence remains pending
- No deployment pipeline or hosted demo URL is configured

## Important code paths

- `server/models/Task.js`: Mongoose fields, defaults, enums, timestamps, and validation
- `server/controllers/taskController.js`: CRUD, search, filter, sorting, and summary logic
- `server/routes/taskRoutes.js`: REST endpoint definitions
- `server/app.js`: middleware and API registration
- `client/src/pages/Dashboard.jsx`: application state and API refresh flow
- `client/src/components/TaskForm.jsx`: create/edit form and frontend validation
- `client/src/services/taskService.js`: fetch-based API communication
