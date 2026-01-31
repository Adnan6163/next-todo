'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface UserFormProps {
    id?: string;
}

export default function UserForm({ id }: UserFormProps) {
    const router = useRouter();
    const isEdit = !!id;
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        password: '',
        role: 'user',
    });
    const [loading, setLoading] = useState(isEdit);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (isEdit) {
            fetch(`/api/admin/users/${id}`)
                .then((res) => res.json())
                .then((data) => {
                    setFormData({
                        username: data.username,
                        email: data.email,
                        password: '', // Password stays empty on edit unless changed
                        role: data.role,
                    });
                    setLoading(false);
                })
                .catch((err) => {
                    setError('Failed to fetch user data');
                    setLoading(false);
                });
        }
    }, [id, isEdit]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const method = isEdit ? 'PATCH' : 'POST';
        const url = isEdit ? `/api/admin/users/${id}` : '/api/admin/users';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await res.json();
            if (res.ok) {
                router.push('/admin/users');
                router.refresh();
            } else {
                setError(data.message || 'Action failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="py-10 text-center text-gray-500">Loading form...</div>;

    return (
        <div className="max-w-2xl rounded-xl border border-gray-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <h2 className="mb-6 text-xl font-bold dark:text-white">{isEdit ? 'Edit User' : 'Add New User'}</h2>

            {error && (
                <div className="mb-4 rounded bg-red-100 p-3 text-sm text-red-600">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Username</label>
                    <input
                        type="text"
                        required
                        className="mt-1 block w-full rounded-lg border border-gray-200 bg-white p-2 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white"
                        value={formData.username}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
                    <input
                        type="email"
                        required
                        className="mt-1 block w-full rounded-lg border border-gray-200 bg-white p-2 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Password {isEdit && <span className="text-xs text-gray-500">(Leave blank to keep current)</span>}
                    </label>
                    <input
                        type="password"
                        required={!isEdit}
                        minLength={6}
                        className="mt-1 block w-full rounded-lg border border-gray-200 bg-white p-2 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Role</label>
                    <select
                        className="mt-1 block w-full rounded-lg border border-gray-200 bg-white p-2 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white"
                        value={formData.role}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                    </select>
                </div>

                <div className="flex items-center gap-4 pt-4">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-blue-600 px-6 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:bg-blue-400"
                    >
                        {submitting ? 'Saving...' : isEdit ? 'Update User' : 'Create User'}
                    </button>
                    <Link
                        href="/admin/users"
                        className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
                    >
                        Cancel
                    </Link>
                </div>
            </form>
        </div>
    );
}
