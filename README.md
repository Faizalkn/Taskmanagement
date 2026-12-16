# Task Management App

A full-stack task management application built with the MERN stack. It
provides user authentication, task management, a calendar-based
interface, and profile functionality.

## Live Demo

-   **URL:** https://taskmanagement-frontend-4c04.onrender.com

> The frontend and backend are deployed separately on Render. The
> backend URL is an API service, while the frontend URL opens the
> application.

## Features

-   User registration and login
-   JWT-based authentication
-   Create and manage tasks
-   View tasks through a calendar interface
-   Select dates and navigate between months
-   User profile functionality
-   Light and dark theme support
-   Protected API requests using an Axios request interceptor

## Tech Stack

### Frontend

-   React
-   Vite
-   JavaScript
-   Axios
-   CSS

### Backend

-   Node.js
-   Express.js
-   MongoDB
-   Mongoose
-   JSON Web Tokens (JWT)
-   bcrypt
-   CORS
-   Cookie Parser

## Project Structure

``` text
Taskmanagement/
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── uploads/
│   ├── server.js
│   └── package.json
│
└── frontend/
    ├── public/
    ├── src/
    │   ├── components/
    │   ├── context/
    │   ├── pages/
    │   └── services/
    ├── package.json
    └── vite.config.js
```

Folder names may differ slightly depending on the current repository
structure.

## Run Locally

### 1. Clone the repository

``` bash
git clone https://github.com/Faizalkn/Taskmanagement.git
cd Taskmanagement
```

### 2. Set up the backend

``` bash
cd backend
npm install
```

Create a `.env` file inside the `backend` folder. Add the environment
variables required by your backend configuration. For example:

``` env
PORT=5001
CONNECTION_STRING=your_mongodb_connection_string
ACCESS_TOKEN_SECRET=your_access_token_secret
REFRESH_TOKEN_SECRET=your_refresh_token_secret
```

> Make sure the variable names match those used in your backend code.
> Never commit real database credentials, JWT secrets, or other private
> keys.

Start the backend using the script defined in `backend/package.json`,
for example:

``` bash
npm start
```

### 3. Set up the frontend

Open a second terminal:

``` bash
cd frontend
npm install
```

Create a `.env` file inside the `frontend` folder:

``` env
VITE_API_URL=http://localhost:5001
```

The frontend Axios configuration should use the API base URL in this
format:

``` javascript
baseURL: `${import.meta.env.VITE_API_URL}/api`
```

Start the Vite development server:

``` bash
npm run dev
```

Open the local URL shown in the terminal, usually
`http://localhost:5173`.

## API Route Groups

The backend mounts these route groups:

  Route            Purpose
  ---------------- ----------------------------------------
  `/api`           Registration and authentication routes
  `/api/tasks`     Task-related routes
  `/api/profile`   Profile-related routes

The exact HTTP methods and endpoint paths are defined in the route files
under `backend/routes/`.

## Deployment

The application is deployed on Render as two separate services.

### Backend --- Web Service

-   Root directory: `backend` (if configured as a monorepo service)
-   Build command: `npm install`
-   Start command: use the start script defined in
    `backend/package.json`
-   Set the required database and authentication environment variables
    in Render.
-   Configure CORS to allow the deployed frontend origin.

### Frontend --- Static Site

-   Root directory: `frontend`
-   Build command: `npm install && npm run build`
-   Publish directory: `dist`
-   Environment variable:

``` env
VITE_API_URL=https://taskmanagement-backend-cwco.onrender.com
```

If using React Router, configure a Render rewrite rule from `/*` to
`/index.html` so direct navigation and page refreshes work on
client-side routes.

## Security Notes

-   Keep `.env` files out of version control.
-   Add `.env` to `.gitignore`.
-   Use strong, private values for database credentials and JWT secrets.
-   Allow only trusted frontend origins through CORS.
-   Do not expose backend secrets through frontend environment
    variables. Vite variables prefixed with `VITE_` are exposed to the
    browser.

## Author

**Muhammed Faizal**

-   GitHub: [Faizalkn](https://github.com/Faizalkn)

## License

No license has been specified for this repository yet.
