# ApplyFlow – Job Application Tracker

**Track your job applications. Manage your career journey. Stay organized.**

ApplyFlow is a full-stack job application tracking platform built with **Node.js, Express, MongoDB, and React**. It helps users organize job applications, monitor application statuses, track progress, and manage their job search from a centralized dashboard.

The project focuses on backend development, REST API design, authentication, security, database management, and frontend integration.

## Live Demo & Repository

🌐 **Live Application:** https://applyflow-b168.onrender.com

💻 **GitHub Repository:** https://github.com/Gajjarsoham/ApplyFlow

---

## Features

### Authentication & Security
- User registration and login.
- Google authentication using Google Identity Services.
- JWT-based authentication using HTTP-only cookies.
- Password hashing with bcrypt.
- Protected API routes.
- User-specific application access.
- Login and registration rate limiting.
- HTTP security headers using Helmet.
- CORS configuration.
- Input validation using Zod.
- Centralized error handling.

### Job Application Management
- Create, view, update, and delete job applications.
- Track application status.
- Store company and job-related information.
- Search and filter applications.
- Sort and paginate application records.
- Prevent users from accessing other users' applications.

### Dashboard & Analytics
- Centralized application dashboard.
- Application statistics.
- Status-wise application tracking.
- Interview and offer insights.
- Application progress visualization.

### Frontend
- React-based user interface.
- Login and registration pages.
- Google Sign-In integration.
- Dashboard for managing applications.
- Application editing and status updates.
- Drag-and-drop status management.
- API integration with cookie-based authentication.

---

## Tech Stack

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js 5 | REST API and server |
| MongoDB | NoSQL database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Zod | Request validation |
| Google Auth Library | Google ID token verification |
| Helmet | HTTP security headers |
| CORS | Cross-origin configuration |
| Express Rate Limit | Rate limiting |
| Winston | Application logging |

### Frontend

| Technology | Purpose |
|---|---|
| React | UI development |
| Vite | Development and build tooling |
| CSS | Styling |
| Framer Motion | UI animations |
| Recharts | Data visualization |
| Lucide React | Icons |
| React OAuth | Google Sign-In |
| React Hot Toast | Notifications |
| @hello-pangea/dnd | Drag-and-drop interactions |

### Testing & Deployment

- Jest
- Supertest
- Render
- MongoDB Atlas

---

## Project Structure

```text
ApplyFlow/
│
├── client/                      # React frontend
│   ├── src/
│   │   ├── Auth.jsx
│   │   ├── Dashboard.jsx
│   │   ├── Editor.jsx
│   │   ├── api.js
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── src/
│   ├── config/                  # Database configuration
│   ├── controllers/             # Request controllers
│   ├── middlewares/             # Authentication and error handling
│   ├── models/                  # Mongoose models
│   ├── routes/                  # API routes
│   ├── services/                # External services
│   │   └── googleAuthService.js
│   ├── utils/                   # Shared utilities
│   │   └── authToken.js
│   └── validations/             # Zod validation schemas
│
├── tests/                       # Automated backend tests
├── logs/                        # Application logs (generated)
├── server.js                    # Backend entry point
├── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## Getting Started

Follow these instructions to run ApplyFlow locally.

### Prerequisites

Make sure you have installed:

- [Node.js](https://nodejs.org/) (Node.js 22 or later)
- [MongoDB](https://www.mongodb.com/) or MongoDB Atlas
- npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Gajjarsoham/ApplyFlow.git
cd ApplyFlow
```

### 2. Install Backend Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root using `.env.example` as a reference.

Example:

```env
PORT=3000
NODE_ENV=development

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=15m

GOOGLE_CLIENT_ID=your_google_client_id
```

Check `.env.example` for the exact variables expected by your current backend configuration.

Never commit your `.env` file or expose your credentials publicly.

### 4. Install Frontend Dependencies

From the project root:

```bash
npm install --prefix client
```

Create a `.env` file inside the `client` directory:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
```

The Google Client ID must match the one configured in the backend.

### 5. Configure Google Sign-In

To enable Google Sign-In:

1. Open the [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a Google Cloud project.
3. Configure the OAuth consent screen and test users if required.
4. Create an OAuth Client ID.
5. Select **Web application** as the application type.
6. Add these authorized JavaScript origins:

```text
http://localhost:5173
https://applyflow-b168.onrender.com
```

7. Add the Client ID to both environment files.

ApplyFlow uses Google's ID token verification on the backend before creating an authenticated session.

### 6. Run the Application

Start the backend in one terminal:

```bash
npm run dev
```

Backend:

```text
http://localhost:3000
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Frontend:

```text
http://localhost:5173
```

Keep both development servers running while using the application.

---

## Production Deployment

ApplyFlow is deployed using Render, with MongoDB Atlas as its cloud database.

**Live URL:** https://applyflow-b168.onrender.com

### Deployment Architecture

- React frontend is built using Vite.
- Express serves the production frontend and handles API requests.
- MongoDB Atlas stores application and user data.
- Render hosts the application.
- Environment variables are used for production configuration.

### Production Build

From the project root:

```bash
npm install
npm ci --prefix client --include=dev
npm run build --prefix client
```

The generated frontend files are placed in:

```text
client/dist/
```

Render uses the following start command:

```bash
npm start
```

Production secrets and database credentials are configured through Render environment variables and are not stored in the repository.

---

## API Documentation

Local development base URL:

```text
http://localhost:3000/api
```

Production base URL:

```text
https://applyflow-b168.onrender.com/api
```

### Health Check

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check API health |

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login with email/name and password |
| POST | `/auth/google` | Authenticate using Google ID token |
| POST | `/auth/logout` | Logout the current user |
| GET | `/auth/me` | Get the authenticated user |

### Applications

| Method | Endpoint | Description |
|---|---|---|
| POST | `/applications` | Create an application |
| GET | `/applications` | Get applications |
| GET | `/applications/stats` | Get application statistics |
| GET | `/applications/:id` | Get a specific application |
| PATCH | `/applications/:id` | Update an application |
| DELETE | `/applications/:id` | Delete an application |

Protected endpoints require a valid authentication cookie.

---

## Application Statuses

ApplyFlow supports the following application statuses:

| Status | Description |
|---|---|
| Applied | Application submitted |
| Pending | Waiting for an update |
| Interview | Interview stage |
| Offer | Offer received |
| Accepted | Offer accepted |
| Rejected | Application rejected |
| Withdrawn | Application withdrawn |

Supported job types include:

- Full-time
- Part-time
- Contract
- Internship
- Temporary
- Freelance

---

## Testing

ApplyFlow uses Jest and Supertest for automated backend testing.

Run the test suite:

```bash
npm test -- --runInBand
```

**Latest verified test results:**

| Metric | Result |
|---|---:|
| Test Suites | 7 passed |
| Tests | 39 passed |
| Failed Tests | 0 |

Tests cover authentication, Google authentication, application management, security, and API behavior.

---

## Security Considerations

Security is an important part of ApplyFlow's backend architecture.

- Passwords are hashed before storage.
- JWTs are stored in HTTP-only cookies.
- Authentication middleware protects private routes.
- Google ID tokens are verified on the server.
- Zod validates incoming request data.
- Application ownership is checked before accessing user-specific records.
- Helmet adds security-related HTTP headers.
- Rate limiting helps protect authentication endpoints.
- Sensitive configuration is stored in environment variables.

---

## Future Improvements

Potential areas for further development:

- Password reset and email verification.
- Improved dashboard analytics.
- Advanced application filtering.
- Frontend code splitting and performance optimization.
- Additional integration and end-to-end tests.

---

## Learning Outcomes

This project helped me gain practical experience with:

- Building RESTful APIs using Express.js.
- Designing MongoDB schemas with Mongoose.
- Implementing JWT authentication.
- Integrating Google authentication.
- Managing authentication through HTTP-only cookies.
- Validating API requests using Zod.
- Implementing CRUD operations and pagination.
- Handling authorization and resource ownership.
- Writing automated tests using Jest and Supertest.
- Integrating a React frontend with a Node.js backend.
- Deploying a full-stack application using Render and MongoDB Atlas.

---

## Author

**Soham Gajjar**

- GitHub: [@Gajjarsoham](https://github.com/Gajjarsoham)
- LinkedIn: [Gajjar Soham](https://www.linkedin.com/in/gajjar-soham/)
