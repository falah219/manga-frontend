'use client';

import { useState, useEffect } from 'react';
import RouteGuard from '@/components/auth/RouteGuard';
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb';
import ConfirmModal from '@/components/admin/ConfirmModal';
import adminService from '@/services/adminService';
import Link from 'next/link';
import { Plus, Edit, Trash2, BookOpen, Layers, Search, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function MangaListContent() {
    const [mangaList, setMangaList] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchManga = async () => {
        setIsLoading(true);
        const result = await adminService.getMangaList(page, 10);
        if (result.success) {
            setMangaList(result.data);
            setTotalPages(result.pagination?.totalPages || 1);
        }
        setIsLoading(false);
    };

    useEffect(() => {
        fetchManga();
    }, [page]);

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        const result = await adminService.deleteManga(deleteTarget.id);
        setIsDeleting(false);
        setDeleteTarget(null);

        if (result.success) {
            setMessage({ type: 'success', text: `"${deleteTarget.title}" berhasil dihapus` });
            fetchManga();
        } else {
            setMessage({ type: 'error', text: result.error || 'Gagal menghapus' });
        }
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const filteredManga = search
        ? mangaList.filter(m => m.title?.toLowerCase().includes(search.toLowerCase()))
        : mangaList;

    return (
        <div className="max-w-6xl mx-auto">
            <AdminBreadcrumb items={[{ label: 'Manga Management' }]} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Manga Management</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Kelola daftar manga</p>
                </div>
                <Link
                    href="/admin/manga/create"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all text-sm"
                >
                    <Plus className="h-4 w-4" />
                    Tambah Manga
                </Link>
            </div>

            {/* Message */}
            {message.text && (
                <div className={`p-3 rounded-lg mb-4 text-sm ${message.type === 'success'
                    ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800'
                    : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800'
                    }`}>
                    {message.text}
                </div>
            )}

            {/* Search */}
            <div className="relative mb-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari manga..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                />
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                    </div>
                ) : filteredManga.length === 0 ? (
                    <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                        <BookOpen className="h-10 w-10 mx-auto mb-3 opacity-50" />
                        <p>Belum ada manga</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Cover</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Title</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase hidden md:table-cell">Author</th>
                                    <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase hidden sm:table-cell">Status</th>
                                    <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Aksi</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {filteredManga.map((manga) => (
                                    <tr key={manga.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                                        <td className="px-4 py-3">
                                            <div className="w-12 h-16 rounded-lg overflow-hidden bg-gray-100 dark:bg-gray-700">
                                                {manga.cover_url ? (
                                                    <img
                                                        src={manga.cover_url?.startsWith('http') ? manga.cover_url : `${API_BASE}${manga.cover_url}`}
                                                        alt={manga.title}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center">
                                                        <BookOpen className="h-5 w-5 text-gray-400" />
                                                    </div>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <p className="font-medium text-gray-900 dark:text-white text-sm">{manga.title}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">{manga.description}</p>
                                        </td>
                                        <td className="px-4 py-3 hidden md:table-cell">
                                            <span className="text-sm text-gray-600 dark:text-gray-400">{manga.author_name || manga.author || '-'}</span>
                                        </td>
                                        <td className="px-4 py-3 hidden sm:table-cell">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${manga.status === 'ongoing'
                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                : manga.status === 'completed'
                                                    ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                                                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                                                }`}>
                                                {manga.status || 'unknown'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center justify-end gap-1">
                                                <Link
                                                    href={`/admin/manga/${manga.id}/chapters`}
                                                    className="p-2 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                                                    title="Chapters"
                                                >
                                                    <Layers className="h-4 w-4" />
                                                </Link>
                                                <Link
                                                    href={`/admin/manga/${manga.id}/edit`}
                                                    className="p-2 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Link>
                                                <button
                                                    onClick={() => setDeleteTarget({ id: manga.id, title: manga.title })}
                                                    className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4">
                    <button
                        onClick={() => setPage(p => Math.max(1, p - 1))}
                        disabled={page === 1}
                        className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-sm text-gray-600 dark:text-gray-400 px-3">
                        {page} / {totalPages}
                    </span>
                    <button
                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                        disabled={page === totalPages}
                        className="p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 disabled:opacity-50 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            )}

            {/* Delete Confirm */}
            <ConfirmModal
                isOpen={!!deleteTarget}
                title="Hapus Manga"
                message={`Apakah kamu yakin ingin menghapus "${deleteTarget?.title}"? Semua chapter dan pages juga akan terhapus.`}
                isLoading={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default function AdminMangaPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <MangaListContent />
        </RouteGuard>
    );
}
