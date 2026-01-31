'use client';

import { useState, useEffect, useCallback } from 'react';
import { HiOutlineSearch, HiOutlineTrash, HiOutlineCheckCircle, HiOutlineBan, HiOutlineRefresh } from 'react-icons/hi';
import Link from 'next/link';

interface User {
    id: number;
    username: string;
    email: string;
    role: string;
    is_blocked: boolean;
    created_at: string;
    last_login_at: string | null;
}

export default function AdminUsersPage() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
    const [showTrash, setShowTrash] = useState(false);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch(`/api/admin/users?page=${page}&search=${search}&trash=${showTrash}`);
            const data = await res.json();
            if (res.ok) {
                setUsers(data.users);
                setPagination(data.pagination);
            }
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    }, [page, search, showTrash]);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    const handleBlockToggle = async (id: number, currentStatus: boolean) => {
        try {
            const res = await fetch(`/api/admin/users/${id}/block`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ is_blocked: !currentStatus })
            });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error('Block toggle failed:', error);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('Move this user to trash?')) return;
        try {
            const res = await fetch(`/api/admin/users/${id}`, { method: 'DELETE' });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error('Delete failed:', error);
        }
    };

    const handlePermanentDelete = async (id: number) => {
        if (!confirm('This action cannot be undone. Permanently delete this user?')) return;
        try {
            const res = await fetch(`/api/admin/users/${id}?force=true`, { method: 'DELETE' });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error('Permanent delete failed:', error);
        }
    };

    const handleRestore = async (id: number) => {
        try {
            const res = await fetch(`/api/admin/users/${id}/restore`, { method: 'POST' });
            if (res.ok) fetchUsers();
        } catch (error) {
            console.error('Restore failed:', error);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold dark:text-white">
                    {showTrash ? 'Trash (Deleted Users)' : 'Manage Users'}
                </h1>
                <div className="flex gap-4">
                    <button
                        onClick={() => {
                            setShowTrash(!showTrash);
                            setPage(1); // Reset to first page
                        }}
                        className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:hover:bg-zinc-800"
                    >
                        {showTrash ? 'View Active' : 'View Trash'}
                    </button>
                    {!showTrash && (
                        <Link
                            href="/admin/users/create"
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            Add New User
                        </Link>
                    )}
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                    <HiOutlineSearch className="h-5 w-5 text-gray-400" />
                </span>
                <input
                    type="text"
                    placeholder="Search by username or email..."
                    className="w-full rounded-xl border border-gray-200 bg-white py-2 pl-10 pr-4 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {/* Users Table */}
            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-gray-100 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-800/50">
                        <tr className="dark:text-gray-400">
                            <th className="px-6 py-3 font-semibold">User</th>
                            <th className="px-6 py-3 font-semibold">Role</th>
                            <th className="px-6 py-3 font-semibold">Status</th>
                            <th className="px-6 py-3 font-semibold">Joined</th>
                            <th className="px-6 py-4 font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-zinc-800">
                        {loading ? (
                            <tr>
                                <td colSpan={5} className="py-10 text-center text-gray-400">Loading...</td>
                            </tr>
                        ) : users.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="py-10 text-center text-gray-400">No users found.</td>
                            </tr>
                        ) : (
                            users.map((user) => (
                                <tr key={user.id} className="dark:text-white hover:bg-gray-50 dark:hover:bg-zinc-800/30">
                                    <td className="px-6 py-4">
                                        <div className="font-medium">{user.username}</div>
                                        <div className="text-xs text-gray-500">{user.email}</div>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`rounded px-2 py-1 text-xs font-medium capitalize ${user.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' : 'bg-gray-100 text-gray-700 dark:bg-zinc-800 dark:text-gray-400'
                                            }`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {user.is_blocked ? (
                                            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
                                                <HiOutlineBan className="h-4 w-4" /> Blocked
                                            </span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                                <HiOutlineCheckCircle className="h-4 w-4" /> Active
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-500">
                                        {new Date(user.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex gap-3">
                                            {showTrash ? (
                                                <>
                                                    <button
                                                        onClick={() => handleRestore(user.id)}
                                                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                                                        title="Restore"
                                                    >
                                                        <HiOutlineRefresh className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        onClick={() => handlePermanentDelete(user.id)}
                                                        className="text-red-600 hover:text-red-800"
                                                        title="Delete Permanently"
                                                    >
                                                        <HiOutlineTrash className="h-5 w-5" />
                                                    </button>
                                                </>
                                            ) : (
                                                <>
                                                    <button
                                                        onClick={() => handleBlockToggle(user.id, user.is_blocked)}
                                                        className={`${user.is_blocked ? 'text-green-600' : 'text-orange-600'} hover:opacity-80`}
                                                        title={user.is_blocked ? 'Unblock' : 'Block'}
                                                    >
                                                        <HiOutlineBan className="h-5 w-5" />
                                                    </button>
                                                    <Link
                                                        href={`/admin/users/${user.id}/edit`}
                                                        className="text-blue-600 hover:text-blue-800"
                                                        title="Edit"
                                                    >
                                                        <HiOutlineCheckCircle className="h-5 w-5" />
                                                    </Link>
                                                    <button
                                                        onClick={() => handleDelete(user.id)}
                                                        className="text-red-600 hover:text-red-800"
                                                        title="Delete"
                                                    >
                                                        <HiOutlineTrash className="h-5 w-5" />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">
                        Total Users: <span className="font-medium text-gray-900 dark:text-white">{pagination.total}</span>
                    </p>
                    <div className="flex gap-2">
                        {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((p) => (
                            <button
                                key={p}
                                onClick={() => setPage(p)}
                                className={`flex h-8 w-8 items-center justify-center rounded-lg border text-sm font-medium transition-colors ${page === p
                                        ? 'border-blue-600 bg-blue-600 text-white'
                                        : 'border-gray-200 bg-white text-gray-600 hover:bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-gray-400'
                                    }`}
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
