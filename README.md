# Finance Dashboard Backend

This project is a Node.js, Express, and MongoDB backend for a finance dashboard. It supports user authentication, role-based access control, financial record CRUD APIs, and dashboard aggregation APIs for summaries and trends.

## Features

- JWT-based authentication
- Role-based access control for `viewer`, `analyst`, and `admin`
- Financial record CRUD with soft delete
- Dashboard endpoints powered by MongoDB aggregation
- Request validation using `express-validator`
- Global JSON error handling

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file in the project root:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/finance_dashboard
JWT_SECRET=finance_dashboard_dev_secret
```

3. Start the server:

```bash
npm start
```

4. Open:

```text
http://localhost:5000
```

## Environment Variables

- `PORT`: Port used by the Express server
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRET`: Secret used to sign JWT tokens
- `NODE_ENV`: Set to `production` on Render

## API Endpoints

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`

### Records

- `POST /api/records`
- `GET /api/records`
- `GET /api/records/:id`
- `PUT /api/records/:id`
- `DELETE /api/records/:id`

### Dashboard

- `GET /api/dashboard/summary`
- `GET /api/dashboard/by-category`
- `GET /api/dashboard/trends`
- `GET /api/dashboard/recent`

### Users

- `GET /api/users`
- `PUT /api/users/:id/role`
- `PUT /api/users/:id/deactivate`

## Role Permissions

### Viewer

- Can read records
- Can view dashboard summary
- Can view category totals
- Can view monthly trends
- Can view recent activity
- Cannot create, update, or delete records

### Analyst

- Same access as viewer for now
- Reserved for future extension

### Admin

- Full access to records
- Full access to dashboard data
- Can create, update, and soft delete records
- Can view all users
- Can assign roles
- Can deactivate user accounts

## Status Codes

- `200` Success
- `201` Created
- `400` Validation or bad input
- `401` Not logged in or invalid token
- `403` Logged in but not allowed
- `404` Resource or route not found
- `500` Unexpected server error

## Validation Rules

- `amount` must be numeric
- `type` must be `income` or `expense`
- `email` must be a valid email address
- required fields must not be empty

## Assumptions

- MongoDB is running locally unless `MONGO_URI` points elsewhere
- `createdBy` is always taken from the logged-in user's token, not from the request body
- `analyst` currently has the same permissions as `viewer`
- deleting a record means soft delete only by setting `isDeleted` to `true`

## Render Deployment

1. Create a MongoDB Atlas cluster and database user.
2. Add `0.0.0.0/0` to the Atlas IP access list so Render can connect.
3. In Render, create a new Web Service from this GitHub repository.
4. Render can read [render.yaml](B:\backend\Finance-Dashboard\render.yaml), or you can set these manually:

```text
Build Command: npm install
Start Command: npm start
Health Check Path: /
```

5. Add these environment variables in Render:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/finance_dashboard?retryWrites=true&w=majority&appName=Cluster0
JWT_SECRET=replace_with_a_long_random_secret
PORT=10000
NODE_ENV=production
```

6. Deploy and test:

```text
GET /
POST /api/auth/register
POST /api/auth/login
GET /api/dashboard/summary
```
