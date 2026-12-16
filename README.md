# Encrypted Wearable Medication Record

- Make sure you have node and npm installed, this project requires a node version of at least v22. It's recommended to get the most recent v26 LTS [from here](https://nodejs.org/en/download/archive/v26.13.0)

## Running the frontend
- Use `cd frontend` then `npm i` to install packages
- Run `npm start` to host the site locally at [http://localhost:4200](http://localhost:4200/login)

## setting up the backend
- Use `cd backend` then `npm i` to install packages
Install version `8.0.46`, file `mysql-installer-community-8.0.46.0.msi` at [https://dev.mysql.com/downloads/installer/](https://dev.mysql.com/downloads/installer/), or [https://dev.mysql.com/downloads/mysql/8.0.html](https://dev.mysql.com/downloads/mysql/8.0.html) for macs
- When running the installation, once you are prompted to choose a password, choose something that you'll remember(this will be the root user). Don't worry about creating an account.
- Use defaults for everything
- Once completed, launch the MySQL workbench
- `database -> connect to database`. Use local instance for `stored connection`
- Enter password from before on next page
- Copy `.env.example` to `.env` in `backend` or update your existing `.env`. Set both passwords and `SESSION_SECRET`. Set `COOKIE_SECURE=false` for local development. Note that MySQL requires passwords to be 8 characters long and have a number and special character.
- Open `db/MySQL_setup.sql` in MySQL Workbench as root, replace the two password placeholders in the query tab with the matching values that you put into `.env`, and execute it.
- Run `node scripts/migrate.js` in the command line terminal while in the `backend` directory (you should already be in here) to apply all pending migrations in order. For future updates, rerun this command to apply new migrations.
- To add a demo user, patient, and prescriptions, execute `MySQL_insert_demo_data.sql`

## running the backend
- Run `node server.js` to host the backend server. Make sure to do this before any testing with the backend-frontend connection.
- For testing, run `npm test`

## Deploying/updating the VM
- The deployed application uses Nginx to host the frontend and forward API requests to the backend.
- The backend runs as a systemd service named `medication-record`.
- The deployed website is available at [https://unionewmr.csse.rose-hulman.edu](https://unionewmr.csse.rose-hulman.edu).
- The VM has its own `.env` file in the `backend` directory. Do not overwrite it or commit it to Git. Keep `COOKIE_SECURE=true` on the VM; localhost should use `COOKIE_SECURE=false`.
- The backend uses `app.set('trust proxy', 1)` so Express recognizes HTTPS requests forwarded by Nginx.

## updating the VM after changes are merged into main
- Stop the backend and Nginx before updating. Run `sudo systemctl stop medication-record` then `sudo systemctl stop nginx`
- Pull the latest changes via the following: 
```
cd ~/encrypted-wearable-medication-record
git fetch main
git pull origin main
```
- Install frontend dependencies with `cd frontend` and `npm install`
- Build the production frontend with `npm run build -- --configuration production`
- Copy the production build to the Nginx directory via the following:
```
sudo cp -r dist/encrypted-wearable-medication-record/browser/. /var/www/medication-record/
sudo chown -R root:root /var/www/medication-record
sudo find /var/www/medication-record -type d -exec chmod 755 {} \;
sudo find /var/www/medication-record -type f -exec chmod 644 {} \;
```
- Install backend dependencies with `cd ../backend` and `npm install`
- Apply any new database migrations with `node scripts/migrate.js`
- If demo accounts need to be created or their passwords reset, run `mysql -u medication_migrator -p < db/MySQL_insert_demo_data.sql` This resets the demo accounts to their documented demo passwords and inserts any missing demo prescriptions.
- Start the backend with `sudo systemctl start medication-record`
- Check that the backend is running with `sudo systemctl status medication-record` look for `Active: active (running)`.
- Test the Nginx configuration with `sudo nginx -t`
- Start Nginx with `sudo systemctl start nginx`
- Test the deployed website at [https://unionewmr.csse.rose-hulman.edu](https://unionewmr.csse.rose-hulman.edu).
- Test the backend at [https://unionewmr.csse.rose-hulman.edu/api/health](https://unionewmr.csse.rose-hulman.edu/api/health). It should return `{"message":"Backend is running!"}`.

## managing VM services
- To start, stop, restart, or check the backend, use:
```
sudo systemctl start medication-record
sudo systemctl stop medication-record
sudo systemctl restart medication-record
sudo systemctl status medication-record
```
- To view recent backend logs, use `sudo journalctl -u medication-record -n 50`
- To continuously follow backend logs, use `sudo journalctl -u medication-record -f`
- To start, stop, restart, or check Nginx for the frontend, use:
```
sudo systemctl start nginx
sudo systemctl stop nginx
sudo systemctl restart nginx
sudo systemctl status nginx
```
- Run `sudo nginx -t` to test the Nginx configuration before restarting it.

## HTTPS certificate renewal
- The VM uses Certbot and Let's Encrypt to manage its HTTPS certificate.
- Certificate renewal is scheduled automatically.
- To test certificate renewal, run `sudo certbot renew --dry-run`.
- To check the automatic renewal timer, run `systemctl list-timers | grep certbot`.
- Manual renewal shouldn't be neccesary.