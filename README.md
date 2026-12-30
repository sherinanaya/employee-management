# Employee Management Dashboard

An Angular dashboard for managing employee records. It uses JSON Server as a local mock REST API, so changes made through the app are stored in the project's root `db.json` file.

## Features

- View employee ID, name, email, department, designation, and status
- Add employees and edit existing records with form validation
- Delete employees with a confirmation prompt
- Search employees by name
- Filter by department and active/inactive status
- Sort by name or department; employees are ordered by ID descending by default so newly added records appear first
- Show loading and API error states, with a retry option on the employee list
- Display success and error notifications for employee actions

## Requirements

- Node.js and npm compatible with the Angular version used by this project

## Setup and run

From the project root, install the dependencies:

```bash
npm install
```

Start JSON Server in one terminal:

```bash
npm run api
```

This serves the employee collection at `http://localhost:3000/employees` and watches the root `db.json` file.

In a second terminal, start the Angular development server:

```bash
npm start
```

Open `http://localhost:4200/`. Keep both servers running while using the dashboard.

## Routes

- `/employees` — employee list
- `/employees/add` — add an employee
- `/employees/edit/:id` — edit the employee with the specified ID

## Data

The JSON Server script uses the root `db.json`. Editing `src/db.json` does not change the data served by `npm run api`. JSON Server assigns IDs to newly added records.

## Tests and build

Run the employee list and form tests:

```bash
npm test -- --include src/app/components/employee-list/employee-list.spec.ts --include src/app/components/employee-form/employee-form.spec.ts --watch=false
```

Build the application with:

```bash
npm run build
```

The current SSR build configuration needs a render mode or prerender parameters for the `/employees/edit/:id` route; without that configuration, the build reports that `getPrerenderParams` is missing.
