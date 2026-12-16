CREATE PROCEDURE list_prescriptions_by_type(IN p_patient_id INT, IN p_isPrescription BOOLEAN)
    SELECT prescription_id, patient_id, prescription_name, common_name, isPrescription, `usage`, prescribing_doctor, prescription_date, dosage_amount, dosage_unit, frequency, last_verifier, verification_date
    FROM prescriptions
    WHERE patient_id = p_patient_id
      AND isPrescription = p_isPrescription;