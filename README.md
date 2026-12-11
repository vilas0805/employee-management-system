# Employee Management System

A React admin panel to manage employees, departments and daily attendance.

## Tech Stack

React.js (Vite), Tailwind CSS, Axios, React Router DOM, react-hot-toast, json-server (mock REST API).

## Features

- Multiple admins: anyone can create their own admin account (Register page)
- Every admin sees only their own employees, departments and attendance
- Admin login with protected routes
- Dashboard: total, active and inactive employees, and total departments
- Employee management: add, edit, delete and view details, with form validation
- Department management: add, edit and delete (blocked while the department has employees)
- Attendance: check-in, check-out, and records with hours worked
- Search by name, and filter by department and status
- Responsive layout (the sidebar collapses on mobile)

## Setup

1. Install Node.js (LTS) from nodejs.org.
2. Open the project folder in a terminal and run:

```bash
npm install
```

3. Start the backend (port 3000):

```bash
npm run server
```

4. In a second terminal, start the app (port 5173):

```bash
npm run dev
```

5. Open http://localhost:5173

## First Use

The database starts empty. Nothing is pre-filled, so you add everything yourself:

1. Open the app and click "Create an admin account" on the login page.
2. Register with your own name, email and password. You are logged in automatically.
3. Go to Departments and add your departments.
4. Go to Employees and add your employees.
5. Use Attendance to check employees in and out.

Each admin has a separate account and sees only their own data. Log out and register another admin to see this.

## Folder Structure

```
src/
  api/         Axios instance and API functions
  components/  Layout, Modal, ConfirmDialog, StatCard, StatusBadge, FormField
  context/     AuthContext (login state)
  pages/       Login, Register, Dashboard, Employees, EmployeeForm, EmployeeDetails,
               Departments, Attendance
  routes/      ProtectedRoute
  utils/       validators, hash
db.json        Database file used by json-server (starts empty)
```

## Notes

- Every department, employee and attendance record stores an `adminId`. Each page asks the API only for the logged-in admin's records.
- Passwords are stored as SHA-256 hashes (email + password), never as plain text.
- Data is stored in `db.json`. Deleting an employee also removes that employee's attendance records.
- The employee code field is named `empCode` (not `employeeId`) because json-server treats any field ending in `Id` as a foreign key and may delete records unexpectedly.
- The API address can be changed with `VITE_API_URL` in the `.env` file.
- Security limit: json-server has no real authentication. The data separation happens in the React app, so someone who calls the API address directly could still read other admins' records. A real application would use a secure backend (for example Node, Express and MongoDB) with salted password hashing (bcrypt) and login tokens (JWT).
