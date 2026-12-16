const db = require('../../jest.setup');
const { verifyPassword } = require('../../utils/passwordUtils');

test('Gets user login from getUserLogin()', async () => {
  const data = await db.getUserLogin('john_demo');

  expect(data).toMatchObject({
      patient_id: 1,
      role: "patient",
      user_id: 1,
      username: "john_demo"
  });

  expect(data.password).not.toBe("demo-pass");

  expect(await verifyPassword(data.password, "demo-pass")).toBe(true);
});