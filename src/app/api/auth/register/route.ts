import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { hashPassword } from '@/lib/auth-utils';
import { ResultSetHeader } from 'mysql2';

export async function POST(request: Request) {
    try {
        const { username, email, password } = await request.json();

        if (!username || !email || !password) {
            return NextResponse.json(
                { message: 'Username, email, and password are required' },
                { status: 400 }
            );
        }

        if (password.length < 6) {
            return NextResponse.json(
                { message: 'Password must be at least 6 characters long' },
                { status: 400 }
            );
        }

        const hashedPassword = await hashPassword(password);

        try {
            await query<ResultSetHeader>(
                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                [username, email, hashedPassword, 'user']
            );

            return NextResponse.json(
                { message: 'User registered successfully' },
                { status: 201 }
            );
        } catch (error: any) {
            if (error.message.includes('Duplicate entry')) {
                return NextResponse.json(
                    { message: 'Username or email already exists' },
                    { status: 409 }
                );
            }
            throw error;
        }
    } catch (error: any) {
        console.error('Registration Error:', error);
        return NextResponse.json(
            { message: 'Internal server error' },
            { status: 500 }
        );
    }
}
