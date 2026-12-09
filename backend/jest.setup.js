const MySQLDatabaseAdapter = require('./adapters/MySQLDatabaseAdapter');

const db = new MySQLDatabaseAdapter();

afterAll(async () => {
    await db.close();
});

module.exports = db;