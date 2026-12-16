const express = require('express');
const cors = require('cors');
const path = require('path');
const dotenv = require('dotenv');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');
const { verifyPassword } = require('./utils/passwordUtils');

dotenv.config({
    path: path.join(__dirname, '.env')
});

const MySQLDatabaseAdapter =
    require('./adapters/MySQLDatabaseAdapter');
const app = express();
app.set('trust proxy', 1);
const PORT = 3000;
const db = new MySQLDatabaseAdapter();

app.use(helmet({
    strictTransportSecurity: false
}));

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,

    createDatabaseTable: false,

    clearExpired: true,
    checkExpirationInterval: 15 * 60 * 1000,
    expiration: 60 * 60 * 1000
});

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 25, //high enough that we won't hit it when testing
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
    }
});

const allowedOrigins = [
    'http://localhost:4200',
    // Add production origin here when ready
];

app.use(cors({
    origin: allowedOrigins,
    credentials: true
}));
app.use(session({
    name: 'connect.sid',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true, //prevents JavaScript from reading our cookie
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: 'lax',
        maxAge: 60 * 60 * 1000 // 1 hour
    }
}));
app.use(express.json());
app.use('/api/patients', (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
});

app.get('/api/health', (req, res) => {
    res.json({
        message: 'Backend is running!'
    });
});

app.post('/api/login', loginLimiter, async (req, res) => {
    try {
        const { username, password, patientId } = req.body;

        if (!username || !password || patientId == null || patientId === '') {
            return res.status(400).json({
                success: false,
                message: "Username and password are required"
            });
        }

        const requestedPatientId = Number(patientId);
        if (!Number.isSafeInteger(requestedPatientId) ||
            requestedPatientId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid patient ID"
            });
        }
        const user = await db.getUserLogin(username);

        if (!user || user.username !== username ||
            !(await verifyPassword(user.password, password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password"
            });
        }

        const patient = await db.getPatient(requestedPatientId);
        if (!patient) {
            return res.status(404).json({
                success: false,
                message: "Patient record not found"
            });
        }
        // Check whether this account is allowed to access this patient.
        if (user.role === 'patient') {
            if (Number(user.patient_id) !== requestedPatientId) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to access this patient record"
                });
            }
        }
        else if (user.role === 'ems') {
            // EMS accounts may access the patient identified by the device.
        }
        else if (user.role === 'caregiver') {
            const hasAccess = await db.hasCaregiverAccess(
                user.user_id,
                requestedPatientId
            );
            if (!hasAccess) {
                return res.status(403).json({
                    success: false,
                    message: 'You are not authorized to access this patient record'
                });
            }
        }
        else {
            // Other roles.
            return res.status(403).json({
                success: false,
                message: "This account is not authorized to access patient records"
            });
        }

    req.session.regenerate((error) => {
        if (error) {
            console.error('Could not regenerate session:', error);
            return res.status(500).json({
                success: false,
                message: 'Could not establish login session.'
            });
        }

        req.session.user = {
            userId: user.user_id,
            patientId: user.patient_id,
            requestedPatientId: requestedPatientId,
            role: user.role
        };
        req.session.save((saveError) => {
            if (saveError) {
                console.error('Could not save session:', saveError);
                return res.status(500).json({
                    success: false,
                    message: 'Could not establish login session.'
                });
            }
            return res.json({
                success: true,
                message: 'Login successful',
                patientId: requestedPatientId,
                role: user.role
            });
        });
    });

    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Database error"
        });
    }
});

function requireAuth(req, res, next) {
    if (!req.session.user) {
        return res.status(401).json({
            message: 'You must log in first.'
        });
    }
    next();
}

async function requirePatientAccess(req, res, next) {
    const { role, patientId, requestedPatientId, userId } = req.session.user;
    const requestedId = Number(req.params.patientId);
    // Only allow access to the patient identified during login.
    if (!Number.isSafeInteger(requestedId) || requestedId <= 0 || requestedId !== Number(requestedPatientId)) {
        return res.status(403).json({message: 'Unauthorized access to record.'});
    }
    // Patients can only access their own record.
    if (role === 'patient') {
        if (Number(patientId) !== requestedId) {
            return res.status(403).json({message: 'Unauthorized access to record.'});
        }
        return next();
    }
    // EMS can access the patient identified by the device.
    if (role === 'ems') {
        return next();
    }
    // Caregivers can only access assigned patients.
    if (role === 'caregiver') {
        try {
            const hasAccess = await db.hasCaregiverAccess(userId, requestedId);
            if (!hasAccess) {
                return res.status(403).json({message: 'You are not authorized to access this patient record.'});
            }
            return next();
        } catch (error) {
            console.error('Caregiver access check failed:', error);
            return res.status(500).json({message: 'Could not verify caregiver access.'});
        }
    }
    return res.status(403).json({message: 'Unauthorized access to record.'});
}

function requirePatientRole(req, res, next) {
    if (req.session.user.role !== 'patient' && req.session.user.role !== 'caregiver') {
        return res.status(403).json({
            message: 'EMS accounts can\'t modify prescriptions.'
        });
    }
    next();
}

app.get('/api/session', requireAuth, (req, res) => {
    res.json({
        loggedIn: true,
        patientId: req.session.user.patientId,
        requestedPatientId: req.session.user.requestedPatientId,
        role: req.session.user.role
    });
});

app.post('/api/logout', (req, res) => {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error);
            return res.status(500).json({
                message: 'Could not log out.'
            });
        }
        res.clearCookie('connect.sid');
        return res.json({
            success: true,
            message: 'Logged out successfully.'
        });
    });
});

app.use('/api/patients/:patientId', requireAuth, requirePatientAccess);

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

app.post('/api/patients/:patientId/prescriptions', requirePatientRole, async (req, res) => {
    const { patientId: patientIdText } = req.params;
    const patientId = Number(patientIdText);

    const body = req.body;
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
        return res.status(400).json({ message: 'Request body must be a JSON object.' });
    }

    const userId = req.session.user.userId;

    if (!hasValidPrescriptionIds(userId, patientIdText)) {
        return res.status(400).json({ message: 'Provide valid patientId and userId values.' });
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

    const missingFields = requiredFields.filter((field) => isMissingOrBlank(body[field]));

    if (missingFields.length > 0) {
        return res.status(400).json({
            message: 'Fill in the required fields.',
            missingFields
        });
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

app.patch('/api/patients/:patientId/prescriptions/:prescriptionId', requirePatientRole, async (req, res) => {
    const { patientId, prescriptionId } = req.params;
    const changes = req.body ?? {};
    const userId = req.session.user.userId;

    if (!hasValidPrescriptionIds(userId, patientId, prescriptionId)) {
        return res.status(400).json({ message: 'Provide valid patientId, prescriptionId, and userId values.' });
    }

    const editableFields = [
        'prescription_name', 'common_name', 'usage', 'prescribing_doctor',
        'prescription_date', 'dosage_amount', 'dosage_unit', 'frequency'
    ];
    const fields = Object.keys(changes);
    if (!fields.length || fields.some((field) => !editableFields.includes(field))) {
        return res.status(400).json({ message: 'Send one or more editable prescription fields.' });
    }

    try {
        const username = await db.getUsernameByUserId(userId, Number(patientId));
        if (username === null) {
            return res.status(404).json({ message: 'User not found for this patient.' });
        }

        const updatedId = await db.updatePrescription(Number(patientId), Number(prescriptionId), changes, username);
        if (updatedId === null) {
            return res.status(404).json({ message: 'Prescription not found for this patient.' });
        }

        return res.json({ prescription_id: updatedId });
    } catch (error) {
        console.error('Could not update prescription:', error.code);
        return res.status(500).json({ message: 'Could not update prescription.' });
    }
});

app.delete('/api/patients/:patientId/prescriptions/:prescriptionId', requirePatientRole, async (req, res) => {
    const { patientId, prescriptionId } = req.params;
    const userId = req.session.user.userId;

    if (!hasValidPrescriptionIds(userId, patientId, prescriptionId)) {
        return res.status(400).json({ message: 'Provide valid patientId, prescriptionId, and userId values.' });
    }

    try {
        const username = await db.getUsernameByUserId(userId, Number(patientId));
        if (username === null) {
            return res.status(404).json({ message: 'User not found for this patient.' });
        }

        const deleted = await db.deletePrescription(Number(patientId), Number(prescriptionId));
        if (!deleted) {
            return res.status(404).json({ message: 'Prescription not found for this patient.' });
        }

        return res.status(204).end();
    } catch (error) {
        console.error('Could not delete prescription:', error.code);
        return res.status(500).json({ message: 'Could not delete prescription.' });
    }
});

function hasValidPrescriptionIds(userId, ...routeIds) {
    const ids = [userId, ...routeIds];
    return Number.isInteger(userId) &&
        ids.every((id) => /^[1-9]\d*$/.test(id) && Number(id) <= 2147483647);
}

function isMissingOrBlank(value) {
    return value == null || (typeof value === 'string' && value.trim() === '');
}

sessionStore.onReady()
    .then(() => {
        console.log('MySQL session store is ready.');

        app.listen(PORT, () => {
            console.log(`Server running on http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.error('Could not initialize MySQL session store:', error);
        process.exit(1);
    });
