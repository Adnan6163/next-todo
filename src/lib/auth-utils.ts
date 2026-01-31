import bcrypt from 'bcrypt';

/**
 * Hashing a password means turning it into a scrambled string of characters.
 * This is a security measure so that even if the database is leaked, 
 * the real passwords remain secret.
 */
export async function hashPassword(password: string): Promise<string> {
    const saltRounds = 10; // The 'cost' of the hashing. 10 is a good standard.
    return await bcrypt.hash(password, saltRounds);
}

/**
 * Compares a plain text password (from a login form) 
 * with a hashed password (from the database).
 */
export async function comparePassword(password: string, hash: string): Promise<boolean> {
    return await bcrypt.compare(password, hash);
}
