import { getSession } from '@/lib/auth';
import LogoutButton from '@/components/LogoutButton';
import TodoList from '@/components/TodoList';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { HiOutlineUser, HiOutlineBadgeCheck, HiOutlineViewGrid, HiOutlineChartBar } from 'react-icons/hi';
import { query } from '@/lib/db';

async function getStats(userId: number) {
    const [totalResult] = await query<any[]>('SELECT COUNT(*) as count FROM todos WHERE user_id = ?', [userId]);
    const [completedResult] = await query<any[]>('SELECT COUNT(*) as count FROM todos WHERE user_id = ? AND completed = 1', [userId]);

    return {
        total: totalResult.count,
        completed: completedResult.count,
        pending: totalResult.count - completedResult.count
    };
}

export default async function DashboardPage() {
    const session = await getSession();

    if (!session) {
        redirect('/auth/login');
    }

    const stats = await getStats(session.id);

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black font-sans">
            {/* Header */}
            <nav className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 px-8 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center">
                            <span className="text-white font-bold">A</span>
                        </div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent dark:from-white dark:to-gray-400">
                            AntiGravity
                        </h1>
                    </div>
                    <div className="flex items-center gap-6">
                        <Link href="/profile" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors">
                            <HiOutlineUser className="h-5 w-5" />
                            Profile
                        </Link>
                        {session.role === 'admin' && (
                            <Link href="/admin" className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-400 dark:hover:text-blue-400 transition-colors">
                                <HiOutlineBadgeCheck className="h-5 w-5" />
                                Admin
                            </Link>
                        )}
                        <LogoutButton />
                    </div>
                </div>
            </nav>

            <main className="mx-auto max-w-7xl p-8 lg:p-12">
                <div className="mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white tracking-tight">Your Tasks</h2>
                        <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">Welcome back, {session.username}. Here is what is on your plate today.</p>
                    </div>

                    {/* Quick Stats */}
                    <div className="flex gap-4">
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-blue-50 p-2 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                    <HiOutlineChartBar className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Pending</p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.pending}</p>
                                </div>
                            </div>
                        </div>
                        <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-green-50 p-2 text-green-600 dark:bg-green-900/20 dark:text-green-400">
                                    <HiOutlineBadgeCheck className="h-5 w-5" />
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Done</p>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{stats.completed}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="grid gap-12 lg:grid-cols-3">
                    {/* Todo Section */}
                    <div className="lg:col-span-2 space-y-6">
                        <TodoList />
                    </div>

                    {/* Sidebar / Info Section */}
                    <div className="space-y-8">
                        {/* Admin Link (Premium Card) */}
                        {session.role === 'admin' && (
                            <div className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-2xl">
                                <div className="relative z-10">
                                    <h3 className="text-2xl font-bold">Admin Panel</h3>
                                    <p className="mt-2 text-blue-100 opacity-90">Manage users, view analytics and system health.</p>
                                    <Link href="/admin" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/20 px-6 py-3 font-bold backdrop-blur-md transition-all hover:bg-white/30 active:scale-95">
                                        Go to Dashboard &rarr;
                                    </Link>
                                </div>
                                <HiOutlineViewGrid className="absolute -bottom-8 -right-8 h-48 w-48 opacity-10 transition-all group-hover:scale-110" />
                            </div>
                        )}

                        {/* Motivational Card */}
                        <div className="rounded-3xl border border-gray-100 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                            <div className="h-12 w-12 rounded-2xl bg-amber-50 flex items-center justify-center text-amber-600 dark:bg-amber-900/20 dark:text-amber-400 mb-6">
                                <span className="text-2xl">✨</span>
                            </div>
                            <h4 className="text-xl font-bold dark:text-white text-gray-900">Daily Tip</h4>
                            <p className="mt-4 text-gray-500 dark:text-gray-400 leading-relaxed italic">
                                "The secret of getting ahead is getting started."
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
