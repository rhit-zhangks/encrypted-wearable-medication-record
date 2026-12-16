const db = require('../../jest.setup');

const demoPrescriptionA = {
    common_name: "Demo A",
    dosage_amount: "10.00",
    dosage_unit: "mg",
    frequency: "Demo schedule A",
    isPrescription: 1,
    last_verifier: "John Example",
    patient_id: 1,
    prescribing_doctor: "Dr. John Example",
    prescription_date: new Date("2026-12-01T05:00:00.000Z"),
    prescription_id: 1,
    prescription_name: "Demo Prescription A",
    usage: "Test data for the medication table",
    verification_date: new Date("2026-12-02T05:00:00.000Z")
};

const demoPrescriptionB = {
    common_name: null,
    dosage_amount: "2.50",
    dosage_unit: "mL",
    frequency: "Demo schedule B",
    isPrescription: 1,
    last_verifier: "John Example",
    patient_id: 1,
    prescribing_doctor: "Dr. John Example",
    prescription_date: new Date("2026-12-02T05:00:00.000Z"),
    prescription_id: 2,
    prescription_name: "Demo Prescription B",
    usage: "Test data with no common name",
    verification_date: new Date("2026-12-03T05:00:00.000Z")
};

const demoPrescriptionC = {
    common_name: "Demo C",
    dosage_amount: "5.00",
    dosage_unit: "mg",
    frequency: "Once daily",
    isPrescription: 0,
    last_verifier: "Jane Example",
    patient_id: 2,
    prescribing_doctor: "Dr. Jane Example",
    prescription_date: new Date("2026-12-04T05:00:00.000Z"),
    prescription_id: 3,
    prescription_name: "Demo Prescription C",
    usage: "Test OTC for Jane Demo",
    verification_date: new Date("2026-12-05T05:00:00.000Z")
};

const demoPrescriptionD = {
    common_name: "Demo D",
    dosage_amount: "20.00",
    dosage_unit: "mg",
    frequency: "Twice daily",
    isPrescription: 1,
    last_verifier: "John2 Example",
    patient_id: 3,
    prescribing_doctor: "Dr. John2 Example",
    prescription_date: new Date("2026-12-04T05:00:00.000Z"),
    prescription_id: 4,
    prescription_name: "Demo Prescription D",
    usage: "Test prescription for John2 Demo",
    verification_date: new Date("2026-12-05T05:00:00.000Z")
};

test('Gets prescription medications for patient 1', () => {
    return db.getPrescriptionsByType(1, 1).then(data => {
        expect(data).toEqual([
            demoPrescriptionA,
            demoPrescriptionB
        ]);
    });
});

test('Gets non-prescription medications for patient 1', () => {
    return db.getPrescriptionsByType(1, 0).then(data => {
        expect(data).toEqual([]);
    });
});

test('Gets prescription medications for patient 2', () => {
    return db.getPrescriptionsByType(2, 1).then(data => {
        expect(data).toEqual([]);
    });
});

test('Gets non-prescription medications for patient 2', () => {
    return db.getPrescriptionsByType(2, 0).then(data => {
        expect(data).toEqual([
            demoPrescriptionC
        ]);
    });
});

test('Gets prescription medications for patient 3', () => {
    return db.getPrescriptionsByType(3, 1).then(data => {
        expect(data).toEqual([
            demoPrescriptionD
        ]);
    });
});

test('Gets non-prescription medications for patient 3', () => {
    return db.getPrescriptionsByType(3, 0).then(data => {
        expect(data).toEqual([]);
    });
});

test('Gets prescription medications for a nonexistent patient', () => {
    return db.getPrescriptionsByType(999999, 1).then(data => {
        expect(data).toEqual([]);
    });
});

test('Gets non-prescription medications for a nonexistent patient', () => {
    return db.getPrescriptionsByType(999999, 0).then(data => {
        expect(data).toEqual([]);
    });
});