-- script to insert fake patients, users, and prescriptions
USE medication_record;

START TRANSACTION;

INSERT INTO patients (full_name)
VALUES ('John Demo');

SET @demo_patient_id = LAST_INSERT_ID();

INSERT INTO users (patient_id, username, password, role)
VALUES (@demo_patient_id, 'john_demo', 'demo-pass', 'patient');

INSERT INTO patients (full_name)
VALUES ('Jane Demo');

SET @jane_patient_id = LAST_INSERT_ID();

INSERT INTO users (patient_id, username, password, role)
VALUES (@jane_patient_id, 'jane_demo', 'demo-pass', 'patient');

INSERT INTO patients (full_name)
VALUES ('John2 Demo');

SET @john2_patient_id = LAST_INSERT_ID();

INSERT INTO users (patient_id, username, password, role)
VALUES (@john2_patient_id, 'john2_demo', 'demo-pass', 'patient');

INSERT INTO users (patient_id, username, password, role)
VALUES
    (NULL, 'ems_test', 'ems-pass', 'ems'),
    (NULL, 'ems_test2', 'ems-pass', 'ems');

INSERT INTO users (patient_id, username, password, role)
VALUES (NULL, 'caregiver_test', 'caregiver-pass', 'caregiver');

SET @caregiver_user_id = LAST_INSERT_ID();

INSERT INTO caregiver_patient_access (caregiver_user_id, patient_id)
VALUES (@caregiver_user_id, @demo_patient_id), (@caregiver_user_id, @jane_patient_id);

INSERT INTO prescriptions (
    patient_id,
    prescription_name,
    common_name,
    isPrescription,
    `usage`,
    prescribing_doctor,
    prescription_date,
    dosage_amount,
    dosage_unit,
    frequency,
    last_verifier,
    verification_date
)
VALUES
    (
        @demo_patient_id,
        'Demo Prescription A',
        'Demo A',
        true,
        'Test data for the medication table',
        'Dr. John Example',
        '2026-12-01',
        10.00,
        'mg',
        'Demo schedule A',
        'John Example',
        '2026-12-02'
    ),
    (
        @demo_patient_id,
        'Demo Prescription B',
        NULL,
        true,
        'Test data with no common name',
        'Dr. John Example',
        '2026-12-02',
        2.50,
        'mL',
        'Demo schedule B',
        'John Example',
        '2026-12-03'
    );

INSERT INTO prescriptions (
    patient_id,
    prescription_name,
    common_name,
    isPrescription,
    `usage`,
    prescribing_doctor,
    prescription_date,
    dosage_amount,
    dosage_unit,
    frequency,
    last_verifier,
    verification_date
)
VALUES (
    @jane_patient_id,
    'Demo Prescription C',
    'Demo C',
    false,
    'Test OTC for Jane Demo',
    'Dr. Jane Example',
    '2026-12-04',
    5.00,
    'mg',
    'Once daily',
    'Jane Example',
    '2026-12-05'
);

INSERT INTO prescriptions (
    patient_id,
    prescription_name,
    common_name,
    isPrescription,
    `usage`,
    prescribing_doctor,
    prescription_date,
    dosage_amount,
    dosage_unit,
    frequency,
    last_verifier,
    verification_date
)
VALUES (
    @john2_patient_id,
    'Demo Prescription D',
    'Demo D',
    true,
    'Test prescription for John2 Demo',
    'Dr. John2 Example',
    '2026-12-04',
    20.00,
    'mg',
    'Twice daily',
    'John2 Example',
    '2026-12-05'
);

COMMIT;

SELECT @demo_patient_id AS patient_id,
        @jane_patient_id AS jane_patient_id,
        @john2_patient_id AS john2_patient_id,
        @caregiver_user_id AS caregiver_user_id;

-- Display all demo accounts.
SELECT user_id, username, patient_id, role
FROM users
WHERE username IN (
    'john_demo',
    'jane_demo',
    'john2_demo',
    'ems_test',
    'ems_test2',
    'caregiver_test'
);

SELECT
    u.username AS caregiver,
    p.full_name AS authorized_patient,
    cpa.patient_id
FROM caregiver_patient_access cpa
JOIN users u ON cpa.caregiver_user_id = u.user_id
JOIN patients p ON cpa.patient_id = p.patient_id
WHERE u.username = 'caregiver_test';