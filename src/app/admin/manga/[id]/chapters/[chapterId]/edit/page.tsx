'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import RouteGuard from '@/components/auth/RouteGuard';
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb';
import adminService from '@/services/adminService';
import { Loader2, Save } from 'lucide-react';

function EditChapterContent() {
    const router = useRouter();
    const params = useParams();
    const mangaId = params.id as string;
    const chapterId = params.chapterId as string;

    const [mangaTitle, setMangaTitle] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState({
        number: '',
        title: '',
    });

    useEffect(() => {
        const loadData = async () => {
            // Fetch manga title
            const mangaResult = await adminService.getMangaDetail(mangaId);
            if (mangaResult.success && mangaResult.data) {
                setMangaTitle(mangaResult.data.title);
            }

            // Fetch chapters to find current
            const chaptersResult = await adminService.getChapterList(mangaId, 1, 100);
            if (chaptersResult.success) {
                const chapter = chaptersResult.data.find((c: any) => c.id === chapterId);
                if (chapter) {
                    setFormData({
                        number: chapter.number?.toString() || '',
                        title: chapter.title || '',
                    });
                }
            }
            setIsLoading(false);
        };
        loadData();
    }, [mangaId, chapterId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const result = await adminService.updateChapter(chapterId, {
                number: parseInt(formData.number),
                title: formData.title || undefined,
            });

            if (result.success) {
                router.push(`/admin/manga/${mangaId}/chapters`);
            } else {
                setError(result.error || 'Gagal mengupdate chapter');
            }
        } catch {
            setError('Terjadi kesalahan');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            <AdminBreadcrumb items={[
                { label: 'Manga', href: '/admin/manga' },
                { label: mangaTitle || '...', href: `/admin/manga/${mangaId}/chapters` },
                { label: `Edit Chapter ${formData.number}` },
            ]} />

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Edit Chapter</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Nomor Chapter <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="number"
                                value={formData.number}
                                onChange={(e) => setFormData(prev => ({ ...prev, number: e.target.value }))}
                                required
                                min={1}
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Judul (Opsional)
                            </label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                                placeholder="Judul chapter..."
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => router.push(`/admin/manga/${mangaId}/chapters`)}
                        className="px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/25 transition-all flex items-center gap-2 disabled:opacity-50"
                    >
                        {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                        Update
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function EditChapterPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <EditChapterContent />
        </RouteGuard>
    );
}
