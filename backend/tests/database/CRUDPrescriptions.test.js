const db = require('../../jest.setup');

async function currentDatabaseDate() {
    const [[row]] = await db.pool.query(
        'SELECT CURRENT_DATE() AS today'
    );
    return row.today;
}

let prescriptionId = 0;

const demoPrescriptions = [
    {
        common_name: "Demo A",
        dosage_amount: "10.00",
        dosage_unit: "mg",
        frequency: "Demo schedule A",
        isPrescription: 1,
        last_verifier: "John Example",
        patient_id: 1,
        prescribing_doctor: "Dr. John Example",
        prescription_date: new Date(2026, 11, 1),
        prescription_id: 1,
        prescription_name: "Demo Prescription A",
        usage: "Test data for the medication table",
        verification_date: new Date(2026, 11, 2)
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
        prescription_date: new Date(2026, 11, 2),
        prescription_id: 2,
        prescription_name: "Demo Prescription B",
        usage: "Test data with no common name",
        verification_date: new Date(2026, 11, 3)
    }
];

const testPrescription = {
    common_name: "Test A",
    dosage_amount: "50.00",
    dosage_unit: "mg",
    frequency: "Test schedule A",
    isPrescription: true,
    prescribing_doctor: "Dr. John Example",
    prescription_date: new Date(2026, 11, 1),
    prescription_name: "Test Prescription A",
    usage: "Used in tests CRUD operations"
};

const updatedTestPrescription = {
    common_name: "Test B",
    dosage_amount: "25.00",
    dosage_unit: "mg",
    frequency: "Test schedule B",
    isPrescription: 0,
    prescribing_doctor: "Dr. Jane Example",
    prescription_date: new Date(2026, 11, 1),
    prescription_name: "Test Prescription B",
    usage: "Used in tests CRUD operations"
};

test('Gets demo prescriptions from getPrescriptions()', () => {
  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual(demoPrescriptions);
  });
});

test('Creates a new test prescription with createPrescription()', () => {
  return db.createPrescription(1, testPrescription, "John Example").then(data => {
    prescriptionId = data;
    expect(data).toBeGreaterThan(0);
  });
});

test('Gets demo + test prescriptions from getPrescriptions()', async () => {
  const today = await currentDatabaseDate();

  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual([
        ...demoPrescriptions,
        {
            ...testPrescription,
            isPrescription: 1,
            patient_id: 1,
            prescription_id: prescriptionId,
            last_verifier: "John Example",
            verification_date: today
        }
    ]);
  });
});

test('Updates the new test prescription with updatePrescription()', async () => {
  await db.pool.execute(
    `UPDATE prescriptions
      SET verification_date = CURRENT_DATE() - INTERVAL 1 DAY
      WHERE patient_id = ? AND prescription_id = ?`,
    [1, prescriptionId]
  );

  return db.updatePrescription(1, prescriptionId, updatedTestPrescription, "Jane Example").then(data => {
    expect(data).toEqual(prescriptionId);
  });
});

test('Gets demo + update test prescriptions from getPrescriptions()', async () => {
  const today = await currentDatabaseDate();

  return db.getPrescriptions(1).then(data => {
    expect(data).toEqual([
        ...demoPrescriptions,
        {
            ...updatedTestPrescription,
            patient_id: 1,
            prescription_id: prescriptionId,
            last_verifier: "Jane Example",
            verification_date: today
        }
    ]);
  });
});

test('Deletes the test prescription with deletePrescription()', async () => {
  const deleted = await db.deletePrescription(1, prescriptionId);
  expect(deleted).toBe(true);

  const prescriptions = await db.getPrescriptions(1);
  expect(prescriptions).not.toContainEqual(
    expect.objectContaining({ prescription_id: prescriptionId })
  );
});

test('Updating only frequency records the verifier and preserves omitted fields', async () => {
  const id = await db.createPrescription(1, testPrescription, "John Example");

  try {
    const updatedId = await db.updatePrescription(1, id, { frequency: "Weekly" }, "Jane Example");
    expect(updatedId).toBe(id);

    const prescriptions = await db.getPrescriptions(1);
    expect(prescriptions.find(row => row.prescription_id === id)).toEqual({
      ...testPrescription,
      isPrescription: 1,
      patient_id: 1,
      prescription_id: id,
      frequency: "Weekly",
      last_verifier: "Jane Example",
      verification_date: await currentDatabaseDate()
    });
  } finally {
    await db.deletePrescription(1, id);
  }
});
