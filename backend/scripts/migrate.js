require('dotenv').config();

const mysql = require('mysql2/promise');
const fs = require('fs/promises');
const path = require('path');

const migrationsDir = path.join(__dirname, '../../db/migrations');

async function createMigrationTable(connection) {
    await connection.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            migration_name VARCHAR(255) NOT NULL UNIQUE,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

async function getMigrationFiles() {
    const files = await fs.readdir(migrationsDir);

    return files
        .filter(f => f.endsWith('.sql'))
        .sort();
}

async function getAppliedMigrations(connection) {
    const [rows] = await connection.query(
        'SELECT migration_name FROM schema_migrations'
    );

    return new Set(rows.map(row => row.migration_name));
}

async function recordMigration(connection, filename) {
    await connection.execute(
        'INSERT INTO schema_migrations (migration_name) VALUES (?)',
        [filename]
    );
}

function getPendingMigrations(migrationFiles, appliedMigrations) {
    return migrationFiles.filter(file => !appliedMigrations.has(file));
}

async function executeMigration(connection, filename) {
    const filePath = path.join(migrationsDir, filename);
    const sql = await fs.readFile(filePath, 'utf8');

    console.log(`Applying migration: ${filename}`);

    await connection.query(sql);
    await recordMigration(connection, filename);

    console.log(`Successfully applied: ${filename}`);
}

async function runPendingMigrations(connection, pendingMigrations) {
    if (pendingMigrations.length === 0) {
        console.log('Database is up to date.');
        return;
    }

    console.log(`Found ${pendingMigrations.length} pending migration(s).`);

    for (const file of pendingMigrations) {
        try {
            await executeMigration(connection, file);
        } catch (error) {
            throw new Error(`Failed to apply ${file}: ${error.message}`);
        }
    }

    console.log('All migrations applied successfully.');
}

async function migrate() {
    if (process.argv.length > 2) {
        throw new Error('Usage: node scripts/migrate.js');
    }

    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.MIGRATION_DB_USER,
        password: process.env.MIGRATION_DB_PASSWORD,
        database: process.env.DB_NAME,
        multipleStatements: true,
        allowPublicKeyRetrieval: true // local development only
    });

    try {
        console.log('Connected to database.');

        await createMigrationTable(connection);
        console.log('Migration table ready.');

        const migrationFiles = await getMigrationFiles();
        const appliedMigrations = await getAppliedMigrations(connection);

        console.log('Checking for pending migrations...');
        const pendingMigrations = getPendingMigrations(
            migrationFiles,
            appliedMigrations
        );

        await runPendingMigrations(connection, pendingMigrations);
    } finally {
        await connection.end();
    }
}

migrate().catch(error => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
});