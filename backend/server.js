const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config({
    path: path.join(__dirname, '.env')
});

const MySQLDatabaseAdapter =
    require('./adapters/MySQLDatabaseAdapter');
const app = express();
const PORT = 3000;
const db = new MySQLDatabaseAdapter();

app.use(cors({
    origin: 'http://localhost:4200'
}));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend is running!'
    });
});

app.post('/api/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password are required"
            });
        }

        const user = await db.getUserLogin(username);

        if (!user || user.username !== username ||
            user.password !== password) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        return res.json({
            success: true,
            message: "Login successful",
            patientId: user.patient_id,
            userId: user.user_id
        });

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Database error"
        });
    }
});

app.get('/api/patients/:patientId', async (req, res) => {
    try {
        const patient = await db.getPatient(
            req.params.patientId
        );

        if (!patient) {
            return res.status(404).json({
                message: 'Patient not found'
            });
        }

        res.json(patient);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Database error'
        });
    }
});


app.get('/api/patients/:patientId/prescriptions', async (req, res) => {
    try {
        const prescriptions = await db.getPrescriptions(
            req.params.patientId
        );

        res.json(prescriptions);
    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: 'Database error'
        });
    }
});

app.post('/api/patients/:patientId/prescriptions', async (req, res) => {
    const patientIdText = req.params.patientId;
    const patientId = Number(patientIdText);

    if (!/^[1-9]\d*$/.test(patientIdText) || patientId > 2147483647) {
        return res.status(400).json({
            message: 'patientId must be a positive MySQL INT.'
        });
    }

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'Request body must be a JSON object.' });
    }

    const requiredFields = [
        'prescription_name',
        'usage',
        'prescribing_doctor',
        'prescription_date',
        'dosage_amount',
        'dosage_unit',
        'frequency'
    ];

    const missingFields = requiredFields.filter((field) => {
        const value = body[field];
        return value == null || (typeof value === 'string' && value.trim() === '');
    });

    if (missingFields.length > 0) {
        return res.status(400).json({
            message: 'Fill in the required fields.',
            missingFields
        });
    }

    const userId = body.userId;
    if (!Number.isInteger(userId) || userId < 1 || userId > 2147483647) {
        return res.status(400).json({ message: 'userId must be a positive MySQL INT.' });
    }

    try {
        const verifierUsername = await db.getUsernameByUserId(userId, patientId);
        if (verifierUsername === null) {
            return res.status(404).json({ message: 'User not found for this patient.' });
        }

        const prescriptionId = await db.createPrescription(patientId, body, verifierUsername);
        return res.status(201).json({ prescription_id: prescriptionId });
    } catch (error) {
        console.error('Could not create prescription:', error.code);
        return res.status(500).json({ message: 'Could not create prescription.' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
