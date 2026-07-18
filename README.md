# TaskFlow

A simple, collaborative project management tool — a lightweight take on Trello/Asana. Built with vanilla HTML/CSS/JavaScript on the frontend and Node.js, Express, and SQLite on the backend.

Built for **CodeAlpha Internship — Task 3**.

---

## Features

**Authentication**
- Register, log in, log out
- JWT-based authentication with protected API routes
- Passwords hashed with bcrypt

**Projects**
- Create, edit, delete, and view projects
- Each project tracks title, description, owner, and created date

**Tasks**
- Create, edit, delete tasks within a project
- Status: Pending / In Progress / Completed, shown on a 3-column board
- Optional due date and optional assignee
- Overdue tasks are visually flagged

**Comments**
- Add a comment to any task
- View all comments on a task
- Delete only your own comments

**Dashboard**
- Total projects, total tasks, pending tasks, completed tasks at a glance

**UI**
- Fully responsive (desktop, tablet, mobile)
- Modern cards, modals, empty states, and loading states
- No frameworks — pure HTML, CSS, and JavaScript (no Bootstrap, no Tailwind)

---

## Tech Stack

| Layer          | Technology                     |
|----------------|---------------------------------|
| Frontend       | HTML5, CSS3, Vanilla JavaScript |
| Backend        | Node.js, Express.js             |
| Database       | SQLite (via `better-sqlite3`)   |
| Auth           | JWT + bcrypt                    |

---

## Folder Structure

```
TaskFlow/
├── backend/
│   ├── config/
│   │   └── database.js        # SQLite connection + table creation
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── projectController.js
│   │   ├── taskController.js
│   │   └── commentController.js
│   ├── middleware/
│   │   ├── auth.js            # JWT verification
│   │   └── validate.js        # Request validation
│   ├── models/
│   │   ├── userModel.js
│   │   ├── projectModel.js
│   │   ├── taskModel.js
│   │   └── commentModel.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── projectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── commentRoutes.js
│   ├── database/              # taskflow.db is created here on first run
│   ├── uploads/                # reserved for future file uploads
│   ├── .env                   # environment variables
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── api.js             # fetch wrapper + shared helpers
│   │   ├── auth.js            # session/auth helpers
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── dashboard.js
│   │   └── project.js
│   ├── index.html             # landing page
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   └── project.html           # single project view + task board
└── README.md
```

---

## Installation & Setup

### 1. Install dependencies

```bash
cd backend
npm install
```

### 2. Configure environment variables

A `.env` file is already included in `backend/` with sensible defaults:

```
PORT=5000
JWT_SECRET=taskflow_super_secret_key_change_in_production
JWT_EXPIRES_IN=7d
```

For a real deployment, change `JWT_SECRET` to a long, random value.

### 3. Database setup

No manual setup required. SQLite tables (`users`, `projects`, `tasks`, `comments`) are created automatically the first time the server starts, in `backend/database/taskflow.db`.

### 4. Run the app

```bash
npm start
```

The server starts on `http://localhost:5000` and also serves the frontend — so the whole app (UI + API) is available at that single URL. No separate frontend server is needed.

### 5. Open the app

Visit **http://localhost:5000** in your browser, create an account, and start creating projects and tasks.

---

## API Endpoints

| Method | Endpoint                     | Description                     | Auth required |
|--------|-------------------------------|----------------------------------|----------------|
| POST   | `/api/auth/register`          | Register a new user             | No             |
| POST   | `/api/auth/login`             | Log in                          | No             |
| GET    | `/api/auth/me`                | Get current user profile        | Yes            |
| GET    | `/api/auth/users`             | List all users (for assignment) | Yes            |
| GET    | `/api/projects`               | List your projects              | Yes            |
| GET    | `/api/projects/:id`           | Get a single project            | Yes            |
| POST   | `/api/projects`               | Create a project                | Yes            |
| PUT    | `/api/projects/:id`           | Update a project                | Yes            |
| DELETE | `/api/projects/:id`           | Delete a project                | Yes            |
| GET    | `/api/tasks?project_id=`      | List tasks (optionally by project) | Yes         |
| GET    | `/api/tasks/stats`            | Dashboard statistics             | Yes            |
| GET    | `/api/tasks/:id`              | Get a single task                | Yes            |
| POST   | `/api/tasks`                  | Create a task                    | Yes            |
| PUT    | `/api/tasks/:id`               | Update a task                    | Yes            |
| DELETE | `/api/tasks/:id`               | Delete a task                    | Yes            |
| GET    | `/api/comments/task/:task_id` | List comments on a task          | Yes            |
| POST   | `/api/comments`               | Add a comment                    | Yes            |
| DELETE | `/api/comments/:id`            | Delete your own comment          | Yes            |

All protected endpoints require an `Authorization: Bearer <token>` header, set automatically by the frontend after login.

---

## Security Notes

- Passwords are hashed with bcrypt before storage — plain-text passwords are never saved.
- All project/task/comment routes are protected by JWT middleware and check resource ownership before allowing edits or deletes.
- All database queries use parameterized statements (via `better-sqlite3`), preventing SQL injection.
- Input validation runs on the server for every write operation, independent of frontend checks.

---

## Screenshots

_Add screenshots of the Dashboard, Project Board, and Task modal here once you run the app locally._

---

## License

Built for educational purposes as part of the CodeAlpha internship program.
