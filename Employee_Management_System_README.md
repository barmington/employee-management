# Employee Management System

## Project Overview

The Employee Management System is a full-stack web application designed
to streamline employee administration and workforce management. It
provides administrators with a centralised platform to register
employees, maintain staff records, monitor departmental distribution and
manage employment statuses.

The application is built with **React** on the frontend and **Node.js
with Express.js** on the backend. It uses a PostgreSQL relational
database to store employee records and administrator session
information. Communication between the frontend and backend is handled
through RESTful API endpoints.

## Features

### Administrator Authentication

- Secure administrator login using configured credentials.
- Session-based authentication and access control.
- Protected application routes.
- Secure logout and session termination.

### Workforce Dashboard

- Overview of total registered employees.
- Employee distribution across departments.
- Workforce statistics based on employment status.
- Display of the five most recently registered employees.

### Employee Records Management

- Register new employees.
- Access individual employee profiles.
- Update existing employee information.
- Delete employee records with confirmation.

### Search and Filtering

- Search employee records by name or email address.
- Filter employees by department.
- Filter records by employment status.
- Maintain independent dashboard statistics regardless of directory
  filters.

## Project Structure

The project is organised into separate frontend and backend directories
to maintain a clear separation of responsibilities and simplify
development and maintenance.

```text
employee-management-system/
├── client/
│   ├── public/                         # Static icons
│   ├── src/
│   │   ├── assets/                     # Images and SVGs
│   │   ├── component/
│   │   │   ├── api.js                  # API requests and session handling
│   │   │   ├── EditEmployee.jsx
│   │   │   ├── EmployeeForm.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── shared.jsx
│   │   ├── contextApi/
│   │   │   └── EmployeesContextProvider.jsx
│   │   ├── page/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── EmployeeProfile.jsx
│   │   │   ├── Employees.jsx
│   │   │   └── PageNotFound.jsx
│   │   ├── App.jsx
│   │   ├── Layout.jsx
│   │   ├── main.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── style.css
│   ├── .env
│   ├── .env.production
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
│
└── server/
    ├── config/db.js                    # PostgreSQL connection pool
    ├── middleware/adminAuth.js         # Administrator authentication middleware
    ├── routes/
    │   ├── auth.js                     # Authentication endpoints
    │   └── employeeRoute.js            # Employee management endpoints
    ├── dashboard.js                    # Dashboard summary queries
    ├── server.js                       # Express server configuration
    ├── .env
    ├── package.json
    └── package-lock.json
```

## Installation and Local Setup

### Prerequisites

Before setting up the application, ensure that the following tools are
installed:

- Node.js 24 with npm.
- PostgreSQL.
- Git.
- A code editor such as Visual Studio Code.

### 1. Clone the Repository

Clone the project repository and navigate to the project directory.

```bash
git clone https://github.com/Barmington/employee-management-system.git

cd employee-management-system
```

### 2. Install Project Dependencies

Install the backend dependencies:

```bash
npm ci --prefix server
```

Install the frontend dependencies:

```bash
npm ci --prefix client
```

### 3. Database Configuration

Create a PostgreSQL database named `employee_management`.

Connect to the database using pgAdmin or psql and execute the following
SQL statement to create the employee records table.

```sql
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT NOT NULL,
  department TEXT NOT NULL,
  job_title TEXT NOT NULL,
  employment_status TEXT NOT NULL CHECK (
    employment_status IN ('Active', 'Inactive', 'On Leave', 'Terminated')
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

**Database Notes:**

- The `employees` table stores employee information.
- The `created_at` column records registration timestamps and supports
  the dashboard's recent-registration query.
- The PostgreSQL session store automatically creates the
  `user_sessions` table.
- The database user must have sufficient privileges to create and
  manage the required tables.

### 4. Administrator and Environment Configuration

Generate a secure password hash and session secret using the following
commands from the project root.

```bash
cd server

read -rs -p "Choose an admin password: " ADMIN_PASS
echo

printf '%s' "$ADMIN_PASS" | node -e "console.log(require('bcryptjs').hashSync(require('fs').readFileSync(0,'utf8'),12))"

unset ADMIN_PASS

node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"

cd ..
```

Create a `.env` file inside the `server` directory and provide the
required configuration values.

```dotenv
PORT=4000
NODE_ENV=development
DATABASE_URL=postgresql://USERNAME:PASSWORD@localhost:5432/employee_management
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD_HASH=PASTE_PASSWORD_HASH_HERE
SESSION_SECRET=PASTE_SESSION_SECRET_HERE
```

Replace the placeholder values with the appropriate PostgreSQL
credentials, administrator email, generated password hash and session
secret.

Next, configure the frontend by creating or updating `client/.env`.

```dotenv
VITE_API_URL=http://localhost:4000
```

The frontend API request utility automatically appends the `/api/` path
when making requests.

**Security Consideration:** Environment files contain sensitive
configuration details and must not be exposed in a public repository.
Ensure that `.env` files are appropriately excluded through
`.gitignore`.

## Running the Application

The frontend and backend are started independently during local
development.

### Start the Backend Server

From the project root, execute:

```bash
npm run dev --prefix server
```

The Express API will run at:

```text
http://localhost:4000
```

### Start the Frontend Application

Open a separate terminal and execute:

```bash
npm run dev --prefix client
```

The React application will be available at:

```text
http://localhost:5173
```

Open the application in your browser and authenticate using the
administrator email and original password configured in the server
environment variables.

To verify the application, register a sample employee, access the
employee directory, reload the page and confirm that the employee record
remains available. Also verify that the dashboard reflects the updated
workforce statistics.

## REST API Documentation

The backend exposes RESTful endpoints for administrator authentication,
employee management and dashboard statistics.

**Base URL (Local Development):**

```text
http://localhost:4000
```

### Authentication Endpoints

---

HTTP Method Endpoint Description

---

POST `/api/auth/login` Authenticates an
administrator and
creates a session.

GET `/api/auth/me` Retrieves the current
administrator session.

POST `/api/auth/logout` Terminates the active
administrator session.

---

### Employee Management Endpoints

---

HTTP Method Endpoint Description

---

GET `/api/employee/dashboard/summary` Retrieves workforce
statistics and recent
registrations.

GET `/api/employee` Retrieves the employee
directory.

POST `/api/employee` Registers a new
employee.

GET `/api/employee/:id` Retrieves an employee
record by ID.

PUT `/api/employee/:id` Updates an existing
employee record.

DELETE `/api/employee/:id` Deletes an employee
record.

---

**Authentication Requirement:** Employee management endpoints require an
authenticated administrator session. The session cookie (`sid`) must
accompany requests to protected endpoints.

### Example Employee Request Payload

The following JSON payload illustrates the expected data structure for
employee registration and updates.

```json
{
  "fullName": "Alex Morgan",
  "email": "alex.morgan@example.com",
  "phoneNumber": "07700900123",
  "department": "Engineering",
  "jobTitle": "Software Developer",
  "employeeStatus": "Active"
}
```

## Build and Deployment

The application consists of two independently deployable components: the
React frontend and the Express backend. Each component requires its own
production configuration.

### Backend Deployment

The Express backend must be deployed to a hosting environment that
supports Node.js applications.

Configure the backend service with the following settings:

- **Service root directory:** `server`
- **Installation command:** `npm ci`
- **Start command:** `npm start`
- **Environment:** `NODE_ENV=production`

Configure the production environment variables, including:

- PostgreSQL database connection string.
- Administrator email.
- Administrator password hash.
- Session secret.
- Production port configuration.
- Appropriate CORS origins.

The backend must be accessible through HTTPS and connected to a properly
configured production PostgreSQL database.

### Frontend Build and Deployment

Before deployment, configure `client/.env.production` with the public
HTTPS origin of the deployed backend.

Run the following commands from the client directory:

```bash
npm run lint

npm run build
```

The production-ready frontend files will be generated in the `dist`
directory.

To preview the production build locally, run:

```bash
npm run preview
```

### GitHub Pages Deployment

The frontend can be published using GitHub Pages.

From the client directory, execute:

```bash
npm run deploy
```

This command builds the frontend and publishes the contents of the
`dist` directory to the `gh-pages` branch.

Configure GitHub Pages to serve the application from the root of the
`gh-pages` branch.

The Vite configuration uses the following base path:

```text
/employee-management-system/
```

If the repository name changes, update the `base` configuration in
`client/vite.config.js` accordingly.

### Production CORS Configuration

The Express server currently allows browser requests from:

- `http://localhost:5173`
- `https://barmington.github.io`

Update the CORS configuration in `server/server.js` whenever the
frontend domain or development port changes.

**Deployment Note:** GitHub Pages provides static frontend hosting and
does not execute Express applications or host PostgreSQL databases. The
backend and database must therefore be deployed and configured
separately. The frontend must communicate with the publicly accessible
backend API for the complete application to function in production.

## Dependencies

The application maintains separate dependency manifests for the frontend
and backend.

The following tables document the direct dependencies declared in the
respective `package.json` files. Version ranges reflect the declared
package versions, while the corresponding `package-lock.json` files
contain the resolved package versions and transitive dependencies.

### Client Dependencies

Package Version Range Category

---

`@fontsource-variable/inter` `^6.0.1` Runtime
`lucide-react` `^1.96.0` Runtime
`react` `^19.3.1` Runtime
`react-dom` `^19.3.1` Runtime
`react-router-dom` `^7.18.8` Runtime
`@eslint/js` `^10.0.1` Development
`@types/react` `^19.3.4` Development
`@types/react-dom` `^19.3.0` Development
`@vitejs/devtools` `^0.9.2` Development
`@vitejs/devtools-rolldown` `^0.9.2` Development
`@vitejs/devtools-vite` `^0.9.2` Development
`@vitejs/plugin-react` `^6.3.1` Development
`eslint` `^10.17.0` Development
`eslint-plugin-react-hooks` `^7.1.1` Development
`eslint-plugin-react-refresh` `^0.5.8` Development
`gh-pages` `^6.3.0` Development
`globals` `^17.15.0` Development
`vite` `^8.4.5` Development

### Server Dependencies

Package Version Range Category

---

`bcryptjs` `^3.0.3` Runtime
`connect-pg-simple` `^10.0.0` Runtime
`cors` `^2.8.6` Runtime
`dotenv` `^18.0.10` Runtime
`express` `^5.3.0` Runtime
`express-session` `^1.19.0` Runtime
`pg` `^8.23.1` Runtime
`react-router` `^8.5.5` Runtime
`react-router-dom` `^7.18.8` Runtime
`nodemon` `^3.1.14` Development

## Author

**Barmington Chuku**

GitHub: [Barmington](https://github.com/Barmington)

**Project:** Employee Management System

Deployment Note

The Employee Management System has been implemented and is available for local execution and testing. However, I encountered some technical issues during the live deployment process, which I was unable to resolve before the submission deadline.

I have therefore provided the complete source code, setup instructions and execution steps in the GitHub repository to enable the technical team to run and review the application locally.

I apologise for the inconvenience and appreciate your understanding.
