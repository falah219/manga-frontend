'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import RouteGuard from '@/components/auth/RouteGuard';
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb';
import ImageUpload from '@/components/admin/ImageUpload';
import adminService from '@/services/adminService';
import { Loader2, Save, X } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function EditMangaContent() {
    const router = useRouter();
    const params = useParams();
    const mangaId = params.id as string;

    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [coverFile, setCoverFile] = useState<File | null>(null);
    const [existingCover, setExistingCover] = useState<string | null>(null);
    const [categories, setCategories] = useState<string[]>([]);
    const [categoryInput, setCategoryInput] = useState('');

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        author_name: '',
        status: 'ongoing',
        year: '',
    });

    const handleAddCategory = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const value = categoryInput.trim();
            if (value && !categories.includes(value)) {
                setCategories(prev => [...prev, value]);
            }
            setCategoryInput('');
        }
    };

    const removeCategory = (cat: string) => {
        setCategories(prev => prev.filter(c => c !== cat));
    };

    useEffect(() => {
        const loadManga = async () => {
            const result = await adminService.getMangaDetail(mangaId);
            if (result.success && result.data) {
                const m = result.data;
                setFormData({
                    title: m.title || '',
                    description: m.description || '',
                    author_name: m.author_name || m.author || '',
                    status: m.status || 'ongoing',
                    year: m.year?.toString() || '',
                });
                setCategories(m.categories || []);
                if (m.cover_url) {
                    setExistingCover(m.cover_url.startsWith('http') ? m.cover_url : `${API_BASE}${m.cover_url}`);
                }
            } else {
                setError('Manga tidak ditemukan');
            }
            setIsLoading(false);
        };
        loadManga();
    }, [mangaId]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsSubmitting(true);

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('description', formData.description);
            data.append('author_name', formData.author_name);
            data.append('status', formData.status);
            if (formData.year) data.append('year', formData.year);
            if (categories.length > 0) {
                categories.forEach(cat => {
                    data.append('categories[]', cat);
                });
            }
            if (coverFile) data.append('cover', coverFile);

            const result = await adminService.updateManga(mangaId, data);

            if (result.success) {
                router.push('/admin/manga');
            } else {
                setError(result.error || 'Gagal mengupdate manga');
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
                { label: 'Edit Manga' },
            ]} />

            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Edit Manga</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
                    {error && (
                        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Title */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Judul <span className="text-red-500">*</span>
                        </label>
                        <input
                            name="title"
                            type="text"
                            value={formData.title}
                            onChange={handleChange}
                            required
                            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                        />
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                            Deskripsi
                        </label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            rows={4}
                            className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100 resize-none"
                        />
                    </div>

                    {/* Author & Year */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Author <span className="text-red-500">*</span>
                            </label>
                            <input
                                name="author_name"
                                type="text"
                                value={formData.author_name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Tahun
                            </label>
                            <input
                                name="year"
                                type="number"
                                value={formData.year}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    {/* Status & Categories */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            >
                                <option value="ongoing">Ongoing</option>
                                <option value="completed">Completed</option>
                                <option value="hiatus">Hiatus</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                                Kategori
                            </label>
                            <div className="flex flex-wrap gap-2 mb-2">
                                {categories.map(cat => (
                                    <span
                                        key={cat}
                                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400"
                                    >
                                        {cat}
                                        <button
                                            type="button"
                                            onClick={() => removeCategory(cat)}
                                            className="hover:text-red-500 transition-colors"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                            </div>
                            <input
                                type="text"
                                value={categoryInput}
                                onChange={(e) => setCategoryInput(e.target.value)}
                                onKeyDown={handleAddCategory}
                                placeholder="Ketik kategori lalu tekan Enter"
                                className="w-full px-4 py-2.5 rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-gray-900 dark:text-gray-100"
                            />
                        </div>
                    </div>

                    {/* Cover Upload */}
                    <ImageUpload
                        label="Cover Image"
                        preview={existingCover}
                        onFilesSelected={(files) => setCoverFile(files[0] || null)}
                    />
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-3">
                    <button
                        type="button"
                        onClick={() => router.push('/admin/manga')}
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

export default function EditMangaPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <EditMangaContent />
        </RouteGuard>
    );
}
