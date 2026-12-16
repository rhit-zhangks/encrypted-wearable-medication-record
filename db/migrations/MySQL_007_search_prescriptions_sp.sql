CREATE PROCEDURE search_prescriptions(IN p_patient_id INT, IN p_query VARCHAR(255))
    SELECT prescription_id, patient_id, prescription_name, common_name, isPrescription, `usage`, prescribing_doctor, prescription_date, dosage_amount, dosage_unit, frequency, last_verifier, verification_date
    FROM prescriptions
    WHERE common_name LIKE CONCAT('%', p_query, '%')
       OR prescription_name LIKE CONCAT('%', p_query, '%');

