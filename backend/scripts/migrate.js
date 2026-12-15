require('dotenv').config();

const mysql = require('mysql2/promise');
const fs = require('fs/promises');
const path = require('path');

async function createMigrationTable(connection) {
    await connection.query(`
        CREATE TABLE IF NOT EXISTS schema_migrations (
            id INT AUTO_INCREMENT PRIMARY KEY,
            migration_name VARCHAR(255) NOT NULL UNIQUE,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `);
}

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.MIGRATION_DB_USER,
        password: process.env.MIGRATION_DB_PASSWORD,
        database: process.env.DB_NAME,
        allowPublicKeyRetrieval: true // local development only
    });

    try {
        console.log('Connected to database.');

        await createMigrationTable(connection);
        console.log('Migration table ready.');
    } finally {
        await connection.end();
    }
}

migrate().catch(error => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
});