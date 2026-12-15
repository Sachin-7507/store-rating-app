# Store Rating App

Express + MySQL backend, React (Vite) frontend.

## Setup

### 1. Database
```
mysql -u root -p < backend/schema.sql
```

### 2. Backend
```
cd backend
cp .env.example .env     # then put your MySQL password and a JWT secret in it
npm install
npm run seed             # creates the default admin
npm run dev
```
Default admin: `admin@storerating.com` / `Admin@123`

### 3. Frontend
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (API calls are proxied to port 5000).

## Roles
- **Admin**: dashboard stats, add users/stores, filter + sort users and stores, view user details (owners show their store rating).
- **Normal user**: sign up, browse/search stores, rate 1-5 and modify the rating, change password.
- **Store owner**: sees the average rating and the users who rated their store, change password.
  Admin creates the owner account first, then assigns them while adding a store.

## Validation rules
Name 20-60 chars, address max 400, password 8-16 chars with one uppercase and one special character, valid email.
Checked on both frontend and backend.

## Database
`users`, `stores` (owner_id -> users), `ratings` (unique per user+store, rating CHECK 1-5, cascade deletes).
