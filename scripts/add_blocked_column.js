const mysql = require('mysql2/promise');
require('dotenv').config();

async function addBlockedColumn() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        console.log('Checking for is_blocked column...');

        // Check if column exists
        const [columns] = await connection.query(`
      SELECT count(*) as count 
      FROM information_schema.columns 
      WHERE table_schema = '${process.env.DB_NAME}' 
      AND table_name = 'users' 
      AND column_name = 'is_blocked'
    `);

        if (columns[0].count === 0) {
            console.log('Adding is_blocked column...');
            await connection.query('ALTER TABLE users ADD COLUMN is_blocked BOOLEAN DEFAULT FALSE');
            console.log('is_blocked column added successfully.');
        } else {
            console.log('is_blocked column already exists.');
        }

    } catch (error) {
        console.error('Error adding column:', error);
    } finally {
        await connection.end();
    }
}

addBlockedColumn();
