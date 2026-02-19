'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import RouteGuard from '@/components/auth/RouteGuard';
import AdminBreadcrumb from '@/components/admin/AdminBreadcrumb';
import ConfirmModal from '@/components/admin/ConfirmModal';
import adminService from '@/services/adminService';
import Link from 'next/link';
import { Upload, Trash2, Edit, Loader2, ArrowLeft, FileImage, X, Save, ImageIcon } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

function PageManagementContent() {
    const params = useParams();
    const mangaId = params.id as string;
    const chapterId = params.chapterId as string;

    const [pages, setPages] = useState<any[]>([]);
    const [mangaTitle, setMangaTitle] = useState('');
    const [chapterNumber, setChapterNumber] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadFiles, setUploadFiles] = useState<File[]>([]);
    const [uploadPreviews, setUploadPreviews] = useState<string[]>([]);

    // Edit state
    const [editingPage, setEditingPage] = useState<string | null>(null);
    const [editFile, setEditFile] = useState<File | null>(null);
    const [editPreview, setEditPreview] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    // Delete state
    const [deleteTarget, setDeleteTarget] = useState<{ id: string; pageNo: number } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const [message, setMessage] = useState({ type: '', text: '' });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const editInputRef = useRef<HTMLInputElement>(null);

    const showMessage = (type: string, text: string) => {
        setMessage({ type, text });
        setTimeout(() => setMessage({ type: '', text: '' }), 3000);
    };

    const fetchData = async () => {
        setIsLoading(true);

        const mangaResult = await adminService.getMangaDetail(mangaId);
        if (mangaResult.success && mangaResult.data) {
            setMangaTitle(mangaResult.data.title);
        }

        // Get chapter info
        const chaptersResult = await adminService.getChapterList(mangaId, 1, 100);
        if (chaptersResult.success) {
            const ch = chaptersResult.data.find((c: any) => c.id === chapterId);
            if (ch) setChapterNumber(ch.number?.toString() || '');
        }

        // Get pages
        const pagesResult = await adminService.getPages(chapterId);
        if (pagesResult.success) {
            setPages(pagesResult.data);
        }
        setIsLoading(false);
    };

    useEffect(() => { fetchData(); }, [mangaId, chapterId]);

    // ========== Upload Logic ==========
    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files) return;

        const fileArray = Array.from(files);
        setUploadFiles(prev => [...prev, ...fileArray]);

        // Generate previews
        fileArray.forEach(file => {
            const reader = new FileReader();
            reader.onload = (ev) => {
                setUploadPreviews(prev => [...prev, ev.target?.result as string]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeUploadFile = (index: number) => {
        setUploadFiles(prev => prev.filter((_, i) => i !== index));
        setUploadPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (uploadFiles.length === 0) return;
        setIsUploading(true);

        const formData = new FormData();
        uploadFiles.forEach(file => {
            formData.append('pages', file);
        });

        const result = await adminService.uploadPages(chapterId, formData);
        setIsUploading(false);

        if (result.success) {
            showMessage('success', `${uploadFiles.length} halaman berhasil diupload`);
            setUploadFiles([]);
            setUploadPreviews([]);
            fetchData();
        } else {
            showMessage('error', result.error || 'Gagal mengupload');
        }
    };

    // ========== Edit Logic ==========
    const startEdit = (pageId: string) => {
        setEditingPage(pageId);
        setEditFile(null);
        setEditPreview(null);
        // Trigger file input
        setTimeout(() => editInputRef.current?.click(), 100);
    };

    const handleEditFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setEditFile(file);

        const reader = new FileReader();
        reader.onload = (ev) => {
            setEditPreview(ev.target?.result as string);
        };
        reader.readAsDataURL(file);
    };

    const handleSaveEdit = async () => {
        if (!editingPage || !editFile) return;
        setIsSaving(true);

        const formData = new FormData();
        formData.append('page', editFile);

        const result = await adminService.updatePage(editingPage, formData);
        setIsSaving(false);

        if (result.success) {
            showMessage('success', 'Halaman berhasil diupdate');
            setEditingPage(null);
            setEditFile(null);
            setEditPreview(null);
            fetchData();
        } else {
            showMessage('error', result.error || 'Gagal mengupdate');
        }
    };

    const cancelEdit = () => {
        setEditingPage(null);
        setEditFile(null);
        setEditPreview(null);
    };

    // ========== Delete Logic ==========
    const handleDelete = async () => {
        if (!deleteTarget) return;
        setIsDeleting(true);
        const result = await adminService.deletePage(deleteTarget.id);
        setIsDeleting(false);
        setDeleteTarget(null);

        if (result.success) {
            showMessage('success', `Halaman ${deleteTarget.pageNo} berhasil dihapus`);
            fetchData();
        } else {
            showMessage('error', result.error || 'Gagal menghapus');
        }
    };

    const getImageUrl = (url: string) => {
        if (!url) return '';
        return url.startsWith('http') ? url : `${API_BASE}${url}`;
    };

    return (
        <div className="max-w-6xl mx-auto">
            <AdminBreadcrumb items={[
                { label: 'Manga', href: '/admin/manga' },
                { label: mangaTitle || '...', href: `/admin/manga/${mangaId}/chapters` },
                { label: `Chapter ${chapterNumber}`, href: `/admin/manga/${mangaId}/chapters/${chapterId}/edit` },
                { label: 'Pages' },
            ]} />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Pages — Chapter {chapterNumber}
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {pages.length} halaman • {mangaTitle}
                    </p>
                </div>
                <Link
                    href={`/admin/manga/${mangaId}/chapters`}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Kembali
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

            {/* Upload Section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 mb-6">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                    <Upload className="h-4 w-4 text-blue-500" />
                    Upload Halaman Baru
                </h2>

                {/* Drop Zone */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl p-6 text-center cursor-pointer hover:border-blue-400 dark:hover:border-blue-500 transition-colors bg-gray-50 dark:bg-gray-700/30"
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Klik atau drag & drop gambar halaman
                    </p>
                    <p className="text-xs text-gray-400 mt-1">Bisa pilih multiple file sekaligus</p>
                </div>

                {/* Upload Previews */}
                {uploadPreviews.length > 0 && (
                    <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {uploadFiles.length} file dipilih
                            </p>
                            <button
                                onClick={() => { setUploadFiles([]); setUploadPreviews([]); }}
                                className="text-xs text-red-500 hover:text-red-600"
                            >
                                Hapus semua
                            </button>
                        </div>
                        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                            {uploadPreviews.map((src, idx) => (
                                <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600 aspect-[3/4]">
                                    <img src={src} alt={`Upload ${idx + 1}`} className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={(e) => { e.stopPropagation(); removeUploadFile(idx); }}
                                        className="absolute top-1 right-1 p-0.5 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <X className="h-3 w-3" />
                                    </button>
                                    <div className="absolute bottom-0 left-0 right-0 bg-black/50 text-white text-[10px] text-center py-0.5">
                                        {idx + 1}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={handleUpload}
                            disabled={isUploading}
                            className="mt-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                            {isUploading ? (
                                <>
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                    Mengupload...
                                </>
                            ) : (
                                <>
                                    <Upload className="h-4 w-4" />
                                    Upload {uploadFiles.length} Halaman
                                </>
                            )}
                        </button>
                    </div>
                )}
            </div>

            {/* Existing Pages Grid */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
                <h2 className="text-base font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <FileImage className="h-4 w-4 text-green-500" />
                    Halaman Tersimpan ({pages.length})
                </h2>

                {isLoading ? (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
                    </div>
                ) : pages.length === 0 ? (
                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                        <ImageIcon className="h-10 w-10 mx-auto mb-3 opacity-50" />
                        <p>Belum ada halaman</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                        {pages.map((page) => (
                            <div
                                key={page.id}
                                className="group relative rounded-xl overflow-hidden border border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/30"
                            >
                                {/* Page Image */}
                                <div className="aspect-[3/4] relative">
                                    {editingPage === page.id && editPreview ? (
                                        <img
                                            src={editPreview}
                                            alt={`Edit preview`}
                                            className="w-full h-full object-cover ring-2 ring-blue-500"
                                        />
                                    ) : (
                                        <img
                                            src={getImageUrl(page.image_url)}
                                            alt={`Page ${page.page_no}`}
                                            className="w-full h-full object-cover"
                                        />
                                    )}

                                    {/* Overlay Actions */}
                                    {editingPage === page.id ? (
                                        <div className="absolute inset-0 bg-black/30 flex items-center justify-center gap-2">
                                            <button
                                                onClick={handleSaveEdit}
                                                disabled={isSaving || !editFile}
                                                className="p-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors disabled:opacity-50"
                                                title="Simpan"
                                            >
                                                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            </button>
                                            <button
                                                onClick={cancelEdit}
                                                className="p-2 rounded-lg bg-gray-600 text-white hover:bg-gray-700 transition-colors"
                                                title="Batal"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                                            <button
                                                onClick={() => startEdit(page.id)}
                                                className="p-2 rounded-lg bg-white/90 dark:bg-gray-800/90 text-amber-600 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-lg"
                                                title="Ganti Gambar"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => setDeleteTarget({ id: page.id, pageNo: page.page_no })}
                                                className="p-2 rounded-lg bg-white/90 dark:bg-gray-800/90 text-red-600 hover:bg-white dark:hover:bg-gray-800 transition-colors shadow-lg"
                                                title="Hapus"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </button>
                                        </div>
                                    )}
                                </div>

                                {/* Page Number */}
                                <div className="px-2 py-1.5 text-center">
                                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                        Hal. {page.page_no}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Hidden edit file input */}
            <input
                ref={editInputRef}
                type="file"
                accept="image/*"
                onChange={handleEditFileSelect}
                className="hidden"
            />

            {/* Delete Confirm */}
            <ConfirmModal
                isOpen={!!deleteTarget}
                title="Hapus Halaman"
                message={`Apakah kamu yakin ingin menghapus halaman ${deleteTarget?.pageNo}?`}
                isLoading={isDeleting}
                onConfirm={handleDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}

export default function PagesManagementPage() {
    return (
        <RouteGuard requiredRole="ADMIN">
            <PageManagementContent />
        </RouteGuard>
    );
}
