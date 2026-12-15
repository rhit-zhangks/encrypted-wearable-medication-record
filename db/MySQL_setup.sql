-- run once as a MySQL administrator
-- replace both placeholders in MySQL workbench before executing
CREATE DATABASE IF NOT EXISTS medication_record;

-- backend server user (DB_PASSWORD)
CREATE USER IF NOT EXISTS 'medication_app'@'localhost'
IDENTIFIED BY 'applicationPass1!'; -- THIS MUST MATCH WHAT'S IN YOUR .ENV

GRANT SELECT, INSERT, UPDATE, DELETE, EXECUTE
ON medication_record.*
TO 'medication_app'@'localhost';

-- migration manager user (MIGRATION_DB_PASSWORD)
CREATE USER IF NOT EXISTS 'medication_migrator'@'localhost'
IDENTIFIED BY 'migrationPass1!'; -- THIS MUST MATCH WHAT'S IN YOUR .ENV

GRANT SELECT, INSERT, UPDATE, DELETE,
    CREATE, ALTER, INDEX, REFERENCES,
    CREATE ROUTINE, ALTER ROUTINE, EXECUTE
ON medication_record.*
TO 'medication_migrator'@'localhost';
