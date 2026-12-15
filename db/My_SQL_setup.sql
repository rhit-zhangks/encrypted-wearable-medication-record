-- Database Setup
-- To be run once with a MySQL admin account
-- REPLACE PASSWORD PLACEHOLDERS BEFORE EXECUTING

CREATE DATABASE IF NOT EXISTS medication_record;

CREATE USER 'medication_app'@'localhost'
IDENTIFIED BY 'applicationPass'; -- MAKE THIS AGREE WITH WHAT EXISTS IN YOUR .env FILE. 

GRANT SELECT, INSERT, UPDATE, DELETE
ON medication_record.*
TO 'medication_app'@'localhost';