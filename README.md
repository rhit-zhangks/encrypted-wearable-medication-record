# Encrypted Wearable Medication Record
This is a senior capstone project!

- make sure you have node and npm installed, this project requires a node version of at least v22? It's recommended to get the most recent v26 LTS [from here](https://nodejs.org/en/download/archive/v26.13.0)

## running the frontend
- `cd frontend` then `npm i` to install packages
- run `npm start` to host the site locally at [http://localhost:4200](http://localhost:4200/login)

## setting up the backend
- `cd backend` then `npm i` to install packages
Install version `8.0.46`, file `mysql-installer-community-8.0.46.0.msi` at [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/), or [here](https://dev.mysql.com/downloads/mysql/8.0.html) for macs
- When running the installation, once you are prompted to choose a password, choose something that you'll remember(this will be the root user). Don't worry about creating an account.
- Use defaults for everything
- Once completed, launch the MySQL workbench
- `database -> connect to database`. Use local instance for `stored connection`
- enter password from before on next page
- **One-time reset for developers who ran SQL scripts manually:** stop the backend and back up anything you need. Only on your disposable local MySQL instance, run `DROP DATABASE medication_record;` as root. This deletes all local records. Skip this for new installs and databases already up to date through migration 006.
- copy `.env.example` to `.env` in `backend` or update your existing `.env`. Set both passwords and `SESSION_SECRET`. Dropping the database keeps existing MySQL accounts and passwords.
- open `db/MySQL_setup.sql` in MySQL Workbench as root, replace the two password placeholders in the query tab with the matching values from `.env`, and execute it
- run `node scripts/migrate.js` from `backend` to apply all pending migrations in order. For future updates, rerun this command without resetting the database.
- to add a demo user, patient, and prescriptions, execute `MySQL_insert_demo_data.sql`

## running the backend
- run `node server.js` to host the backend server. Make sure to do this before any testing with the backend-frontend connection.
- for testing, run `npm test`