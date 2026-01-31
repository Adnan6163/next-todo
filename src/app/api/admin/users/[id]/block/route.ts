// Block/Unblock API
// src/app/api/admin/users/[id]/block/route.ts
import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';

/**
 * API Route to Block or Unblock a user
 * Endpoint: PATCH /api/admin/users/[id]/block
 */
export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        console.log(`[DEBUG] Block API hit for user ID: ${id}`);

        const session = await getSession();

        // Security: Ensure the requester is an admin
        if (!session || session.role !== 'admin') {
            console.log(`[DEBUG] Unauthorized attempt to block user ${id}`);
            return NextResponse.json({ message: 'Unauthorized' }, { status: 403 });
        }

        // Get the desired block status from the request body
        const { is_blocked } = await request.json();
        console.log(`[DEBUG] Attempting to set is_blocked to ${is_blocked} for user ${id}`);

        // Update the database (1 = blocked, 0 = active)
        await query('UPDATE users SET is_blocked = ? WHERE id = ?', [is_blocked ? 1 : 0, id]);

        return NextResponse.json({
            message: `User ${is_blocked ? 'blocked' : 'unblocked'} successfully`
        });
    } catch (error) {
        console.error('[CRITICAL] Block API Error:', error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
