-- add new OTC vs prescription field, preserving existing OTC flags on databases
-- that already have the column from the manual setup scripts.
SET @add_flag = IF(
    EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = DATABASE() AND table_name = 'prescriptions'
        AND column_name = 'isPrescription'
    ),
    'DO 0',
    'ALTER TABLE prescriptions ADD COLUMN isPrescription BOOLEAN NOT NULL DEFAULT TRUE AFTER common_name'
);
PREPARE add_flag FROM @add_flag;
EXECUTE add_flag;
DEALLOCATE PREPARE add_flag;
ALTER TABLE prescriptions ALTER COLUMN isPrescription DROP DEFAULT;

DROP PROCEDURE IF EXISTS list_prescriptions;
CREATE PROCEDURE list_prescriptions(IN p_patient_id INT)
    SELECT prescription_id, patient_id, prescription_name, common_name, isPrescription, `usage`, prescribing_doctor, prescription_date, dosage_amount, dosage_unit, frequency, last_verifier, verification_date
    FROM prescriptions
    WHERE patient_id = p_patient_id;

DROP PROCEDURE IF EXISTS create_prescription;
CREATE PROCEDURE create_prescription(
    IN p_patient_id INT,
    IN p_prescription_name VARCHAR(255),
    IN p_common_name VARCHAR(255),
    IN p_isPrescription BOOLEAN,
    IN p_usage TEXT,
    IN p_prescribing_doctor VARCHAR(255),
    IN p_prescription_date DATE,
    IN p_dosage_amount DECIMAL(10, 2),
    IN p_dosage_unit VARCHAR(50),
    IN p_frequency VARCHAR(255),
    IN p_last_verifier VARCHAR(255)
)
BEGIN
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
        p_patient_id,
        p_prescription_name,
        p_common_name,
        p_isPrescription,
        p_usage,
        p_prescribing_doctor,
        p_prescription_date,
        p_dosage_amount,
        p_dosage_unit,
        p_frequency,
        p_last_verifier,
        CURRENT_DATE()
    );

    SELECT LAST_INSERT_ID() AS prescription_id;
END;

DROP PROCEDURE IF EXISTS update_prescription;
CREATE PROCEDURE update_prescription(
    IN p_patient_id INT,
    IN p_prescription_id INT,
    IN p_prescription_name VARCHAR(255),
    IN p_set_common_name BOOLEAN,
    IN p_common_name VARCHAR(255),
    IN p_isPrescription BOOLEAN,
    IN p_usage TEXT,
    IN p_prescribing_doctor VARCHAR(255),
    IN p_prescription_date DATE,
    IN p_dosage_amount DECIMAL(10, 2),
    IN p_dosage_unit VARCHAR(50),
    IN p_frequency VARCHAR(255)
)
BEGIN
    UPDATE prescriptions
    SET prescription_name = COALESCE(p_prescription_name, prescription_name),
        common_name = IF(p_set_common_name, p_common_name, common_name),
        `usage` = COALESCE(p_usage, `usage`),
        isPrescription = COALESCE(p_isPrescription, isPrescription),
        prescribing_doctor = COALESCE(p_prescribing_doctor, prescribing_doctor),
        prescription_date = COALESCE(p_prescription_date, prescription_date),
        dosage_amount = COALESCE(p_dosage_amount, dosage_amount),
        dosage_unit = COALESCE(p_dosage_unit, dosage_unit),
        frequency = COALESCE(p_frequency, frequency)
    WHERE patient_id = p_patient_id AND prescription_id = p_prescription_id;

    SELECT prescription_id
    FROM prescriptions
    WHERE patient_id = p_patient_id AND prescription_id = p_prescription_id;
END;
