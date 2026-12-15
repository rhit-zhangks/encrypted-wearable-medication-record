const db = require('../../jest.setup');

test('Gets user login from getUserLogin()', () => {
  return db.getUserLogin('john_demo').then(data => {
    expect(data).toEqual({
    password: "demo-pass",
    patient_id: 1,
    role: "patient",
    user_id: 1,
    username: "john_demo"});
  });
});