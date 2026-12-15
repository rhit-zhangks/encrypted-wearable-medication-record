# Encrypted Wearable Medication Record
This is a senior capstone project!

- make sure you have node and npm installed, this project requires a node version of at least v22. It's recommended to get the most recent v26 LTS [from here](https://nodejs.org/en/download/archive/v26.13.0)

## running the frontend
- `cd frontend` then `npm i` to install packages
- run `npm start` to host the site locally at [http://localhost:4200](http://localhost:4200/login)

## setting up the backend
- `cd backend` then `npm i` to install packages
Install version `8.0.46`, file `mysql-installer-community-8.0.46.0.msi` at [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/), or [https://dev.mysql.com/downloads/mysql/8.0.html](https://dev.mysql.com/downloads/mysql/8.0.html) for macs
- When running the installation, once you are prompted to choose a password, choose something that you'll remember(this will be the root user). Don't worry about creating an account.
- Use defaults for everything
- Once completed, launch the MySQL workbench
- `database -> connect to database`. Use local instance for `stored connection`
- enter password from before on next page
- copy `.env.example` to `.env` in `backend` or update your existing `.env`. Set both passwords and `SESSION_SECRET`. Note that MySQL requires passwords to be 8 characters long and have a number and special character.
- open `db/MySQL_setup.sql` in MySQL Workbench as root, replace the two password placeholders in the query tab with the matching values that you put into `.env`, and execute it.
- run `node scripts/migrate.js` in the command line terminal while in the `backend` directory (you should already be in here) to apply all pending migrations in order. For future updates, rerun this command to apply new migrations.
- to add a demo user, patient, and prescriptions, execute `MySQL_insert_demo_data.sql`

## running the backend
- run `node server.js` to host the backend server. Make sure to do this before any testing with the backend-frontend connection.
- for testing, run `npm test`