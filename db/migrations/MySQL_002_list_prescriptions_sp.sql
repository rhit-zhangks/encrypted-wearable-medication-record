CREATE PROCEDURE list_prescriptions(IN p_patient_id INT)
    SELECT prescription_id, patient_id, prescription_name, common_name, isPrescription, `usage`, prescribing_doctor, prescription_date, dosage_amount, dosage_unit, frequency, last_verifier, verification_date
    FROM prescriptions
    WHERE patient_id = p_patient_id;