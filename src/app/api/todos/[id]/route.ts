import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const { completed, title } = await request.json();

        let sql = 'UPDATE todos SET';
        const values = [];

        if (completed !== undefined) {
            sql += ' completed = ?';
            values.push(completed ? 1 : 0);
        }

        if (title !== undefined) {
            if (values.length > 0) sql += ',';
            sql += ' title = ?';
            values.push(title.trim());
        }

        if (values.length === 0) {
            return NextResponse.json({ message: 'No fields to update' }, { status: 400 });
        }

        sql += ' WHERE id = ? AND user_id = ?';
        values.push(id, session.id);

        await query(sql, values);

        return NextResponse.json({ message: 'Todo updated successfully' });
    } catch (error) {
        console.error('Update Todo Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        await query('DELETE FROM todos WHERE id = ? AND user_id = ?', [id, session.id]);

        return NextResponse.json({ message: 'Todo deleted successfully' });
    } catch (error) {
        console.error('Delete Todo Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
