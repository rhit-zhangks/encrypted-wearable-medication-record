USE medication_record;

DELIMITER $$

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
END$$

DELIMITER ;

GRANT EXECUTE ON PROCEDURE medication_record.create_prescription
TO 'medication_app'@'localhost';