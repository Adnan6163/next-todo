import mysql from 'mysql2/promise';

/**
 * Database Connection Pool
 * Instead of opening a new connection for every request, we use a 'pool'.
 * This is much more efficient as connections are reused.
 */
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10, // Max number of simultaneous connections
    queueLimit: 0,
});

/**
 * Helper function to run SQL queries.
 * @param sql The SQL string with placeholders (?)
 * @param values Array of values to replace the placeholders
 * @returns The results of the query
 */
export async function query<T>(sql: string, values: any[] = []): Promise<T> {
    try {
        // Run the query and wait for the result
        const [results] = await pool.query(sql, values);
        return results as T;
    } catch (error: any) {
        console.error('Database Query Error:', error);
        // Throwing the error so it can be handled by the API route
        throw new Error(error.message);
    }
}

export default pool;
