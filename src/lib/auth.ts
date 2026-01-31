import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

// The secret key used to sign and verify logins
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

/**
 * Data structure of the user information stored inside the token
 */
export interface UserPayload {
    id: number;
    username: string;
    email: string;
    role: 'admin' | 'user';
}

/**
 * Generates a encrypted JWT token for a user session
 */
export function generateToken(payload: UserPayload): string {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: '1d' });
}

/**
 * Decrypts and verifies if a token is valid
 */
export function verifyToken(token: string): UserPayload | null {
    try {
        return jwt.verify(token, JWT_SECRET) as UserPayload;
    } catch (error) {
        return null; // Token is invalid or expired
    }
}

/**
 * Gets the current user session from the browser cookies
 * Useful for checking if someone is logged in on the server side
 */
export async function getSession(): Promise<UserPayload | null> {
    const cookieStore = await cookies();
    const token = cookieStore.get('token')?.value;

    if (!token) return null;

    return verifyToken(token);
}
