const db = require('../../jest.setup');

test('Gets Demo User from getPatient()', () => {
  return db.getUsernameByUserId(1,1).then(data => {
    expect(data).toEqual(
        "john_demo"
      );
  });
});