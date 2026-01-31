'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    HiOutlineUserGroup,
    HiOutlineViewGrid,
    HiOutlineCog,
    HiOutlineLogout,
    HiOutlineArrowLeft
} from 'react-icons/hi';

const navItems = [
    { name: 'Dashboard', href: '/admin', icon: HiOutlineViewGrid },
    { name: 'Users', href: '/admin/users', icon: HiOutlineUserGroup },
];

export default function AdminSidebar() {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 border-r border-gray-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex flex-col h-full">
                {/* Logo / Title */}
                <div className="flex h-16 items-center border-b border-gray-100 px-6 dark:border-zinc-800">
                    <span className="text-xl font-bold text-blue-600">Admin Panel</span>
                </div>

                {/* Navigation */}
                <nav className="flex-1 space-y-1 px-4 py-6">
                    {navItems.map((item) => {
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive
                                    ? 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'
                                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white'
                                    }`}
                            >
                                <item.icon className="h-5 w-5" />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>

                {/* Footer Actions */}
                <div className="border-t border-gray-100 p-4 dark:border-zinc-800">
                    <Link
                        href="/dashboard"
                        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-zinc-800 dark:hover:text-white"
                    >
                        <HiOutlineArrowLeft className="h-5 w-5" />
                        Back to App
                    </Link>
                </div>
            </div>
        </aside>
    );
}
