import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { getSession } from '@/lib/auth';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';
import { v4 as uuidv4 } from 'uuid';

export async function PATCH(request: Request) {
    try {
        const session = await getSession();
        if (!session) {
            return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        }

        const formData = await request.formData();
        const username = formData.get('username') as string;
        const file = formData.get('image') as File | null;

        let profileImagePath = null;

        if (file && file.size > 0) {
            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            // Create uploads directory if not exists
            const uploadDir = join(process.cwd(), 'public', 'uploads');
            try {
                await mkdir(uploadDir, { recursive: true });
            } catch (e) { }

            // Unique filename
            const extension = file.name.split('.').pop();
            const filename = `${uuidv4()}.${extension}`;
            const path = join(uploadDir, filename);

            await writeFile(path, buffer);
            profileImagePath = `/uploads/${filename}`;
        }

        // Update DB
        let sql = 'UPDATE users SET username = ?';
        let values = [username];

        if (profileImagePath) {
            sql += ', profile_image = ?';
            values.push(profileImagePath);
        }

        sql += ' WHERE id = ?';
        values.push(session.id.toString());

        await query(sql, values);

        return NextResponse.json({
            message: 'Profile updated successfully',
            profile_image: profileImagePath
        });

    } catch (error: any) {
        console.error('Profile Update Error:', error);
        if (error.message.includes('Duplicate entry')) {
            return NextResponse.json({ message: 'Username already taken' }, { status: 409 });
        }
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}
