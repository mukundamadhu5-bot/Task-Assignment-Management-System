# Task Assignment Management System — Frontend

React + Vite frontend for the FSD-18 Task Assignment Management System. It implements the required MANAGER and MEMBER experiences:

- Register and log in with JWT authentication
- Manager dashboard: create tasks, assign tasks to members, view all tasks
- Member dashboard: view assigned tasks and update task progress
- Client-side date validation: deadline cannot be earlier than start/assignment date
- Protected routes based on MANAGER / MEMBER roles

## 1. Install and run locally

```bash
npm install
cp .env.example .env
# Set VITE_API_URL in .env to your backend API base URL
npm run dev
```

On Windows PowerShell, copy the environment file with:

```powershell
Copy-Item .env.example .env
```

## 2. Environment variable

Set `VITE_API_URL` to the backend API base URL, including `/api`, for example:

```env
VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api
```

For Vercel, set the same variable in Project → Settings → Environment Variables, then redeploy. Vite environment variables are embedded at build time.

## 3. Vercel settings

If this is a monorepo, set Root Directory to `frontend` (the directory containing this package.json and index.html). Build command: `npm run build`. Output directory: `dist`. The `public/_redirects` file is included for static-host fallback; if Vercel does not apply it, add a rewrite in `vercel.json` to serve `/index.html` for SPA routes.

## 4. Backend API contract required

This frontend expects the backend to provide these endpoints. The repository backend must implement and mount them before the task screens can work end-to-end:

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register `{ name, email, password, role }` where role is `MANAGER` or `MEMBER` |
| POST | `/api/auth/login` | Login `{ email, password }`; response includes `{ token, user }` |
| GET | `/api/users/members` | Manager-only list of members, each with `_id`, `name`, `email` |
| GET | `/api/tasks` | Manager gets all tasks; member gets only assigned tasks |
| POST | `/api/tasks` | Manager creates task `{ title, description, assignedTo, startDate, deadline }` |
| PATCH | `/api/tasks/:id/status` | Assigned member updates `{ status }` to `PENDING`, `IN_PROGRESS`, or `COMPLETED` |

All protected endpoints should accept `Authorization: Bearer <JWT>`. Backend authorization must enforce roles; frontend route guards are only a user-interface layer and are not a security boundary.

Task documents should include at least `title`, `description`, `assignedTo`, `startDate`, `deadline`, and `status`. The backend must validate the critical business rule independently: reject a task if `deadline < startDate` (or the actual assignment date used by the backend). Do not rely only on browser validation.

The existing backend files inspected earlier showed `/api/auth` and `/api/announcements`; they did not yet show task or member-list routes. Therefore this frontend is a complete UI but it will require the API contract above to be implemented and connected before all task operations work.

## 5. Build check

```bash
npm run build
```

A successful build creates the `dist/` directory.
