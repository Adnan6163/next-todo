const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');
require('dotenv').config();

async function setupDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
    });

    try {
        console.log('Connecting to MySQL...');

        // Create DB
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'todo_db'}`);
        console.log(`Database ${process.env.DB_NAME || 'todo_db'} created or already exists.`);

        // Switch to DB
        await connection.changeUser({ database: process.env.DB_NAME || 'todo_db' });

        // Create Users Table
        const createTableQuery = `
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role ENUM('admin', 'user') DEFAULT 'user',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `;
        await connection.query(createTableQuery);
        console.log('Users table created or already exists.');

        // Insert Admin User
        const adminPassword = 'admin123';
        const hashedPassword = await bcrypt.hash(adminPassword, 10);
        const adminUser = {
            username: 'admin',
            email: 'admin@example.com',
            password: hashedPassword,
            role: 'admin'
        };

        const [rows] = await connection.query('SELECT * FROM users WHERE email = ?', [adminUser.email]);
        if (rows.length === 0) {
            await connection.query('INSERT INTO users SET ?', adminUser);
            console.log('Admin user created successfully.');
            console.log(`Credentials -> Email: ${adminUser.email}, Password: ${adminPassword}`);
        } else {
            console.log('Admin user already exists.');
        }

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        await connection.end();
    }
}

setupDatabase();
