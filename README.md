# ApplyFlow

ApplyFlow is a job application tracking backend built with Node.js, Express, and MongoDB.

## Features

- User registration and login
- Password hashing
- JWT authentication using HTTP-only cookies
- Logout and authentication middleware
- Create, read, update, and delete job applications
- Search, filtering, sorting, and pagination
- Dashboard statistics and application insights
- Centralized error handling
- Automated API tests using Jest and Supertest
- Security headers and CORS configuration
- Rate limiting for authentication endpoints
- Centralized request and error logging
- Graceful server shutdown and database connection handling

## Requirements

- Node.js and npm
- MongoDB connection string

## Installation

Clone the repository:

```bash
git clone https://github.com/Gajjarsoham/ApplyFlow.git
cd ApplyFlow
```

Install dependencies:

```bash
npm install
```

Create your environment file by copying the example:

```bash
copy .env.example .env
```

Update `.env` with your actual configuration values.

### Environment Variables

| Variable | Description | Example |
|---|---|---|
| PORT | Server port | `3000` |
| NODE_ENV | Application environment | `development` |
| MONGODB_URI | MongoDB connection string | `mongodb://127.0.0.1:27017/applyflow` |
| JWT_SECRET | Secret used to sign JWTs | Your secure secret |
| JWT_EXPIRES_IN | JWT expiration time | `15m` |
| CORS_ORIGIN | Allowed frontend origin | `http://localhost:5173` |

**Security:** Never commit your `.env` file or expose your JWT secret. Use a strong, unique secret in production.

## Run the application

Start the development server:

```bash
npm run dev
```

Or start it normally:

```bash
npm start
```

## Run automated tests

```bash
npm test
```

The current automated tests use mocked database models for database-dependent API tests. They verify application behavior without requiring those tests to connect to your development database.

## API Endpoints

Base URL: `http://localhost:3000`

### Health

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/api/health` | Check API status | No |

### Authentication

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | No |
| POST | `/api/auth/login` | Log in a user | No |
| POST | `/api/auth/logout` | Log out a user | No |
| GET | `/api/auth/me` | Get authenticated user information | Yes |

### Job Applications

All application endpoints require authentication through the JWT cookie.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/applications` | Create an application |
| GET | `/api/applications` | List applications |
| GET | `/api/applications/stats` | Get application statistics |
| GET | `/api/applications/:id` | Get an application by ID |
| PATCH | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |

### Application List Features

The application listing endpoint supports:

- Search
- Filtering
- Sorting
- Pagination

### Authentication Notes

- Authentication uses JWT stored in an HTTP-only cookie.
- Application routes are protected by authentication middleware.
- Each user can access only their own job applications.
