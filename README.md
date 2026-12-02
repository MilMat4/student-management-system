# Student Management System

A React dashboard and Express API for managing students, departments, courses, enrollments, and academic performance with MySQL.

## Requirements

- Node.js and npm
- MySQL with the required database tables

## Run locally

1. Install frontend and API dependencies:

   ```powershell
   npm install
   npm --prefix server install
   ```

2. Copy `server\.env.example` to `server\.env` and set the connection values for your MySQL database.

3. Start the API and frontend:

   ```powershell
   npm run dev
   ```

   Open `http://localhost:5173`. The API listens on `http://127.0.0.1:3001`.

The API connects to an existing database; it does not create, alter, or drop tables. It checks for these columns at startup:

- `departments`: `department_id`, `department_name`, `hod_name`
- `students`: `student_id`, `first_name`, `last_name`, `email`, `phone`, `department_id`, `admission_date`
- `courses`: `course_id`, `course_name`, `credits`, `department_id`
- `enrollments`: `enrollment_id`, `student_id`, `course_id`, `enrollment_date`, `marks`, `grade`

The database should also enforce a unique `(student_id, course_id)` enrollment pair and the corresponding foreign keys.

## Production build

```powershell
npm run build
```

Database credentials and records are not included in this repository. Keep your local `server\.env` private.
