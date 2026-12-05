USE medication_record;

START TRANSACTION;

INSERT INTO patients (full_name)
VALUES ('John Demo');

SET @demo_patient_id = LAST_INSERT_ID();

INSERT INTO users (patient_id, username, password)
VALUES (@demo_patient_id, 'john_demo', 'demo-pass');

INSERT INTO prescriptions (
    patient_id,
    prescription_name,
    common_name,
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
        'Test data with no common name',
        'Dr. John Example',
        '2026-12-02',
        2.50,
        'mL',
        'Demo schedule B',
        'John Example',
        '2026-12-03'
    );

COMMIT;

SELECT @demo_patient_id AS patient_id;