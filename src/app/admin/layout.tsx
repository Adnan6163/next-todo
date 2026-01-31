import AdminSidebar from '@/components/AdminSidebar';
import LogoutButton from '@/components/LogoutButton';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await getSession();

    // double check admin role despite middleware
    if (!session || session.role !== 'admin') {
        redirect('/dashboard');
    }

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-black">
            <AdminSidebar />
            <div className="ml-64">
                {/* Header */}
                <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 px-8 py-4 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-900/80">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                            Admin Overview
                        </h2>
                        <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Logged in as <span className="font-medium text-gray-900 dark:text-white">{session.username}</span>
                            </span>
                            <LogoutButton />
                        </div>
                    </div>
                </header>

                {/* Content */}
                <main className="p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
