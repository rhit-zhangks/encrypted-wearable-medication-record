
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

    async getPrescriptionsByType(patientId, isPrescription) {
        const [resultSets] = await this.pool.execute(
            'CALL list_prescriptions_by_type(?, ?)',
            [patientId, isPrescription]
        );
        return resultSets[0];
    }

    async getUserLogin(username) {
        const [rows] = await this.pool.execute(
            `SELECT user_id, patient_id, username, password, role
            FROM users
            WHERE username = ?`,
            [username]
        );

        return rows[0] || null;
    }

    async getUsernameByUserId(userId, patientId) {
        const [rows] = await this.pool.execute(
            'SELECT username FROM users WHERE user_id = ? AND patient_id = ?',
            [userId, patientId]
        );
        return rows[0]?.username ?? null;
    }

    async hasCaregiverAccess(caregiverUserId, patientId) {
        const [rows] = await this.pool.execute(
            `SELECT 1
            FROM caregiver_patient_access
            WHERE caregiver_user_id = ?
            AND patient_id = ?`,
            [caregiverUserId, patientId]
        );
        return rows.length > 0;
    }

    async createPrescription(patientId, prescription, verifierUsername) {
        const [resultSets] = await this.pool.execute(
            'CALL create_prescription(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                patientId,
                prescription.prescription_name,
                prescription.common_name ?? null,
                prescription.isPrescription,
                prescription.usage,
                prescription.prescribing_doctor,
                prescription.prescription_date,
                prescription.dosage_amount,
                prescription.dosage_unit,
                prescription.frequency,
                verifierUsername
            ]
        );

        return resultSets[0][0].prescription_id;
    }

    async updatePrescription(patientId, prescriptionId, changes, verifierUsername) {
        const [resultSets] = await this.pool.execute(
            'CALL update_prescription(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [
                patientId,
                prescriptionId,
                changes.prescription_name ?? null,
                Object.hasOwn(changes, 'common_name'),
                changes.common_name ?? null,
                changes.isPrescription ?? null,
                changes.usage ?? null,
                changes.prescribing_doctor ?? null,
                changes.prescription_date ?? null,
                changes.dosage_amount ?? null,
                changes.dosage_unit ?? null,
                changes.frequency ?? null,
                verifierUsername
            ]
        );

        return resultSets[0][0]?.prescription_id ?? null;
    }

    async deletePrescription(patientId, prescriptionId) {
        const [resultSets] = await this.pool.execute(
            'CALL delete_prescription(?, ?)',
            [patientId, prescriptionId]
        );

        return resultSets[0][0].deleted_count > 0;
    }
    async searchPrescriptions(patientId, query) {
        const [rows] = await this.pool.execute(
            'CALL search_prescriptions(?, ?)',
            [patientId, query]
        );
        return rows[0];
    }

    async close() {
        await this.pool.end();
    }
}
module.exports = MySQLDatabaseAdapter;
