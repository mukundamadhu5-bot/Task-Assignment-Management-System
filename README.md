# Internal Announcement Management System (FSD-08)

## Project Overview
A full-stack app where **ADMIN** users publish announcements with an expiry date and **EMPLOYEE** users view them.
The critical business rule is enforced in the database query on the server: **expired announcements are never returned to employees**, and admins can also hide an announcement manually.

## Tech Stack
- **Frontend:** React 18, Vite, React Router
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas (Mongoose)
- **Auth:** JWT (jsonwebtoken) + bcryptjs password hashing

## User Roles and Permissions
| Action | EMPLOYEE | ADMIN |
|---|---|---|
| Register (self-service) | Yes | No (seeded via script) |
| Log in | Yes | Yes |
| View active announcements | Yes | Yes |
| Create / edit / delete announcements | No | Yes |
| Show / hide announcements | No | Yes |
| View all (incl. expired and hidden) | No | Yes |

Role checks are enforced on every API (`protect` + `authorize` middleware) and on frontend routes (`ProtectedRoute`).

## API Endpoints
Base URL: `/api`. All announcement routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/auth/register` | Public | Register an EMPLOYEE |
| POST | `/auth/login` | Public | Log in, returns JWT |
| GET | `/auth/me` | Logged in | Current user |
| GET | `/announcements/active` | EMPLOYEE, ADMIN | Visible and non-expired announcements only |
| GET | `/announcements` | ADMIN | All announcements with status (ACTIVE / HIDDEN / EXPIRED) |
| POST | `/announcements` | ADMIN | Create (title, description, expiryDate) |
| PUT | `/announcements/:id` | ADMIN | Update |
| PATCH | `/announcements/:id/visibility` | ADMIN | Toggle visibility |
| DELETE | `/announcements/:id` | ADMIN | Delete |

## Database Schema
**users**
| Field | Type | Notes |
|---|---|---|
| name | String | required |
| email | String | required, unique, lowercase |
| password | String | bcrypt hash |
| role | String | `EMPLOYEE` (default) or `ADMIN` |

**announcements**
| Field | Type | Notes |
|---|---|---|
| title | String | required |
| description | String | required |
| expiryDate | Date | required; employees only see `expiryDate > now` |
| isVisible | Boolean | default true, controlled by admin |
| createdBy | ObjectId (User) | required |

## Run Locally
Prerequisites: Node.js 18+, a MongoDB Atlas cluster (or local MongoDB).

**Backend**
```bash
cd backend
npm install
cp .env.example .env        # Windows PowerShell: copy .env.example .env
# edit .env: set MONGO_URI and JWT_SECRET
npm run seed:admin          # creates the admin account from ADMIN_* values in .env
npm start                   # http://localhost:5000
```

**Frontend**
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

Environment variables (backend): `PORT`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_URL`, `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

## Live Links
- Frontend: `<add your live frontend URL>`
- Backend: `https://github.com/mukundamadhu5-bot/Task-Assignment-Management-System`
- Admin email demo login: `admin@company.com`
- Admin email demo login: `12345`