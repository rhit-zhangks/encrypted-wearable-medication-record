-- ONLY when migrate.js reports root-owned procedures before migration 006.
-- Stop the backend and run as root in Workbench. Never run after 006.
-- Immediately rerun node scripts/migrate.js from backend to recreate these
-- procedures as medication_migrator. No prescription rows are removed.
USE medication_record;

DROP PROCEDURE IF EXISTS list_prescriptions;
DROP PROCEDURE IF EXISTS create_prescription;
DROP PROCEDURE IF EXISTS update_prescription;
