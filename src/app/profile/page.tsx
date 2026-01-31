import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import LogoutButton from '@/components/LogoutButton';
import { redirect } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { HiOutlineMail, HiOutlineAcademicCap, HiOutlineCalendar, HiOutlineIdentification, HiOutlineClock } from 'react-icons/hi';
import { RowDataPacket } from 'mysql2';

interface UserProfile extends RowDataPacket {
    id: number;
    username: string;
    email: string;
    role: string;
    created_at: Date;
    profile_image?: string;
}

async function getUserProfile(userId: number): Promise<UserProfile | null> {
    const users = await query<UserProfile[]>(
        'SELECT id, username, email, role, created_at, profile_image FROM users WHERE id = ?',
        [userId]
    );
    return users.length > 0 ? users[0] : null;
}

export default async function ProfilePage() {
    const session = await getSession();

    if (!session) redirect('/auth/login');

    const user = await getUserProfile(session.id);
    if (!user) redirect('/auth/login');

    const joinDate = new Date(user.created_at).toLocaleDateString('en-US', {
        member: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    } as any);

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-black">
            {/* Background Header Decoration */}
            <div className="h-48 w-full bg-gradient-to-r from-blue-600 to-indigo-700"></div>

            <div className="mx-auto -mt-24 max-w-4xl px-4 sm:px-6 lg:px-8">
                <div className="rounded-2xl border border-gray-100 bg-white shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                    {/* Profile Header */}
                    <div className="relative p-8 sm:flex sm:items-end sm:space-x-8">
                        <div className="relative -mt-24 h-40 w-40 overflow-hidden rounded-3xl border-4 border-white bg-white shadow-lg dark:border-zinc-900 dark:bg-zinc-800">
                            <Image
                                src={user.profile_image || `https://ui-avatars.com/api/?name=${user.username}&background=0D8ABC&color=fff&size=256`}
                                alt={user.username}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div className="mt-6 flex-1 sm:mt-0">
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{user.username}</h1>
                                    <p className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                        <HiOutlineMail className="h-4 w-4" /> {user.email}
                                    </p>
                                </div>
                                <div className="mt-4 flex gap-3 sm:mt-0">
                                    <Link
                                        href="/profile/edit"
                                        className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition-all hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white dark:hover:bg-zinc-700"
                                    >
                                        Edit Profile
                                    </Link>
                                    <Link
                                        href="/dashboard"
                                        className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-700 active:scale-95"
                                    >
                                        Dashboard
                                    </Link>
                                    <LogoutButton />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Details Tabs/Content */}
                    <div className="border-t border-gray-100 p-8 dark:border-zinc-800">
                        <h3 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">Account Details</h3>
                        <div className="grid gap-8 md:grid-cols-2">
                            <DetailItem
                                icon={HiOutlineIdentification}
                                label="Role Permissions"
                                value={user.role}
                                isBadge
                            />
                            <DetailItem
                                icon={HiOutlineCalendar}
                                label="Member Since"
                                value={joinDate}
                            />
                            <DetailItem
                                icon={HiOutlineAcademicCap}
                                label="Account ID"
                                value={`#USR-${user.id.toString().padStart(4, '0')}`}
                            />
                            <DetailItem
                                icon={HiOutlineClock}
                                label="Last Updated"
                                value="Just now"
                            />
                        </div>
                    </div>
                </div>

                {/* Support Card */}
                <div className="mt-8 rounded-2xl bg-indigo-50 p-6 dark:bg-indigo-900/10">
                    <div className="flex items-center gap-4">
                        <div className="rounded-full bg-indigo-100 p-3 dark:bg-indigo-900/30">
                            <HiOutlineShieldCheck className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div>
                            <h4 className="font-bold text-indigo-900 dark:text-indigo-300 text-black">Privacy & Security</h4>
                            <p className="text-sm text-indigo-700 dark:text-indigo-400 text-black">
                                Your account is protected with enterprise-grade encryption. View your log data or manage sessions in settings.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

function DetailItem({ icon: Icon, label, value, isBadge }: any) {
    return (
        <div className="flex items-start gap-4">
            <div className="mt-1 rounded-lg bg-gray-50 p-2 dark:bg-zinc-800">
                <Icon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </div>
            <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-400">{label}</label>
                {isBadge ? (
                    <p className="mt-1">
                        <span className="inline-flex rounded-full bg-blue-50 px-3 py-0.5 text-sm font-bold text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                            {value}
                        </span>
                    </p>
                ) : (
                    <p className="mt-1 font-medium text-gray-900 dark:text-white">{value}</p>
                )}
            </div>
        </div>
    );
}

function HiOutlineShieldCheck(props: any) {
    return (
        <svg fill="none" viewBox="0 0 24 24" stroke="currentColor" {...props}>
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.040L3 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622l-.382-3.016z" />
        </svg>
    );
}
