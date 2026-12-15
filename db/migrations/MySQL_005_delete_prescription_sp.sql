CREATE PROCEDURE delete_prescription(
    IN p_patient_id INT,
    IN p_prescription_id INT
)
BEGIN
    DELETE FROM prescriptions
    WHERE patient_id = p_patient_id AND prescription_id = p_prescription_id;

    SELECT ROW_COUNT() AS deleted_count;
END;
