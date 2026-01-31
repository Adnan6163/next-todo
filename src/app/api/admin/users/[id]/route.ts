import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

// 1. GET: Fetch details for a specific user
export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();

        // Security check: Only admins can view user details
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        const users = await query<any[]>('SELECT id, username, email, role, is_blocked, created_at FROM users WHERE id = ?', [id]);

        if (users.length === 0) {
            return NextResponse.json({ message: 'User not found' }, { status: 404 });
        }

        return NextResponse.json(users[0]);
    } catch (error) {
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

// 2. PATCH: Update user details or block status
// Usage: PATCH /api/admin/users/7 with body { username, email, ... } or { is_blocked }
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await getSession();

        // Security check: Only admins can update users
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        const body = await request.json();
        const { username, email, role, password, is_blocked } = body;

        // Pattern: Check if we are only updating the block status
        if (Object.keys(body).length === 1 && is_blocked !== undefined) {
            await query('UPDATE users SET is_blocked = ? WHERE id = ?', [is_blocked ? 1 : 0, id]);
            return NextResponse.json({ message: `User ${is_blocked ? 'blocked' : 'unblocked'} successfully` });
        }

        // Otherwise, perform a standard user profile update
        let sql = 'UPDATE users SET username = ?, email = ?, role = ?';
        let values = [username, email, role];

        // If a new password was provided, hash it before saving
        if (password) {
            const { hashPassword } = await import('@/lib/auth-utils');
            const hashedPassword = await hashPassword(password);
            sql += ', password = ?';
            values.push(hashedPassword);
        }

        sql += ' WHERE id = ?';
        values.push(id);

        await query(sql, values);

        return NextResponse.json({ message: 'User updated successfully' });
    } catch (error: any) {
        // Handle common database errors like duplicate emails
        if (error.message && error.message.includes('Duplicate entry')) {
            return NextResponse.json({ message: 'Username or email already exists' }, { status: 409 });
        }
        console.error('Update User Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}

// 3. DELETE: Remove a user (Soft or Permanent)
// Usage: DELETE /api/admin/users/7 (Soft delete)
// Usage: DELETE /api/admin/users/7?force=true (Permanent delete)
export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const { searchParams } = new URL(request.url);

        // If ?force=true is in the URL, we delete permanently
        const force = searchParams.get('force') === 'true';

        const session = await getSession();
        if (!session || session.role !== 'admin') {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        if (force) {
            // Hard Delete: Removes from database entirely
            await query('DELETE FROM users WHERE id = ?', [id]);
            return NextResponse.json({ message: 'User permanently deleted' });
        }

        // Soft Delete: Just marks them as deleted by setting 'deleted_at'
        // This is safer as users can be restored later.
        await query('UPDATE users SET deleted_at = NOW() WHERE id = ?', [id]);

        return NextResponse.json({ message: 'User moved to trash' });
    } catch (error) {
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
