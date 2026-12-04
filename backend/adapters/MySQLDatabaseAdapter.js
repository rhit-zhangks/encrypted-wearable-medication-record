
const mysql = require('mysql2/promise');
const DatabaseAdapter = require('./DatabaseAdapter');

class MySQLDatabaseAdapter extends DatabaseAdapter {
    constructor() {
        super();

        this.pool = mysql.createPool({
            host: process.env.DB_HOST,
            port: Number(process.env.DB_PORT),
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            allowPublicKeyRetrieval: true,  //remove if proper RSA connection is set up
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
    }

    async getPatient(patientId) {
        const [rows] = await this.pool.execute(
            `SELECT patient_id, full_name
            FROM patients
            WHERE patient_id = ?`,
            [patientId]
        );
        return rows[0] || null;
    }

    async getPrescriptions(patientId) {
        const [resultSets] = await this.pool.execute(
            'CALL list_prescriptions(?)',
            [patientId]
        );
        return resultSets[0];
    }

    async getUserLogin(username) {
        const [rows] = await this.pool.execute(
            `SELECT user_id, patient_id, username, password
            FROM users
            WHERE username = ?`,
            [username]
        );

        return rows[0] || null;
    }

    async getUsernameByUserId(userId) {
    const [rows] = await this.pool.execute(
        'SELECT username FROM users WHERE user_id = ?',
        [userId]
    );

    return rows[0]?.username ?? null;
}
}
module.exports = MySQLDatabaseAdapter;
