# Employee Management System (MEAN Stack)

A responsive employee directory and management dashboard built with Angular, Node.js, Express and MongoDB.

## Features
- Dashboard with employee, department and payroll summaries
- Create, read, update and delete employee records
- Search by employee name, ID or email
- Filter by department
- Client-side and MongoDB schema validation
- Duplicate employee ID/email protection
- Responsive layout

## Requirements
- Node.js 20.19+ (Node.js 22 LTS recommended)
- npm
- MongoDB Atlas account or local MongoDB

## Setup

1. Extract this project and open a terminal in the project root.
2. Install backend packages:
   ```bash
   npm install
   ```
3. Install Angular packages:
   ```bash
   cd frontend/employee-management
   npm install
   cd ../..
   ```
4. Create a `.env` file in the root by copying `.env.example`.
5. Replace `MONGODB_URI` with your MongoDB Atlas connection string. Use database name `EmployeeManagementDB`.
6. Build Angular:
   ```bash
   npm run build
   ```
7. Start the application:
   ```bash
   npm start
   ```
8. Open http://localhost:5000

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/employees` | List employees |
| GET | `/api/employees/:id` | Get one employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

## Employee fields
- employeeId (unique)
- name
- email (unique)
- phone (10 digits)
- department (IT, HR, Finance, Marketing, Sales, Operations)
- designation
- salary
- joiningDate

## MongoDB Atlas
Create a database named `EmployeeManagementDB`. The `employees` collection is created automatically when the first employee is saved. Add your deployment's network access as required by your Atlas configuration.

## Vercel deployment

1. Push the complete project root to GitHub.
2. Import the repository into Vercel.
3. Keep the project Root Directory as `./`.
4. Build Command: `npm run build`
5. Output Directory: `frontend/employee-management/dist/employee-management/browser`
6. Add the Environment Variable `MONGODB_URI` with your real Atlas connection string in Vercel Project Settings.
7. Deploy and test:
   - `https://YOUR-PROJECT.vercel.app/`
   - `https://YOUR-PROJECT.vercel.app/api/health`
   - Add and reload an employee to confirm database persistence.

Never commit `.env` or expose your MongoDB password in source code.
