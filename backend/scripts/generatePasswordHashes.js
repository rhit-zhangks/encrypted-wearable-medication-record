const { hashPassword } = require('../utils/passwordUtils');

async function generatePasswordHashes() {
    const demoDataPasswords = [
        {username: "john_demo", password: "demo-pass"},
        {username: "jane_demo", password: "demo-pass"},
        {username: "john2_demo", password: "demo-pass"},
        {username: "ems_test", password: "ems-pass"},
        {username: "ems2_test", password: "ems-pass"},
        {username: "caregiver_test", password: "caregiver-pass"},
    ]

    for(const user of demoDataPasswords) {
        const hashedPassword = await hashPassword(user.password);
        console.log(user.username, "has hashed password of", hashedPassword)
    }
}

generatePasswordHashes().catch(console.error);