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
    isPrescription BOOLEAN NOT NULL,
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