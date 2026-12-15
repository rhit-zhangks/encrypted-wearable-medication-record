# Encrypted Wearable Medication Record

Senior capstone project with an Angular frontend, a Node.js backend, and MySQL.
Use synthetic data for local development. The current login code compares plaintext passwords.

## Prerequisites

- Node.js with npm. The pinned Angular CLI supports Node.js 22.22.3 or later in the 22.x line, 24.15.0 or later in the 24.x line, or 26.0.0 and newer.
- MySQL Server 8.0.46 running locally and MySQL Workbench. You need a MySQL administrator account for initial setup.

## Configure the backend

Run these commands from the repository root.

```sh
cd backend
npm ci
```

If you don't already have `backend/.env`, copy [backend/.env.example](backend/.env.example) to `backend/.env`. Replace the example database name and username with the values below.

```dotenv
DB_HOST=localhost
DB_PORT=3306
DB_NAME=medication_record
DB_USER=medication_app
MIGRATION_DB_USER=medication_migrator
```

Set `DB_PASSWORD` and `MIGRATION_DB_PASSWORD` to separate passwords for the two accounts. Quote passwords containing `#`. Set `SESSION_SECRET` to a long random value. Keep secrets out of Git.

## Set up MySQL

**Already ran migrations 001–005?** Skip the schema and demo imports. If you already have both accounts and their grants, skip the administrator setup too.

### Create the database and accounts

Connect to your local server in Workbench as an administrator. Open [db/MySQL_setup.sql](db/MySQL_setup.sql). In the query tab, replace `REPLACE_WITH_APP_PASSWORD` with your `DB_PASSWORD` value and `REPLACE_WITH_MIGRATION_PASSWORD` with your `MIGRATION_DB_PASSWORD` value. Execute the script without saving passwords to the repository. Existing accounts keep their current passwords.

### Prepare the migration history table

From the `backend` directory, run the following command.

```sh
node scripts/migrate.js
```

**“Migration table ready.” only confirms that the migrator connected and prepared the schema_migrations table.** The script does not yet run SQL files or record migrations you applied manually.

### Import the schema on a fresh database

Connect in Workbench as `medication_migrator`. Set `medication_record` as the default schema by double-clicking it in the Schemas panel. Run the files in [db/migrations](db/migrations) in numerical order, once each.

1. Run `MySQL_001_initial.sql` to create the tables and index.
2. Run `MySQL_002_list_prescriptions_sp.sql` to create the list procedure.
3. For files 003, 004, and 005, use a separate Workbench query tab for each procedure. Add `DELIMITER $$` above `CREATE PROCEDURE`, change the final `END;` to `END$$`, and add `DELIMITER ;` on the next line. Execute the entire tab. Keep these edits in Workbench only. They let Workbench handle semicolons inside the procedure body.

If an import fails, check which tables and procedures already exist before retrying. The history table does not track these manual imports.

### Load demo data

For a demo or the backend database tests, run [db/MySQL_insert_demo_data.sql](db/MySQL_insert_demo_data.sql) once on a fresh local schema. The tests expect specific demo IDs and modify records. Use a disposable development database.

## Run the app

Start the backend from the `backend` directory.

```sh
node server.js
```

The API listens on `http://localhost:3000`. In a second terminal, start the frontend from the repository root.

```sh
cd frontend
npm ci
npm start
```

Open [the home page](http://localhost:4200/). Login requires a patient ID in the URL. On a freshly seeded database, open [the demo login for patient 1](http://localhost:4200/login/1) and sign in with `john_demo` and `demo-pass`.

## Run backend tests

With MySQL running and demo data loaded, run `npm test` from the `backend` directory.
