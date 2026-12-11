# Task Assignment Management System

A full-stack web application that allows managers to create and assign
tasks to team members, while members can view their assigned tasks and
track progress. The application uses **MongoDB** for persistent storage
and **JWT** for authentication.

## 1. Project Overview

  Item             Details
  ---------------- -----------------------------------
  Project          Task Assignment Management System
  Assignment ID    FSD-18
  User roles       Manager, Member
  Database         MongoDB
  Authentication   JSON Web Token (JWT)

### Objective

Build a system where managers can assign tasks and team members can
track them. Task and assignment information must be stored persistently
in MongoDB. The backend must always return the actual database state.

## 2. User Roles and Permissions

### Manager

-   Register and log in.
-   Create tasks with a start date and deadline.
-   Assign tasks to members.
-   View all tasks and assignments.

### Member

-   Register and log in.
-   View only tasks assigned to them.
-   Update task progress or status (optional/basic requirement).

The backend must enforce these permissions. Hiding a button in the
frontend is not sufficient authorization.

## 3. Suggested Technology Stack

The original assignment specifies the functional requirements but does
not mandate particular frameworks. The following is one suitable
MongoDB-based implementation:

-   **Frontend:** React
-   **Backend:** Node.js and Express.js
-   **Database:** MongoDB
-   **ODM:** Mongoose
-   **Authentication:** JWT
-   **Password security:** bcrypt
-   **Configuration:** dotenv
-   **API style:** REST

You may substitute equivalent technologies if your course or team
requires them.

## 4. MongoDB Database Design

Create a database named `task_assignment_db` with the following
collections.

### 4.1 `users` collection

Stores manager and member account details.

Example document:

``` json
{
  "_id": "ObjectId",
  "name": "Arun Kumar",
  "email": "arun@example.com",
  "password": "<bcrypt-hashed-password>",
  "role": "MEMBER",
  "createdAt": "2026-12-11T09:00:00.000Z",
  "updatedAt": "2026-12-11T09:00:00.000Z"
}
```

Suggested fields:

  -----------------------------------------------------------------------
  Field                   Type                    Rules
  ----------------------- ----------------------- -----------------------
  `_id`                   ObjectId                MongoDB-generated
                                                  identifier

  `name`                  String                  Required

  `email`                 String                  Required, unique

  `password`              String                  Required; store a
                                                  bcrypt hash, never
                                                  plain text

  `role`                  String                  `MANAGER` or `MEMBER`

  `createdAt`             Date                    Automatically
                                                  maintained

  `updatedAt`             Date                    Automatically
                                                  maintained
  -----------------------------------------------------------------------

Create a unique index on `email`. Validate the role on the server.
Public registration should not allow a user to grant themselves the
manager role; manager creation or promotion should be controlled by a
trusted administrative process.

### 4.2 `tasks` collection

Stores task details created by managers.

Example document:

``` json
{
  "_id": "ObjectId",
  "title": "Build login page",
  "description": "Create the login page and connect it to the authentication API.",
  "startDate": "2026-12-12T00:00:00.000Z",
  "deadline": "2026-12-20T23:59:59.000Z",
  "createdBy": "ObjectId",
  "status": "PENDING",
  "createdAt": "2026-12-11T09:00:00.000Z",
  "updatedAt": "2026-12-11T09:00:00.000Z"
}
```

Suggested fields:

  -----------------------------------------------------------------------
  Field                   Type                    Rules
  ----------------------- ----------------------- -----------------------
  `_id`                   ObjectId                MongoDB-generated
                                                  identifier

  `title`                 String                  Required

  `description`           String                  Optional or required as
                                                  decided by the
                                                  application

  `startDate`             Date                    Required

  `deadline`              Date                    Required

  `createdBy`             ObjectId                Reference to
                                                  `users._id` for the
                                                  manager

  `status`                String                  For example: `PENDING`,
                                                  `IN_PROGRESS`,
                                                  `COMPLETED`

  `createdAt` /           Date                    Automatically
  `updatedAt`                                     maintained
  -----------------------------------------------------------------------

### 4.3 `assignments` collection

Stores the relationship between tasks and members. Keeping assignments
in a separate collection makes it possible to query assignments by
member or task.

Example document:

``` json
{
  "_id": "ObjectId",
  "task": "ObjectId",
  "member": "ObjectId",
  "assignedBy": "ObjectId",
  "assignedAt": "2026-12-11T09:00:00.000Z",
  "status": "PENDING",
  "createdAt": "2026-12-11T09:00:00.000Z",
  "updatedAt": "2026-12-11T09:00:00.000Z"
}
```

Suggested fields:

  Field                       Type       Rules
  --------------------------- ---------- ------------------------------------------
  `_id`                       ObjectId   MongoDB-generated identifier
  `task`                      ObjectId   Reference to `tasks._id`
  `member`                    ObjectId   Reference to `users._id`
  `assignedBy`                ObjectId   Reference to the manager in `users._id`
  `assignedAt`                Date       Assignment timestamp
  `status`                    String     `PENDING`, `IN_PROGRESS`, or `COMPLETED`
  `createdAt` / `updatedAt`   Date       Automatically maintained

Add a compound unique index on `{ task: 1, member: 1 }` if the same task
must not be assigned to the same member more than once.

## 5. Critical Business Rule: Date Validation

**A task deadline must not be earlier than its assignment date.** The
original assignment states that tasks violating this rule must be
rejected at creation time.

Validate dates in the backend before inserting the task:

``` javascript
const startDate = new Date(req.body.startDate);
const deadline = new Date(req.body.deadline);

if (
  Number.isNaN(startDate.getTime()) ||
  Number.isNaN(deadline.getTime()) ||
  deadline < startDate
) {
  return res.status(400).json({
    message: "Deadline must not be earlier than the start date."
  });
}
```

The assignment document's `assignedAt` is the actual time a manager
assigns a task. If your implementation interprets the rule as comparing
the deadline with the actual assignment time, validate
`deadline >= assignedAt` as well. Make the chosen interpretation
consistent throughout the application.

Do not rely only on frontend validation. Reject invalid requests in the
backend.

## 6. REST API Endpoints

The routes below are a suggested API design to implement the
requirements.

### Authentication

  ----------------------------------------------------------------------------
  Method            Endpoint               Access            Purpose
  ----------------- ---------------------- ----------------- -----------------
  POST              `/api/auth/register`   Public,           Register a user
                                           restricted role   
                                           assignment        

  POST              `/api/auth/login`      Public            Log in and return
                                                             a JWT
  ----------------------------------------------------------------------------

### Manager routes

  -----------------------------------------------------------------------------------
  Method            Endpoint                      Access            Purpose
  ----------------- ----------------------------- ----------------- -----------------
  POST              `/api/tasks`                  Manager           Create a task

  GET               `/api/tasks`                  Manager           View all tasks

  POST              `/api/tasks/:taskId/assign`   Manager           Assign a task to
                                                                    a member

  GET               `/api/assignments`            Manager           View assignments
  -----------------------------------------------------------------------------------

### Member routes

  ------------------------------------------------------------------------------------------------
  Method            Endpoint                                  Access            Purpose
  ----------------- ----------------------------------------- ----------------- ------------------
  GET               `/api/my-tasks`                           Member            View the logged-in
                                                                                member's tasks

  PATCH             `/api/assignments/:assignmentId/status`   Member            Update own
                                                                                assignment
                                                                                progress
                                                                                (optional/basic)
  ------------------------------------------------------------------------------------------------

All protected endpoints must validate the JWT and enforce the user's
role. A member must not be able to view another member's assignments or
update another member's task status.

## 7. Application Workflow

1.  A user registers and logs in.
2.  The backend verifies credentials and issues a JWT.
3.  The frontend sends the JWT with protected API requests.
4.  A manager creates a task with a start date and deadline.
5.  The backend validates the dates and saves the task in MongoDB.
6.  The manager assigns the task to a member.
7.  The backend saves an assignment document referencing the task and
    member.
8.  The member requests their assigned tasks.
9.  The backend queries MongoDB using the authenticated member's ID and
    returns the current assignments.
10. If progress updates are implemented, the member updates the status
    of their own assignment.

## 8. Suggested Backend Folder Structure

``` text
task-assignment-management/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── taskController.js
│   │   └── assignmentController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── roleMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   ├── Task.js
│   │   └── Assignment.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── taskRoutes.js
│   │   └── assignmentRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   └── ...
└── README.md
```

## 9. Environment Variables

Keep secrets and database credentials out of source control.

Example `.env.example`:

``` env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/task_assignment_db
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
```

Create your own `.env` from this example and provide real values
locally. Add `.env` to `.gitignore`. Never commit real credentials or
JWT secrets.

## 10. Frontend Requirements

-   Registration page.
-   Login page.
-   Manager dashboard with task creation, task listing, and assignment
    views.
-   Member dashboard showing only that member's assigned tasks.
-   Optional/basic task progress update interface.
-   Role-based navigation and views.

The assignment states that UI design is not evaluated; correctness and
data flow matter.

## 11. Local Setup (Suggested)

Prerequisites: - Node.js and npm - MongoDB Community Server running
locally, or a MongoDB Atlas connection string - Git

Typical setup:

``` bash
# Clone your repository
git clone <your-repository-url>
cd task-assignment-management

# Install backend dependencies
cd backend
npm install

# Create .env using .env.example and configure MONGODB_URI and JWT_SECRET

# Start the backend (use the script defined in package.json)
npm run dev
```

Then install and start the frontend using the commands defined in its
`package.json`. Configure the frontend API base URL to point to the
backend.

Example MongoDB connection using Mongoose:

``` javascript
const mongoose = require("mongoose");

async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("MongoDB connected");
}

module.exports = connectDB;
```

## 12. Testing Checklist

-   [ ] A user can register and log in.
-   [ ] Passwords are stored as hashes, not plain text.
-   [ ] Protected APIs reject missing or invalid JWTs.
-   [ ] Manager-only APIs reject member accounts.
-   [ ] Member APIs return only the authenticated member's assignments.
-   [ ] A manager can create a task and it persists in MongoDB.
-   [ ] A manager can assign a task to a member and the assignment
    persists.
-   [ ] A task with a deadline earlier than its start date is rejected.
-   [ ] Backend responses reflect current MongoDB data, not hardcoded or
    in-memory data.
-   [ ] A member cannot update another member's assignment.
-   [ ] Optional progress updates are saved and returned correctly.

## 13. Submission Requirements

As specified in the assignment:

-   GitHub repository containing backend and frontend source code.
-   Proper folder structure and clear, meaningful commit history.
-   Live frontend deployment link.
-   Live backend deployment link.
-   Backend connected to the MongoDB database.
-   A `README.md` containing the project overview, tech stack, user
    roles and permissions, API endpoints, database collections/schema,
    local setup steps, and live deployment links.

## 14. Evaluation Focus

The assignment evaluation specifically focuses on:

1.  Date validation and rejection of invalid tasks.
2.  Role enforcement for managers and members.
3.  End-to-end execution with persistent database data.

------------------------------------------------------------------------

**Implementation note:** This document translates the supplied FSD-18
assignment into a MongoDB-oriented project plan. The collection design,
example API paths, folder structure, and technology stack are
implementation suggestions; the source assignment mandates database
persistence, JWT authentication, role validation, and the stated
task/assignment behavior, but does not prescribe MongoDB or a particular
framework.
