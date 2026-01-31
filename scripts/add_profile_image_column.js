const mysql = require('mysql2/promise');
require('dotenv').config();

async function addProfileImageColumn() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
    });

    try {
        console.log('Checking for profile_image column...');

        // Check if column exists
        const [columns] = await connection.query(`
      SELECT count(*) as count 
      FROM information_schema.columns 
      WHERE table_schema = '${process.env.DB_NAME}' 
      AND table_name = 'users' 
      AND column_name = 'profile_image'
    `);

        if (columns[0].count === 0) {
            console.log('Adding profile_image column...');
            await connection.query('ALTER TABLE users ADD COLUMN profile_image VARCHAR(255) DEFAULT NULL');
            console.log('profile_image column added successfully.');
        } else {
            console.log('profile_image column already exists.');
        }

    } catch (error) {
        console.error('Error adding column:', error);
    } finally {
        await connection.end();
    }
}

addProfileImageColumn();
