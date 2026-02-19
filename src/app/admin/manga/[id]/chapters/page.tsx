'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import RouteGuard from '@/components/auth/RouteGuard';
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb';
import ConfirmModal from '@/components/admin/ConfirmModal';
import adminService from '@/services/adminService';
import Link from 'next/link';
import { Plus, Edit, Trash2, Layers, FileImage, Loader2, ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';

function ChapterListContent() {
    const params = useParams();
    const mangaId = params.id as string;

    const [chapters, setChapters] = useState<any[]>([]);
    const [mangaTitle, setMangaTitle] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; number: number } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [message, setMessage] = useState({ type: '', text: '' });

    const fetchData = async () => {
        setIsLoading(true);

        // Fetch manga detail for title
        const mangaResult = await adminService.getMangaDetail(mangaId);
        if (mangaResult.success && mangaResult.data) {
            setMangaTitle(mangaResult.data.title);
        }

        // Fetch chapters with pagination
        const result = await adminService.getChapterList(mangaId, page, 10);
        if (result.success) {
            setChapters(result.data);
            setTotalPages(result.pagination?.totalPages || 1);
        }
        setIsLoading(false);
    };

    useEffect(() => { fetchData(); }, [mangaId, page]);

    const handleDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        const result = await adminService.deleteChapter(deleteTarget.id);
        setIsDeleting(false);
        setDeleteTarget(null);

        if (result.success) {
            setMessage({ type: 'success', text: `Chapter ${deleteTarget.number} berhasil dihapus` });
            fetchData();
        } else {
            setMessage({ type: 'error', text: result.error || 'Gagal menghapus' });
        }
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    return (
        <div className="max-w-6xl mx-auto">
            <AdminBreadcrumb items={[
                { label: 'Manga', href: '/admin/manga' },
                { label: mangaTitle || '...', href: `/admin/manga/${mangaId}/edit` },
                { label: 'Chapters' },
            ]} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Chapters — {mangaTitle || '...'}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {chapters.length} chapter
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <Link
                        href="/admin/manga"
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        Kembali
                    </Link>
                    <Link
                        href={`/admin/manga/${mangaId}/chapters/create`}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all text-sm"
                    >
                        <Plus className="h-4 w-4" />
                        Tambah Chapter
                    </Link>
                </div>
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

            {/* Chapter List */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                {isLoading ? (
                    <div className="flex items-center justify-center py-16">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                    </div>
                ) : chapters.length === 0 ? (
                    <div className="text-center py-16 text-gray-500 dark:text-gray-400">
                        <Layers className="h-10 w-10 mx-auto mb-3 opacity-50" />
                        <p>Belum ada chapter</p>
                    </div>
                ) : (
                    <div className="divide-y divide-gray-200 dark:divide-gray-700">
                        {chapters
                            .sort((a: any, b: any) => a.number - b.number)
                            .map((chapter: any) => (
                                <div
                                    key={chapter.id}
                                    className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                                            <span className="text-sm font-bold text-blue-600 dark:text-blue-400">
                                                {chapter.number}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                Chapter {chapter.number}
                                            </p>
                                            {chapter.title && (
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                    {chapter.title}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <Link
                                            href={`/admin/manga/${mangaId}/chapters/${chapter.id}/pages`}
                                            className="p-2 rounded-lg text-gray-500 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors"
                                            title="Manage Pages"
                                        >
                                            <FileImage className="h-4 w-4" />
                                        </Link>
                                        <Link
                                            href={`/admin/manga/${mangaId}/chapters/${chapter.id}/edit`}
                                            className="p-2 rounded-lg text-gray-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors"
                                            title="Edit"
                                        >
                                            <Edit className="h-4 w-4" />
                                        </Link>
                                        <button
                                            onClick={() => setDeleteTarget({ id: chapter.id, number: chapter.number })}
                                            className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                            title="Delete"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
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
                title="Hapus Chapter"
                message={`Apakah kamu yakin ingin menghapus Chapter ${deleteTarget?.number}? Semua pages juga akan terhapus.`}
                isLoading={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default function AdminChaptersPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <ChapterListContent />
        </RouteGuard>
    );
}
