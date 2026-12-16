const argon2 = require('argon2');

async function hashPassword(password) {
    return argon2.hash(password);
}

async function verifyPassword(hashedPassword, password) {
    return argon2.verify(hashedPassword, password);
}

module.exports = { hashPassword, verifyPassword };