require('dotenv').config();

const mysql = require('mysql2/promise');
const fs = require('fs/promises');
const path = require('path');

async function migrate() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
    });

    try {
        console.log('Connected to database.');
    } finally {
        await connection.end();
    }
}

migrate().catch(error => {
    console.error('Migration failed:', error.message);
    process.exitCode = 1;
});