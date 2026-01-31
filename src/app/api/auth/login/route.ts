import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { comparePassword } from '@/lib/auth-utils';
import { generateToken, UserPayload } from '@/lib/auth';
import { cookies } from 'next/headers';
import { RowDataPacket } from 'mysql2';

interface User extends RowDataPacket {
    id: number;
    username: string;
    email: string;
    password: string;
    role: 'admin' | 'user';
    is_blocked: number; // MySQL BOOLEAN is usually TINYINT
}

export async function POST(request: Request) {
    try {
        // 1. Get email and password from the request body
        const { email, password } = await request.json();

        if (!email || !password) {
            return NextResponse.json(
                { message: 'Email and password are required' },
                { status: 400 }
            );
        }

        // 2. Look for the user in the database
        const users = await query<User[]>(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        // 3. If no user found, return error
        if (users.length === 0) {
            return NextResponse.json(
                { message: 'Invalid credentials' },
                { status: 401 }
            );
        }

        const user = users[0];

        // 4. Security Check: Is the account blocked by an admin?
        if (user.is_blocked) {
            return NextResponse.json(
                { message: 'Your account has been blocked. Please contact support.' },
                { status: 403 }
            );
        }

        // 5. Compare the provided password with the stored hash
        const isValidPassword = await comparePassword(password, user.password);

        if (!isValidPassword) {
            return NextResponse.json(
                { message: 'Invalid credentials' },
                { status: 401 }
            );
        }

        // 6. Update the 'last login' timestamp in the database
        await query('UPDATE users SET last_login_at = NOW() WHERE id = ?', [user.id]);

        // 7. Prepare user data for the session (excluding sensitive password)
        const payload: UserPayload = {
            id: user.id,
            username: user.username,
            email: user.email,
            role: user.role,
        };

        // 8. Generate a JWT token
        const token = generateToken(payload);

        // 9. Set the token as a secure Cookie in the browser
        // httpOnly: true means JavaScript can't touch it (prevents XSS)
        const cookieStore = await cookies();
        cookieStore.set('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 60 * 60 * 24, // 1 day
            path: '/',
        });

        // 10. Success! Return the user info
        return NextResponse.json(
            { message: 'Login successful', user: payload },
            { status: 200 }
        );
    } catch (error) {
        console.error('Login Error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
