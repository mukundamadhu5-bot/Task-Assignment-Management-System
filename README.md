# Task Assignment Management System (FSD-18)

A full-stack MERN (MongoDB Atlas, Express.js, React.js, Node.js) web application enabling **Managers** to create, assign, and monitor team tasks while empowering **Members** to track deadlines and update task progress securely.

---

## 1. Project Title
**TaskFlow — Task Assignment Management System (FSD-18)**

---

## 2. Project Overview
TaskFlow is a role-based Task Assignment Management System engineered to centralize team task creation, delegation, deadline tracking, and progress reporting. All user accounts, task definitions, assignments, and status updates are stored persistently in **MongoDB Atlas** via **Mongoose ODM**, secured by **JWT (JSON Web Tokens)** and **bcrypt** password hashing.

---

## 3. Problem Statement
Teams frequently struggle with fragmented task tracking across spreadsheets, chat threads, and disconnected tools, resulting in:
- Lack of visibility for managers into task ownership and completion status.
- Ambiguous task timelines and invalid schedule entries (e.g., deadlines set earlier than task start dates).
- Unauthorized access or accidental modification of tasks across team roles.
- Volatile local tracking without persistent cloud database storage.

TaskFlow solves these challenges by providing dedicated Manager and Member dashboards backed by strict server-side validation, role-based access control (RBAC), and permanent MongoDB Atlas persistence.

---

## 4. Project Objectives
1. Build a modular, production-structured MERN stack application following clean MVC/layered architecture.
2. Implement secure authentication and role-based authorization using `bcrypt` and `JWT`.
3. Enable Managers to create tasks, assign them to registered Members, inspect member workloads, and track overall progress.
4. Enable Members to view exclusively their assigned tasks, examine start dates and deadlines, and update task progress (`Pending`, `In Progress`, `Completed`).
5. Enforce the mandatory business rule on the backend (and frontend) that **a task deadline must never be earlier than its start date**.
6. Persist all application data permanently in MongoDB Atlas.

---

## 5. Features
- **Secure Authentication**: User registration and login with `bcrypt` password hashing and signed JWT tokens.
- **Role-Based Access Control (RBAC)**: Strict route and API separation between `MANAGER` and `MEMBER` roles.
- **Manager Dashboard**: Live summary metrics (Total, Pending, In-Progress, Completed tasks, Registered Members) and recent task assignments.
- **Create & Assign Tasks**: Managers create tasks with title, description, start date, deadline, priority (`Low`, `Medium`, `High`, `Urgent`), status, and assigned member.
- **All Tasks Management**: Search and filter by status, priority, or assigned member; inspect details, edit, reassign, or delete tasks.
- **Task Assignment & Roster View**: View each registered member's workload distribution and reassign tasks seamlessly.
- **Member Dashboard**: Summary counts of assigned tasks and an ordered list of upcoming deadlines with overdue/due-soon urgency indicators.
- **My Assigned Tasks**: Filterable task cards with full detail modal and inline progress status updates.
- **Mandatory Date Validation**: Rejects any task creation or update where `deadline < startDate` with HTTP `400 Bad Request`.
- **Centralized Error Handling**: Consistent HTTP status codes and clean error responses for duplicate emails, invalid ObjectIds, missing fields, and unauthorized access.

---

## 6. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js 18, React Router v6, Axios, HTML5, CSS3, JavaScript (ES6+), Vite |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas (Cloud NoSQL) |
| **Database ODM** | Mongoose |
| **Authentication** | JSON Web Token (`jsonwebtoken`) |
| **Password Security** | `bcryptjs` |
| **Security & Logging** | `helmet`, `cors`, `morgan`, `dotenv` |
| **API Testing** | Postman |
| **Version Control** | Git & GitHub |

---

## 7. User Roles and Permissions

| Capability | MANAGER | MEMBER |
| :--- | :---: | :---: |
| Register & Login | Yes | Yes |
| View Own Profile (`/api/users/profile`) | Yes | Yes |
| View Registered Members (`/api/users/members`) | Yes | No (`403`) |
| Create & Assign Tasks (`POST /api/tasks`) | Yes | No (`403`) |
| View All Tasks (`GET /api/tasks`) | Yes | No (`403`) |
| Edit / Reassign / Delete Any Task | Yes | No (`403`) |
| View Only Own Assigned Tasks (`GET /api/tasks/my-tasks`) | Yes | Yes |
| View Single Assigned Task (`GET /api/tasks/:id`) | Any Task | Assigned Only |
| Update Task Status (`PATCH /api/tasks/:id/status`) | Any Task | Assigned Only |

---

## 8. System Architecture

```text
+-----------------------+         HTTPS / JSON (JWT Bearer)        +---------------------------+
|   React.js Frontend   |  <------------------------------------>  |   Express.js REST API     |
|  (Vite + Router v6)   |                                          |  (Node.js + Middleware)   |
+-----------------------+                                          +-------------+-------------+
  - Home, Login, Register                                                        |
  - Manager Pages (Dashboard,                                                    | Mongoose ODM
    Create, All Tasks, Assign)                                                   v
  - Member Pages (Dashboard,                                       +---------------------------+
    My Assigned Tasks)                                             |     MongoDB Atlas         |
  - Profile & AuthContext                                          |  - users collection       |
                                                                   |  - tasks collection       |
                                                                   +---------------------------+
```

**Request Lifecycle:**
1. Client sends request with `Authorization: Bearer <JWT>` header.
2. `protect` middleware verifies JWT signature and loads the user from MongoDB.
3. `authorizeRoles` verifies the user's role (`MANAGER` or `MEMBER`).
4. Controllers validate payload and business rules (including `deadline >= startDate`).
5. Mongoose persists/queries data in MongoDB Atlas and returns standardized JSON responses.
6. Unhandled operational or Mongoose errors are routed to `errorHandler`.

---

## 9. Folder Structure

```text
task-assignment-management-system/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB Atlas connection setup
│   ├── controllers/
│   │   ├── authController.js       # Register & Login logic
│   │   ├── taskController.js       # Task CRUD, assignment, & status updates
│   │   └── userController.js       # Member roster & user profile
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT protect & role-based authorization
│   │   ├── errorMiddleware.js      # 404 & centralized error handler
│   │   └── validateObjectId.js     # MongoDB ObjectId route parameter validator
│   ├── models/
│   │   ├── Task.js                 # Task Mongoose schema + deadline validator
│   │   └── User.js                 # User Mongoose schema + bcrypt pre-save hook
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth routes
│   │   ├── taskRoutes.js           # /api/tasks routes
│   │   └── userRoutes.js           # /api/users routes
│   ├── utils/
│   │   ├── AppError.js             # Custom operational error class
│   │   ├── asyncHandler.js         # Async route wrapper
│   │   ├── dateValidation.js       # Date parsing & deadline >= startDate enforcement
│   │   └── generateToken.js        # JWT signing helper
│   ├── package.json
│   └── server.js                   # Express app entry point
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   │   └── styles.css          # Responsive design system & dashboard styles
│   │   ├── components/
│   │   │   ├── AlertBanner.jsx
│   │   │   ├── EditTaskModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── StatCard.jsx
│   │   │   ├── StatusBadge.jsx
│   │   │   └── TaskDetailModal.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx     # Global auth state, JWT persistence & profile sync
│   │   ├── pages/
│   │   │   ├── AllTasksPage.jsx
│   │   │   ├── CreateTaskPage.jsx
│   │   │   ├── HomePage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── ManagerDashboardPage.jsx
│   │   │   ├── MemberDashboardPage.jsx
│   │   │   ├── MyTasksPage.jsx
│   │   │   ├── ProfilePage.jsx
│   │   │   ├── RegisterPage.jsx
│   │   │   └── TaskAssignmentPage.jsx
│   │   ├── services/
│   │   │   ├── api.js              # Axios instance + auth interceptors
│   │   │   ├── authService.js
│   │   │   ├── dateUtils.js
│   │   │   ├── taskService.js
│   │   │   └── userService.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .env.example
├── .gitignore
└── README.md
```

---

## 10. MongoDB Database Configuration
- Connection is managed in `backend/config/db.js` using `mongoose.connect(process.env.MONGO_URI)`.
- Database Name: `task_assignment_db` (specified in your Atlas connection string).
- All schemas enable Mongoose `timestamps: true` and strict schema validation.

---

## 11. MongoDB Collections and Schemas

### `users` Collection (`User` Model)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated primary key |
| `name` | String | Required, trimmed, 2–80 characters |
| `email` | String | Required, unique, lowercase, valid email regex |
| `password` | String | Required, min 6 chars, hashed via `bcryptjs`, `select: false` |
| `role` | String | Required, enum `['MANAGER', 'MEMBER']`, default `'MEMBER'` |
| `createdAt` | Date | Auto-generated timestamp |
| `updatedAt` | Date | Auto-generated timestamp |

### `tasks` Collection (`Task` Model)
| Field | Type | Constraints |
| :--- | :--- | :--- |
| `_id` | ObjectId | Auto-generated primary key |
| `title` | String | Required, trimmed, 3–150 characters |
| `description` | String | Required, trimmed, 5–2000 characters |
| `startDate` | Date | Required |
| `deadline` | Date | Required, validated `deadline >= startDate` |
| `assignedTo` | ObjectId | Required, ref `'User'` (must be a registered `MEMBER`) |
| `createdBy` | ObjectId | Required, ref `'User'` (Manager creating the task) |
| `priority` | String | Enum `['Low', 'Medium', 'High', 'Urgent']`, default `'Medium'` |
| `status` | String | Enum `['Pending', 'In Progress', 'Completed']`, default `'Pending'` |
| `createdAt` | Date | Auto-generated timestamp |
| `updatedAt` | Date | Auto-generated timestamp |

---

## 12. API Endpoints with HTTP Methods

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `MANAGER` or `MEMBER` |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |

### Users
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/users/members` | Manager Only | List registered members with task stats |
| `GET` | `/api/users/profile` | Authenticated | Get currently logged-in user's profile |

### Tasks
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/tasks` | Manager Only | Create task & assign to registered member |
| `GET` | `/api/tasks` | Manager Only | View all tasks + status summary counts |
| `GET` | `/api/tasks/my-tasks` | Authenticated | View only tasks assigned to logged-in user |
| `GET` | `/api/tasks/:id` | Manager / Assigned Member | View single task details |
| `PUT` | `/api/tasks/:id` | Manager Only | Update task details or reassign member |
| `PATCH` | `/api/tasks/:id/status` | Manager / Assigned Member | Update task progress status |
| `DELETE` | `/api/tasks/:id` | Manager Only | Delete a task |

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Check backend API health status |

---

## 13. Authentication and Authorization Explanation
- **Password Security**: Before saving any `User` document, Mongoose's `pre('save')` hook hashes the plain-text password using `bcryptjs` (`genSalt(10)`). The `password` field has `select: false` so password hashes are never returned in API queries.
- **JWT Generation**: On successful registration or login, `generateToken(user._id, user.role)` signs a JWT containing the user's `_id` and `role` using `process.env.JWT_SECRET`.
- **Middleware Protection**:
  - `protect` extracts the `Bearer <token>` from the `Authorization` header, verifies it, and attaches `req.user` from MongoDB. Missing or invalid tokens return `401 Unauthorized`.
  - `authorizeRoles(...roles)` verifies `req.user.role` against allowed roles and rejects unauthorized roles with `403 Forbidden`.
  - Task ownership checks ensure `MEMBER` users can only read (`GET /api/tasks/:id`) or update status (`PATCH /api/tasks/:id/status`) for tasks where `task.assignedTo` matches their own user ID.

---

## 14. Date Validation Business Rule
**Mandatory Rule:** *A task deadline must NOT be earlier than its assignment/start date.*

- **Valid Example**: Start Date `15-12-2026`, Deadline `20-12-2026` (or same day `15-12-2026`) → Accepted.
- **Invalid Example**: Start Date `20-12-2026`, Deadline `15-12-2026` → Rejected with HTTP `400 Bad Request`:
  > `"Validation error: Task deadline cannot be earlier than the start date."`

**Multi-Layer Enforcement:**
1. **Backend Utility (`backend/utils/dateValidation.js`)**: Parses `YYYY-MM-DD`, `DD-MM-YYYY`, and ISO strings into UTC-midnight dates, rejects invalid calendar dates, and checks `deadline >= startDate` on both `POST /api/tasks` and `PUT /api/tasks/:id` (including partial updates).
2. **Mongoose Schema Validator (`backend/models/Task.js`)**: Enforces `value.getTime() >= this.startDate.getTime()` at the ODM layer before saving to MongoDB.
3. **Frontend Validation (`CreateTaskPage.jsx`, `EditTaskModal.jsx`)**: Provides instant inline feedback before submission.

---

## 15. Environment Variable Configuration

Create `backend/.env` and `frontend/.env` based on `.env.example`:

### `backend/.env`
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/task_assignment_db?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=your_super_secret_jwt_key_min_32_characters
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 16. Installation Instructions

### Prerequisites
- **Node.js** (v18 LTS or higher recommended) and **npm**
- **MongoDB Atlas** account and cluster
- **Git**

### Clone Repository
```bash
git clone https://github.com/<your-username>/task-assignment-management-system.git
cd task-assignment-management-system
```

---

## 17. Steps to Run the Backend Locally

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` inside `backend/` with your MongoDB Atlas URI and JWT secret (see Section 15).
4. Start the backend server:
   ```bash
   npm run dev
   ```
   The API server will run at `http://localhost:5000`. Verify by visiting `http://localhost:5000/api/health`.

---

## 18. Steps to Run the Frontend Locally

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create `.env` inside `frontend/` with:
   ```env
   VITE_API_URL=http://localhost:5000/api
   ```
4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   The React application will be accessible at `http://localhost:5173`.

---

## 19. MongoDB Atlas Connection Instructions
1. Log in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a database user with **Read and write to any database** permissions and note the username and password.
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` for development/cloud deployment).
4. Click **Connect** → **Drivers** → copy the Node.js connection string.
5. Replace `<username>` and `<password>` (URL-encode special characters in passwords if any) and append `/task_assignment_db` before `?retryWrites=true`.
6. Paste the final string into `MONGO_URI` inside `backend/.env`.

---

## 20. Screenshots
> Add screenshots of your running application here prior to final submission:
- `Home / Landing Page`: *(Screenshot placeholder)*
- `Registration & Login Pages`: *(Screenshot placeholder)*
- `Manager Dashboard`: *(Screenshot placeholder)*
- `Create Task & Date Validation Error`: *(Screenshot placeholder)*
- `All Tasks & Task Assignment Matrix`: *(Screenshot placeholder)*
- `Member Dashboard & My Assigned Tasks`: *(Screenshot placeholder)*
- `Postman API Test Results`: *(Screenshot placeholder)*

---

## 21. GitHub Repository Link
- **GitHub Repository**: `https://github.com/<your-username>/task-assignment-management-system` *(Replace with your repository URL)*

---

## 22. Live Frontend Deployment Link
- **Live Frontend (Vercel / Netlify)**: `https://your-taskflow-frontend.vercel.app` *(Replace with your deployed frontend URL)*

---

## 23. Live Backend Deployment Link
- **Live Backend (Render / Railway)**: `https://your-taskflow-backend.onrender.com` *(Replace with your deployed backend URL)*
