const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateSchema() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        console.log('Updating users table schema...');

        // Add deleted_at
        const [deletedAtCols] = await connection.query(`
      SELECT count(*) as count FROM information_schema.columns 
      WHERE table_schema = '${process.env.DB_NAME}' AND table_name = 'users' AND column_name = 'deleted_at'
    `);
        if (deletedAtCols[0].count === 0) {
            await connection.query('ALTER TABLE users ADD COLUMN deleted_at DATETIME DEFAULT NULL');
            console.log('Added deleted_at column.');
        }

        // Add last_login_at
        const [lastLoginCols] = await connection.query(`
      SELECT count(*) as count FROM information_schema.columns 
      WHERE table_schema = '${process.env.DB_NAME}' AND table_name = 'users' AND column_name = 'last_login_at'
    `);
        if (lastLoginCols[0].count === 0) {
            await connection.query('ALTER TABLE users ADD COLUMN last_login_at DATETIME DEFAULT NULL');
            console.log('Added last_login_at column.');
        }

        console.log('Schema update complete.');
    } catch (error) {
        console.error('Error updating schema:', error);
    } finally {
        await connection.end();
    }
}

updateSchema();
