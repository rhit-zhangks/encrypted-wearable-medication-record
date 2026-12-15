CREATE DATABASE IF NOT EXISTS medication_record;

CREATE USER 'medication_app'@'localhost'
IDENTIFIED BY 'applicationPass'; -- MAKE THIS AGREE WITH WHAT EXISTS IN YOUR .env FILE. 

GRANT SELECT, INSERT, UPDATE, DELETE
ON medication_record.*
TO 'medication_app'@'localhost';

USE medication_record;
CREATE TABLE IF NOT EXISTS patients (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS prescriptions (
    prescription_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    prescription_name VARCHAR(255) NOT NULL,
    common_name VARCHAR(255),
    `usage` TEXT NOT NULL,
    prescribing_doctor VARCHAR(255) NOT NULL,
    prescription_date DATE NOT NULL,
    dosage_amount DECIMAL(10, 2) NOT NULL,
    dosage_unit VARCHAR(50) NOT NULL,
    frequency VARCHAR(255) NOT NULL,
    last_verifier VARCHAR(255) NOT NULL,
    verification_date DATE NOT NULL,

    FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id)
        ON DELETE RESTRICT
);

CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'patient',
    FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id)
);

CREATE TABLE caregiver_patient_access (
    caregiver_user_id INT NOT NULL,
    patient_id INT NOT NULL,

    PRIMARY KEY (caregiver_user_id, patient_id),

    FOREIGN KEY (caregiver_user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE,

    FOREIGN KEY (patient_id)
        REFERENCES patients(patient_id)
        ON DELETE CASCADE
);

CREATE INDEX idx_prescriptions_patient
ON prescriptions(patient_id);

CREATE INDEX idx_prescriptions_patient
ON prescriptions(patient_id);

INSERT INTO patients (full_name)
VALUES('Bryce Stelle');

SET @pid = LAST_INSERT_ID();

INSERT INTO users(patient_id, username, password)
VALUES(@pid, 'stelleba', 'testpassword');

SET @pid = (SELECT patient_id FROM patients WHERE full_name = 'Bryce Stelle' LIMIT 1);
INSERT INTO prescriptions(patient_id, prescription_name, common_name, `usage`, prescribing_doctor, prescription_date, dosage_amount, dosage_unit, frequency, last_verifier, verification_date)
VALUES(@pid, 'Other fruit snaxx', 'The good stuff', 'Eat as many as possible until you need to call poison control.', 'Dr. Snack', '3000-01-15', 500, 'mg', 'Three times daily', 'Nurse Johnson', '2023-01-16');