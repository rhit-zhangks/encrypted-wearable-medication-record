const db = require('../../jest.setup');
presciptionID_TEST = 0;
const testDate = new Date();
test('Gets demo prescriptions from getPrescriptions()', () => {
  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual([
            {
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
            },
            {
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
            }
        ]);
  });
});

test('Creates a new test prescription with createPrescription()', () => {
 return db.createPrescription(1,{common_name: "Test A",
                dosage_amount: "50.00",
                dosage_unit: "mg",
                frequency: "Test schedule A",
                last_verifier: "John Example",
                isPrescription: true,
                patient_id: 1,
                prescribing_doctor: "Dr. John Example",
                prescription_date: new Date("2026-12-01T05:00:00.000Z"),
                prescription_id: 5,
                prescription_name: "Test Prescription A",
                usage: "Used in tests CRUD operations",
                verification_date: new Date("2026-12-02T05:00:00.000Z")}, "John Example").then(data => {
                    presciptionID_TEST = data;
    expect(data).toEqual(presciptionID_TEST);
  });
});
test('Gets demo + test prescriptions from getPrescriptions()', () => {
  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual([
            {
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
            },
            {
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
            },
            {common_name: "Test A",
                dosage_amount: "50.00",
                dosage_unit: "mg",
                frequency: "Test schedule A",
                isPrescription: 1,
                last_verifier: "John Example",
                patient_id: 1,
                prescribing_doctor: "Dr. John Example",
                prescription_date: new Date("2026-12-01T05:00:00.000Z"),
                prescription_id: presciptionID_TEST,
                prescription_name: "Test Prescription A",
                usage: "Used in tests CRUD operations",
                verification_date: new Date(testDate.toISOString().split('T')[0] + "T05:00:00.000Z")
            }
        ]);
  });
});

test('Updates the new test prescription with updatePrescription()', () => {
 return db.updatePrescription(1, presciptionID_TEST, {
                common_name: "Test B",
                dosage_amount: "25.00",
                dosage_unit: "mg",
                frequency: "Test schedule B",
                isPrescription: 0,
                last_verifier: "Jane Example",
                patient_id: 1,
                prescribing_doctor: "Dr. Jane Example",
                prescription_date: new Date("2026-12-01T05:00:00.000Z"),
                prescription_id: presciptionID_TEST,
                prescription_name: "Test Prescription B",
                usage: "Used in tests CRUD operations",
                verification_date: new Date("2026-12-02T05:00:00.000Z")}).then(data => {
                    presciptionID_TEST = data;
    expect(data).toEqual(presciptionID_TEST);
  });
});


test('Gets demo + update test prescriptions from getPrescriptions()', () => {
   
  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual([
            {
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
            },
            {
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
            },
            {common_name: "Test B",
                dosage_amount: "25.00",
                dosage_unit: "mg",
                frequency: "Test schedule B",
                isPrescription: 0,
                last_verifier: "John Example",
                patient_id: 1,
                prescribing_doctor: "Dr. Jane Example",
                prescription_date: new Date("2026-12-01T05:00:00.000Z"),
                prescription_id: presciptionID_TEST,
                prescription_name: "Test Prescription B",
                usage: "Used in tests CRUD operations",
                verification_date: new Date( testDate.toISOString().split('T')[0] + "T05:00:00.000Z")
            }
        ]);
  });
});

test('A partial update preserves the OTC flag', async () => {
  await db.updatePrescription(1, presciptionID_TEST, { frequency: 'Updated schedule' });
  const rows = await db.getPrescriptions(1);
  expect(rows.find(row => row.prescription_id === presciptionID_TEST))
    .toMatchObject({ frequency: 'Updated schedule', isPrescription: 0 });
});

test('Deletes the test prescription', () => {
  return db.deletePrescription(1,presciptionID_TEST).then(data => {
    expect(data).toEqual(true);
            
  });
});

