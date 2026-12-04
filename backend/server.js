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
            patientId: user.patient_id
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

app.

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
