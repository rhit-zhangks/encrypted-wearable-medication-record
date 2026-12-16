USE medication_record;

START TRANSACTION;

SET @demo_patient_id = (
    SELECT patient_id
    FROM users
    WHERE username = 'john_demo'
);

INSERT INTO patients (full_name)
SELECT 'John Demo'
WHERE @demo_patient_id IS NULL;

SET @demo_patient_id = COALESCE(
    @demo_patient_id,
    LAST_INSERT_ID()
);

-- john_demo has password "demo-pass"
INSERT INTO users (patient_id, username, password, role)
VALUES (@demo_patient_id, 'john_demo', '$argon2id$v=19$m=65536,t=3,p=4$uhdvyUC5DJjSKKSQfZJtzA$XwuaVQOrL78yPSwKuTgOce0zuwdRnIsVCt53zVIlVJ8', 'patient')
AS new
ON DUPLICATE KEY UPDATE
    password = new.password;

SET @jane_patient_id = (
    SELECT patient_id
    FROM users
    WHERE username = 'jane_demo'
);

INSERT INTO patients (full_name)
SELECT 'Jane Demo'
WHERE @jane_patient_id IS NULL;

SET @jane_patient_id = COALESCE(
    @jane_patient_id,
    LAST_INSERT_ID()
);

-- jane_demo has password "demo-pass"
INSERT INTO users (patient_id, username, password, role)
VALUES (@jane_patient_id, 'jane_demo', '$argon2id$v=19$m=65536,t=3,p=4$bBdpC3UStYG/u+ZQINSLEA$f87DpYCDhKmPE8R6RJN59qtIbRcaOHAaQ4tIioHctsA', 'patient')
AS new
ON DUPLICATE KEY UPDATE
    password = new.password;

SET @john2_patient_id = (
    SELECT patient_id
    FROM users
    WHERE username = 'john2_demo'
);

INSERT INTO patients (full_name)
SELECT 'John2 Demo'
WHERE @john2_patient_id IS NULL;

SET @john2_patient_id = COALESCE(
    @john2_patient_id,
    LAST_INSERT_ID()
);

-- john2_demo has password of "demo-pass"
INSERT INTO users (patient_id, username, password, role)
VALUES (@john2_patient_id, 'john2_demo', '$argon2id$v=19$m=65536,t=3,p=4$D5gXjrA8DCKeE9UPD0JLiQ$0q6OgtWM5fAox29WoCE9jTxBKNa4uKS+GE9zHYnoRHE', 'patient')
AS new
ON DUPLICATE KEY UPDATE
    password = new.password;

-- rename the old EMS account if the new username is available
UPDATE users AS old_ems
LEFT JOIN users AS new_ems
    ON new_ems.username = 'ems2_test'
SET old_ems.username = 'ems2_test'
WHERE old_ems.username = 'ems_test2'
    AND old_ems.role = 'ems'
    AND new_ems.user_id IS NULL;

-- both ems users have password of "ems-pass"
INSERT INTO users (patient_id, username, password, role)
VALUES
    (NULL, 'ems_test', '$argon2id$v=19$m=65536,t=3,p=4$bNF9PiOPquZZxdzDjqSHug$+ykrnTOLvheMACSfrcBC0EaUWyarLs9XwY1g9VJtRfQ', 'ems'),
    (NULL, 'ems2_test', '$argon2id$v=19$m=65536,t=3,p=4$nKQZ4JUZd4ZSo3NSTiwvCg$PDvt+nCC1b7mcbWy/bR8z8XuaWfLkJ6dcXZtDIlGVJE', 'ems')
AS new
ON DUPLICATE KEY UPDATE
    password = new.password;

-- caregiver_test has password of caregiver-pass
INSERT INTO users (patient_id, username, password, role)
VALUES (NULL, 'caregiver_test', '$argon2id$v=19$m=65536,t=3,p=4$wCjRo6gEFi+3qPMOnZSVJA$MmwuTmgcpf8kRNBIyZCEE/Y8vNOM3Hd6fqm0bf+v0Lc', 'caregiver')
AS new
ON DUPLICATE KEY UPDATE
    password = new.password;

SET @caregiver_user_id = (
    SELECT user_id
    FROM users
    WHERE username = 'caregiver_test'
);

INSERT INTO caregiver_patient_access (caregiver_user_id, patient_id)
VALUES
    (@caregiver_user_id, @demo_patient_id),
    (@caregiver_user_id, @jane_patient_id)
AS new
ON DUPLICATE KEY UPDATE
    patient_id = new.patient_id;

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
SELECT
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
FROM patients AS p
LEFT JOIN prescriptions AS existing
    ON existing.patient_id = p.patient_id
    AND existing.prescription_name = 'Demo Prescription A'
WHERE p.patient_id = @demo_patient_id
    AND existing.prescription_id IS NULL;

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
SELECT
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
FROM patients AS p
LEFT JOIN prescriptions AS existing
    ON existing.patient_id = p.patient_id
    AND existing.prescription_name = 'Demo Prescription B'
WHERE p.patient_id = @demo_patient_id
    AND existing.prescription_id IS NULL;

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
SELECT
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
FROM patients AS p
LEFT JOIN prescriptions AS existing
    ON existing.patient_id = p.patient_id
    AND existing.prescription_name = 'Demo Prescription C'
WHERE p.patient_id = @jane_patient_id
    AND existing.prescription_id IS NULL;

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
SELECT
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
FROM patients AS p
LEFT JOIN prescriptions AS existing
    ON existing.patient_id = p.patient_id
    AND existing.prescription_name = 'Demo Prescription D'
WHERE p.patient_id = @john2_patient_id
    AND existing.prescription_id IS NULL;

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
    'ems2_test',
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
