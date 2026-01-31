'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { HiOutlineCamera, HiOutlineUser, HiOutlineCheck, HiOutlineArrowLeft } from 'react-icons/hi';

export default function EditProfilePage() {
    const router = useRouter();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [formData, setFormData] = useState({
        username: '',
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [currentImage, setCurrentImage] = useState<string | null>(null);

    useEffect(() => {
        fetch('/api/auth/profile_data') // Need this simple fetch route
            .then(res => res.json())
            .then(data => {
                setFormData({ username: data.username });
                setCurrentImage(data.profile_image);
                setLoading(false);
            })
            .catch(() => {
                setError('Failed to load profile data');
                setLoading(false);
            });
    }, []);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreview(reader.result as string);
            };
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setError('');

        const data = new FormData();
        data.append('username', formData.username);
        if (file) {
            data.append('image', file);
        }

        try {
            const res = await fetch('/api/auth/profile', {
                method: 'PATCH',
                body: data,
            });

            const result = await res.json();
            if (res.ok) {
                router.push('/profile');
                router.refresh();
            } else {
                setError(result.message || 'Update failed');
            }
        } catch (err) {
            setError('An error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-black p-4 py-12">
            <div className="mx-auto max-w-2xl">
                <Link href="/profile" className="mb-6 flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 dark:text-gray-400">
                    <HiOutlineArrowLeft /> Back to Profile
                </Link>

                <div className="rounded-2xl border border-gray-100 bg-white p-8 shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                    <h1 className="mb-8 text-2xl font-bold dark:text-white text-black">Edit Profile</h1>

                    {error && (
                        <div className="mb-6 rounded-xl bg-red-100 p-4 text-sm text-red-600">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Image Upload */}
                        <div className="flex flex-col items-center">
                            <div className="relative group">
                                <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-white shadow-lg dark:border-zinc-800">
                                    {preview ? (
                                        <Image src={preview} alt="Preview" fill className="object-cover" />
                                    ) : currentImage ? (
                                        <Image src={currentImage} alt="Current" fill className="object-cover" />
                                    ) : (
                                        <div className="flex h-full w-full items-center justify-center bg-gray-100 dark:bg-zinc-800">
                                            <HiOutlineUser className="h-16 w-16 text-gray-400" />
                                        </div>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="absolute bottom-0 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 text-white shadow-lg transition-transform hover:scale-110 active:scale-95"
                                >
                                    <HiOutlineCamera className="h-5 w-5" />
                                </button>
                            </div>
                            <input
                                type="file"
                                ref={fileInputRef}
                                className="hidden"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <p className="mt-2 text-xs text-gray-400">JPG, PNG or GIF. Max 5MB.</p>
                        </div>

                        {/* Form Fields */}
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300">Username</label>
                                <div className="mt-1 relative">
                                    <input
                                        type="text"
                                        required
                                        className="block w-full rounded-xl border border-gray-200 bg-white p-3 text-black focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 dark:border-zinc-800 dark:bg-zinc-800 dark:text-white"
                                        value={formData.username}
                                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 pt-4">
                            <button
                                type="submit"
                                disabled={submitting}
                                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 font-bold text-white shadow-lg transition-all hover:bg-blue-700 hover:shadow-xl disabled:bg-blue-400 active:scale-95"
                            >
                                {submitting ? 'Saving Changes...' : (
                                    <>
                                        <HiOutlineCheck className="h-5 w-5" /> Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
