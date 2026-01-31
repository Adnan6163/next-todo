import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get('page') || '1');
        const limit = parseInt(searchParams.get('limit') || '10');
        const search = searchParams.get('search') || '';
        const showTrash = searchParams.get('trash') === 'true';
        const offset = (page - 1) * limit;

        let sql = 'SELECT id, username, email, role, is_blocked, created_at, last_login_at FROM users';
        let countSql = 'SELECT COUNT(*) as total FROM users';
        const params: any[] = [];

        const conditions = [];
        if (showTrash) {
            conditions.push('deleted_at IS NOT NULL');
        } else {
            conditions.push('deleted_at IS NULL');
        }

        if (search) {
            conditions.push('(username LIKE ? OR email LIKE ?)');
            params.push(`%${search}%`, `%${search}%`);
        }

        if (conditions.length > 0) {
            const whereClause = ' WHERE ' + conditions.join(' AND ');
            sql += whereClause;
            countSql += whereClause;
        }

        sql += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [users, countResult] = await Promise.all([
            query<any[]>(sql, params),
            query<any[]>(countSql, params.slice(0, -2))
        ]);

        const total = countResult[0].total;

        return NextResponse.json({
            users,
            pagination: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        console.error('Fetch Users Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        const { username, email, password, role } = await request.json();

        if (!username || !email || !password || !role) {
            return NextResponse.json({ message: 'All fields are required' }, { status: 400 });
        }

        const { hashPassword } = await import('@/lib/auth-utils');
        const hashedPassword = await hashPassword(password);

        try {
            await query(
                'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
                [username, email, hashedPassword, role]
            );
            return NextResponse.json({ message: 'User created successfully' }, { status: 201 });
        } catch (error: any) {
            if (error.message && error.message.includes('Duplicate entry')) {
                return NextResponse.json({ message: 'Username or email already exists' }, { status: 409 });
            }
            throw error;
        }
    } catch (error) {
        console.error('Create User Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

