const db = require('../../jest.setup');

test('Gets Demo User from getPatient()', () => {
  return db.getPatient(1).then(data => {
    expect(data).toEqual({
    full_name: "John Demo",
    patient_id: 1
      });
  });
});