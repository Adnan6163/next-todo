import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function GET() {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const todos = await query<any[]>(
            'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC',
            [session.id]
        );

        return NextResponse.json(todos);
    } catch (error) {
        console.error('Fetch Todos Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function POST(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { title } = await request.json();

        if (!title || title.trim() === '') {
            return NextResponse.json({ message: 'Title is required' }, { status: 400 });
        }

        const result = await query<any>(
            'INSERT INTO todos (user_id, title) VALUES (?, ?)',
            [session.id, title.trim()]
        );

        const newTodo = {
            id: result.insertId,
            user_id: session.id,
            title: title.trim(),
            completed: 0,
        };

        return NextResponse.json(newTodo, { status: 201 });
    } catch (error) {
        console.error('Create Todo Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
