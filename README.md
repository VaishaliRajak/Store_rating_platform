# Store Rating Platform

A full-stack web application for browsing registered stores, submitting and updating 1–5 star ratings, and managing users, stores, and owner analytics through role-based dashboards.

The platform supports three roles:

- **ADMIN** – Manage users, stores, and platform-wide analytics.
- **USER** – Browse stores and submit or update ratings.
- **STORE_OWNER** – View store ratings, analytics, and customer feedback.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Database Design](#database-design)
4. [Project Structure](#project-structure)
5. [Prerequisites](#prerequisites)
6. [Installation & Setup](#installation--setup)
7. [API Documentation](#api-documentation)
8. [Validation Rules](#validation-rules)
9. [Default Seeded Credentials](#default-seeded-credentials)
10. [Available Scripts](#available-scripts)

---

## Features

### Authentication & Authorization
- Single login system for all roles, with role-based redirection after login.
- Public signup for normal users only.
- JWT-based authentication.
- Password hashing using bcrypt.
- Role-based access control.
- Protected API routes.
- Password update functionality for all roles.
- Logout for all roles.

### Admin Dashboard
- View platform statistics: total users, total stores, and total submitted ratings.
- Create users with any role (Admin, Normal User, Store Owner).
- Create stores and assign store owners.
- View user details (Name, Email, Address, Role). Store Owners also show their store's rating.
- Search, filter, sort, and paginate users and stores.

### User Dashboard
- Browse registered stores.
- Search stores by name and address.
- View overall store ratings.
- Submit ratings from 1 to 5 stars.
- Update previously submitted ratings.
- View personal ratings alongside overall ratings.

### Store Owner Dashboard
- View the store's average rating.
- View total rating count.
- View users who submitted ratings.
- Sort and paginate rating records.

### Tables
- All listings support ascending/descending sorting on key fields (Name, Email, Address, Role, Rating).

---

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router v6 |
| Styling | Tailwind CSS, Lucide Icons |
| Forms & Validation | React Hook Form, Zod |
| HTTP Client | Axios |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Sequelize |
| Authentication | JWT, bcrypt |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |
| Database Management | Sequelize Migrations & Seeders |
| Code Quality | ESLint, Prettier |

---

## Database Design

The application follows **Third Normal Form (3NF)** to maintain data consistency and minimize redundancy.

### Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| STORES : "owns (optional 1:1)"
    USERS ||--o{ RATINGS : "submits"
    STORES ||--o{ RATINGS : "receives"

    USERS {
        int id PK
        varchar_60 name
        varchar_255 email UK
        varchar_255 password_hash
        varchar_400 address
        enum role "ADMIN | USER | STORE_OWNER"
        timestamptz created_at
        timestamptz updated_at
    }

    STORES {
        int id PK
        varchar_60 name
        varchar_255 email UK
        varchar_400 address
        int owner_id FK "NULLABLE, UNIQUE, ON DELETE SET NULL"
        timestamptz created_at
        timestamptz updated_at
    }

    RATINGS {
        int id PK
        int user_id FK
        int store_id FK
        smallint rating "CHECK (1..5)"
        timestamptz created_at
        timestamptz updated_at
    }
```

### Database Relationships

- A user can optionally own one store.
- A store can optionally have one owner.
- A user can submit ratings for multiple stores.
- A store can receive ratings from multiple users.
- Each user can submit only one rating per store (`UNIQUE (user_id, store_id)`).
- Ratings must be integers between 1 and 5.

**Note:** Store average ratings (`averageRating`) and rating counts (`ratingCount`) are calculated dynamically using PostgreSQL's `AVG()` and `COUNT()` aggregate functions rather than being stored in the database.

---

## Project Structure

```text
store-rating-platform/
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── validators/
│   │   └── app.js
│   │
│   ├── migrations/
│   ├── seeders/
│   ├── .env.example
│   └── package.json
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   └── ...
│   │
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

Real `.env` files hold secrets and are git-ignored. Only the `.env.example` templates are committed.

---

## Prerequisites

Make sure the following are installed:

- Node.js >= 18
- npm
- PostgreSQL >= 14
- Git

**Note:** PostgreSQL can be installed locally or run using Docker. Ensure the database server is running before starting the backend.

---

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd store-rating-platform
```

### 2. Configure the Database

Create a PostgreSQL database named `store_rating_platform`.

```sql
CREATE DATABASE store_rating_platform;
```

Ensure your PostgreSQL server is running and note your database credentials.

### 3. Configure the Backend

Navigate to the server directory:

```bash
cd server
npm install
```

Create a `.env` file from the template:

```bash
cp .env.example .env
```

**server/.env**

```env
# Application
PORT=5000
NODE_ENV=development
CLIENT_ORIGIN=http://localhost:5173

# PostgreSQL Database
DB_HOST=localhost
DB_PORT=5432
DB_NAME=store_rating_platform
DB_USER=postgres
DB_PASSWORD=your_postgres_password

# Authentication & Security
JWT_SECRET=your_long_random_secret_key
JWT_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=10
```

Update the database credentials according to your PostgreSQL configuration.

### 4. Run Database Migrations & Seeders

Run Sequelize migrations to create the database tables:

```bash
npm run db:migrate
```

Populate the database with sample users, stores, and ratings:

```bash
npm run db:seed
```

### 5. Start the Backend

Start the development server:

```bash
npm run dev
```

For production:

```bash
npm start
```

The backend API will be available at:

http://localhost:5000/api

Health check:

http://localhost:5000/api/health

### 6. Configure & Start the Frontend

Open a new terminal and navigate to the client directory:

```bash
cd client
npm install
cp .env.example .env
```

**client/.env**

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the application in your browser:

http://localhost:5173

---

## API Documentation

All endpoints are prefixed with `/api`.

### Authentication APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/health` | Public | Health check |
| POST | `/auth/signup` | Public | Register a USER account |
| POST | `/auth/login` | Public | Authenticate any role |
| GET | `/auth/me` | Authenticated | Fetch logged-in user profile |
| PUT | `/auth/password` | Authenticated | Update own password |

### Admin APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/admin/dashboard` | ADMIN | Fetch platform summary statistics |
| POST | `/admin/users` | ADMIN | Create a user |
| GET | `/admin/users` | ADMIN | List users with filtering, sorting, and pagination |
| GET | `/admin/users/:id` | ADMIN | Fetch user details (includes store rating for Store Owners) |
| POST | `/admin/stores` | ADMIN | Create a store |
| GET | `/admin/stores` | ADMIN | List stores with average ratings |

### Store APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/stores` | USER | List stores with overall and personal ratings |
| POST | `/stores/:id/ratings` | USER | Submit a rating |
| PUT | `/stores/:id/ratings` | USER | Update an existing rating |

### Store Owner APIs

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/owner/dashboard` | STORE_OWNER | View store analytics, average rating, rating count, and users who submitted ratings |

### Query Parameters

**User listing (`GET /admin/users`)**

- `name`, `email`, `address`, `role`
- `unassigned`
- `sortBy`, `order`
- `page`, `limit`

**Admin store listing (`GET /admin/stores`)**

- `name`, `email`, `address`
- `sortBy`, `order`
- `page`, `limit`

**User store listing (`GET /stores`)**

- `name`, `address`
- `sortBy`, `order`
- `page`, `limit`

**Owner dashboard (`GET /owner/dashboard`)**

- `sortBy`, `order`
- `page`, `limit`

### Request Body Parameters

| Endpoint | Parameters |
|---|---|
| POST `/auth/signup` | `name`, `email`, `address`, `password` |
| POST `/auth/login` | `email`, `password` |
| PUT `/auth/password` | `currentPassword`, `newPassword` |
| POST `/admin/users` | `name`, `email`, `address`, `password`, `role` |
| POST `/admin/stores` | `name`, `email`, `address`, `ownerId` (optional) |
| POST `/stores/:id/ratings` | `rating` |
| PUT `/stores/:id/ratings` | `rating` |

### Authentication Header

Protected endpoints require a JWT in the request header:

```
Authorization: Bearer <token>
```

- `401 Unauthorized` – missing, invalid, or expired token.
- `403 Forbidden` – authenticated, but the role is not allowed for this endpoint.

---

## Validation Rules

| Field | Validation |
|---|---|
| Name | Required, 20–60 characters, trimmed |
| Address | Required, maximum 400 characters, trimmed |
| Email | Required, valid email format, unique, lowercase |
| Password | Required, 8–16 characters, at least one uppercase letter and one special character |
| Rating | Required integer between 1 and 5 |

### Additional Constraints

- Each email address must be unique.
- A user can submit only one rating per store.
- Existing ratings can be updated.
- User roles must be `ADMIN`, `USER`, or `STORE_OWNER`.

---

## Default Seeded Credentials

The following accounts are available after running the database seeders.

| Role | Name | Email | Password |
|---|---|---|---|
| ADMIN | Arvind Narayan Deshmukh | `admin@storerating.com` | `Admin@1234` |
| STORE_OWNER | Gopal Narayan Agarwal | `owner1@storerating.com` | `Owner@1234` |
| STORE_OWNER | Harsh Vardhan Singh Chauhan | `owner2@storerating.com` | `Owner@1234` |
| STORE_OWNER | Meenakshi Sundaram Iyer | `owner3@storerating.com` | `Owner@1234` |
| USER | Ananya Chatterjee Verma | `user1@storerating.com` | `User@1234` |
| USER | Rohan Malhotra Deshpande | `user2@storerating.com` | `User@1234` |

> **Security Notice:** These are development credentials for demonstration purposes only. Change them before deploying the application to production.

---

## Available Scripts

### Server Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code using Prettier |
| `npm run db:migrate` | Run database migrations |
| `npm run db:migrate:undo` | Undo the last migration |
| `npm run db:seed` | Seed sample data |
| `npm run db:seed:undo` | Undo seed operations |

### Client Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run build` | Build production frontend |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |
| `npm run format` | Format code using Prettier |