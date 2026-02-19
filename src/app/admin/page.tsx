'use client';

import RouteGuard from '@/components/auth/RouteGuard';
import { useAuth } from '@/contexts/AuthContext';
import { Shield, Users, BookOpen, Settings, BarChart3, ChevronRight } from 'lucide-react';
import Link from 'next/link';

function AdminDashboardContent() {
    const { user } = useAuth();

    const adminMenuItems = [
        {
            title: 'Manga Management',
            description: 'Kelola daftar manga, tambah, edit, dan hapus',
            icon: BookOpen,
            href: '/admin/manga',
            color: 'from-blue-500 to-blue-600',
        },
        {
            title: 'User Management',
            description: 'Kelola user, atur role dan permission',
            icon: Users,
            href: '/admin/users',
            color: 'from-purple-500 to-purple-600',
        },
        {
            title: 'Analytics',
            description: 'Lihat statistik pembaca dan manga populer',
            icon: BarChart3,
            href: '/admin/analytics',
            color: 'from-green-500 to-green-600',
        },
        {
            title: 'Settings',
            description: 'Konfigurasi aplikasi dan pengaturan',
            icon: Settings,
            href: '/admin/settings',
            color: 'from-orange-500 to-orange-600',
        },
    ];

    return (
        <div className="max-w-6xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
                        <Shield className="h-6 w-6 text-white" />
                    </div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                        Admin Dashboard
                    </h1>
                </div>
                <p className="text-gray-500 dark:text-gray-400">
                    Selamat datang, <span className="font-semibold text-gray-700 dark:text-gray-300">{user?.name}</span>
                    <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                        {user?.role}
                    </span>
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Total Manga', value: '-', color: 'text-blue-600' },
                    { label: 'Total Users', value: '-', color: 'text-purple-600' },
                    { label: 'Chapters', value: '-', color: 'text-green-600' },
                    { label: 'Views Today', value: '-', color: 'text-orange-600' },
                ].map((stat) => (
                    <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                        <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
                        <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
                    </div>
                ))}
            </div>

            {/* Menu Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {adminMenuItems.map((item) => (
                    <Link
                        key={item.title}
                        href={item.href}
                        className="group bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg hover:border-blue-300 dark:hover:border-blue-600 transition-all duration-200"
                    >
                        <div className="flex items-start justify-between">
                            <div className="flex items-start gap-4">
                                <div className={`p-3 rounded-xl bg-gradient-to-br ${item.color} shadow-lg`}>
                                    <item.icon className="h-6 w-6 text-white" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {item.title}
                                    </h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                            <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default function AdminPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <AdminDashboardContent />
        </RouteGuard>
    );
}
