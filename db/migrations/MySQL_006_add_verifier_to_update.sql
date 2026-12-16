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
    IN p_frequency VARCHAR(255),
    IN p_last_verifier VARCHAR(255)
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
        frequency = COALESCE(p_frequency, frequency),
        last_verifier = COALESCE(p_last_verifier, last_verifier),
        verification_date = CURRENT_DATE()
    WHERE patient_id = p_patient_id AND prescription_id = p_prescription_id;

    SELECT prescription_id
    FROM prescriptions
    WHERE patient_id = p_patient_id AND prescription_id = p_prescription_id;
END;
