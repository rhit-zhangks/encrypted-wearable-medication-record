const { hashPassword, verifyPassword } = require('../../utils/passwordUtils');

test('hashPassword hashes a plaintext password', async () => {
    const password = 'test-password';
    const hashedPassword = await hashPassword(password);

    expect(typeof hashedPassword).toBe('string');
    expect(hashedPassword.length).toBeGreaterThan(0);
    expect(hashedPassword).not.toBe(password);
});

test('correct password is able to authenticate', async () => {
    const password = 'test-password';
    const hashedPassword = await hashPassword(password);

    expect(await verifyPassword(hashedPassword, password)).toBe(true);
});

test('incorrect password is not able to authenticate', async () => {
    const password = 'test-password';
    const wrongPassword = 'wrong-password';
    const hashedPassword = await hashPassword(password);

    expect(await verifyPassword(hashedPassword, wrongPassword)).toBe(false);
});

test('same passwords get different salts', async () => {
    const password = 'test-password';
    const hashedPassword = await hashPassword(password);
    const hashedPassword2 = await hashPassword(password);

    expect(hashedPassword).not.toBe(hashedPassword2);
});