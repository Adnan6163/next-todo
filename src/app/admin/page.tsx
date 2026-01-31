'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
    HiOutlineUserGroup,
    HiOutlineDatabase,
    HiOutlineTrendingUp,
    HiOutlineClock,
    HiOutlineArrowLeft
} from 'react-icons/hi';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from 'recharts';

const data = [
    { name: 'Mon', users: 400, sessions: 240 },
    { name: 'Tue', users: 300, sessions: 139 },
    { name: 'Wed', users: 200, sessions: 980 },
    { name: 'Thu', users: 278, sessions: 390 },
    { name: 'Fri', users: 189, sessions: 480 },
    { name: 'Sat', users: 239, sessions: 380 },
    { name: 'Sun', users: 349, sessions: 430 },
];

export default function AdminDashboardPage() {
    const [stats, setStats] = useState({
        totalUsers: 0,
        activeSessions: 42,
        dbStatus: 'Healthy',
        recentActivity: []
    });

    useEffect(() => {
        fetch('/api/admin/users?limit=5')
            .then(res => res.json())
            .then(data => {
                setStats(prev => ({ ...prev, totalUsers: data.pagination.total }));
            });
    }, []);

    return (
        <div className="space-y-8">
            {/* Welcome Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-2">
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">Dashboard Overview</h1>
                    <p className="text-gray-500 dark:text-gray-400">Manage your system and monitor real-time activity.</p>
                </div>
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-zinc-800 dark:text-gray-200 dark:ring-zinc-700 dark:hover:bg-zinc-700 transition-all"
                >
                    <HiOutlineArrowLeft className="h-4 w-4" />
                    Go to App
                </Link>
            </div>

            {/* Stats Grid */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    title="Total Users"
                    value={stats.totalUsers.toLocaleString()}
                    change="+12% from last month"
                    icon={HiOutlineUserGroup}
                    trend="up"
                />
                <StatCard
                    title="Active Sessions"
                    value={stats.activeSessions}
                    change="+5 since last hour"
                    icon={HiOutlineClock}
                    trend="up"
                />
                <StatCard
                    title="Database"
                    value={stats.dbStatus}
                    change="Latency: 14ms"
                    icon={HiOutlineDatabase}
                    trend="neutral"
                />
                <StatCard
                    title="Conversion Rate"
                    value="3.2%"
                    change="+0.4% this week"
                    icon={HiOutlineTrendingUp}
                    trend="up"
                />
            </div>

            {/* Charts Section */}
            <div className="grid gap-6 lg:grid-cols-7">
                <div className="col-span-4 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">User Growth</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
                                <Tooltip
                                    contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsers)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="col-span-3 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                    <h3 className="mb-6 text-lg font-semibold text-gray-900 dark:text-white">Recent Logins</h3>
                    <div className="space-y-4 text-black">
                        {/* Mock recent logins for visual effect */}
                        {[
                            { user: 'admin@example.com', time: '2 mins ago', ip: '192.168.1.1' },
                            { user: 'johndoe@gmail.com', time: '14 mins ago', ip: '10.0.0.4' },
                            { user: 'sarah.smith@co.uk', time: '1 hour ago', ip: '84.22.11.9' },
                            { user: 'dev_user@work.com', time: '3 hours ago', ip: '127.0.0.1' },
                        ].map((login, i) => (
                            <div key={i} className="flex items-center justify-between border-b border-gray-50 pb-3 last:border-0 dark:border-zinc-800">
                                <div>
                                    <p className="text-sm font-medium dark:text-white">{login.user}</p>
                                    <p className="text-xs text-gray-500">{login.ip}</p>
                                </div>
                                <span className="text-xs text-gray-400">{login.time}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, change, icon: Icon, trend }: any) {
    return (
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900">
            <div className="flex items-center justify-between">
                <div className="rounded-xl bg-blue-50 p-2 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                    <Icon className="h-6 w-6" />
                </div>
                <span className={`text-xs font-medium ${trend === 'up' ? 'text-green-600' : 'text-gray-400'}`}>
                    {change}
                </span>
            </div>
            <div className="mt-4">
                <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{title}</h3>
                <p className="mt-1 text-3xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
        </div>
    );
}
