'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { User, Calendar, Tag, ChevronLeft, ChevronRight, BookX, Loader2, Clock, Star } from 'lucide-react';
import mangaService from '@/services/mangaService';
import { Manga, MangaDetail, Chapter, PaginationInfo } from '@/types';
import ChapterList from '@/components/manga/ChapterList';
import DetailSkeleton from '@/components/ui/DetailSkeleton';

export default function MangaDetailPage() {
    const params = useParams();
    const mangaId = params.id as string;

    const CHAPTERS_PER_PAGE = 10;

    const [manga, setManga] = useState<MangaDetail | null>(null);
    const [chapters, setChapters] = useState<Chapter[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingChapters, setLoadingChapters] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [similarManga, setSimilarManga] = useState<Manga[]>([]);
    const [loadingSimilar, setLoadingSimilar] = useState(true);

    useEffect(() => {
        fetchMangaDetail();
        fetchSimilarManga();
    }, [mangaId]);

    const fetchMangaDetail = async () => {
        setLoading(true);
        const response = await mangaService.getMangaDetail(mangaId, 1, CHAPTERS_PER_PAGE);

        if (response.data) {
            setManga(response.data);
            setChapters(response.data.chapters || []);
            setPagination(response.pagination || null);
            setCurrentPage(1);
        }

        setLoading(false);
    };

    const fetchSimilarManga = async () => {
        setLoadingSimilar(true);
        const response = await mangaService.getSimilarManga(mangaId);
        if (response.data) {
            setSimilarManga(response.data);
        }
        setLoadingSimilar(false);
    };

    const loadPage = async (page: number) => {
        if (!pagination || page < 1 || page > pagination.totalPages) return;
        if (page === currentPage) return;

        setLoadingChapters(true);

        const response = await mangaService.getMangaChapters(mangaId, page, CHAPTERS_PER_PAGE);

        if (response.data && response.data.length > 0) {
            setChapters(response.data);
            setPagination(response.pagination || null);
            setCurrentPage(page);

            document.getElementById('chapters-section')?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }

        setLoadingChapters(false);
    };

    const getPageNumbers = () => {
        if (!pagination) return [];

        const { totalPages } = pagination;
        const maxVisible = 5;
        const pages: (number | string)[] = [];

        if (totalPages <= maxVisible + 2) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            pages.push(1);

            let startPage = Math.max(2, currentPage - 1);
            let endPage = Math.min(totalPages - 1, currentPage + 1);

            if (currentPage <= 3) {
                endPage = Math.min(maxVisible - 1, totalPages - 1);
            }

            if (currentPage >= totalPages - 2) {
                startPage = Math.max(2, totalPages - maxVisible + 2);
            }

            if (startPage > 2) {
                pages.push('...');
            }

            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }

            if (endPage < totalPages - 1) {
                pages.push('...');
            }

            pages.push(totalPages);
        }

        return pages;
    };

    // Format date
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    if (loading) return <DetailSkeleton />;

    if (!manga) return (
        <div className="min-h-screen flex items-center justify-center">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    Manga not found
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                    The manga you're looking for doesn't exist.
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Section 1: Gambar + Description */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                    {/* Gambar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow">
                            <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden mb-4">
                                <Image
                                    src={manga.cover_url}
                                    alt={manga.title}
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            </div>

                            {/* Action Buttons */}
                            {chapters && chapters.length > 0 && (
                                <div className="space-y-2">
                                    <button
                                        onClick={() => window.location.href = `/pages/${chapters[0].id}`}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm"
                                    >
                                        Read First Chapter
                                    </button>
                                    <button
                                        onClick={() => window.location.href = `/pages/${chapters[chapters.length - 1].id}`}
                                        className="w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-2.5 px-4 rounded-lg transition-colors text-sm"
                                    >
                                        Read Latest Chapter
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Description */}
                    <div className="lg:col-span-2">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow h-full">
                            {/* Title */}
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
                                {manga.title}
                            </h1>

                            {/* ✅ Meta Info - Dipindah ke bawah judul */}
                            <div className="space-y-2 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
                                {/* Author */}
                                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                    <User className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                    <span className="text-sm">
                                        <span className="font-medium">Author:</span> {manga.author}
                                    </span>
                                </div>

                                {/* Year */}
                                {manga.year && (
                                    <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                        <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                        <span className="text-sm">
                                            <span className="font-medium">Year:</span> {manga.year}
                                        </span>
                                    </div>
                                )}

                                {/* Created Date */}
                                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                    <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                                    <span className="text-sm">
                                        <span className="font-medium">Added:</span> {formatDate(manga.createdAt)}
                                    </span>
                                </div>

                                {/* Status */}
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Status:</span>
                                    <span className={`px-3 py-1 text-xs font-semibold rounded-full ${manga.status === 'ongoing'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                        : manga.status === 'completed'
                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                            : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                        }`}>
                                        {manga.status.toUpperCase()}
                                    </span>
                                </div>

                                {/* Rating (optional - jika ada di data) */}
                                {/* <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                                    <Star className="h-4 w-4 text-yellow-500" />
                                    <span className="text-sm">
                                        <span className="font-medium">Rating:</span> 8.5/10
                                    </span>
                                </div> */}
                            </div>

                            {/* Synopsis */}
                            <div className="mb-6">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                    Synopsis
                                </h2>
                                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                                    {manga.description || 'No description available.'}
                                </p>
                            </div>

                            {/* Genres */}
                            {manga.categories && manga.categories.length > 0 && (
                                <div>
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                        <Tag className="h-5 w-5" /> Genres
                                    </h2>
                                    <div className="flex flex-wrap gap-2">
                                        {manga.categories.map((category, index) => (
                                            <span
                                                key={`category-${index}`}
                                                className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs px-3 py-1 rounded-full"
                                            >
                                                {category}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Section 2: Chapters */}
                <div id="chapters-section" className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow mb-6">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Chapters {pagination && pagination.total > 0 && `(${pagination.total})`}
                    </h2>

                    {/* Loading State */}
                    {loadingChapters && (
                        <div className="flex flex-col justify-center items-center py-12">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-3" />
                            <p className="text-gray-500 dark:text-gray-400">Loading chapters...</p>
                        </div>
                    )}

                    {/* No Chapters State */}
                    {!loadingChapters && (!chapters || chapters.length === 0) && (
                        <div className="flex flex-col items-center justify-center py-16">
                            <div className="bg-gray-100 dark:bg-gray-700 rounded-full p-6 mb-4">
                                <BookX className="h-16 w-16 text-gray-400 dark:text-gray-500" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                                No Chapters Available
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 text-center max-w-md mb-6">
                                This manga doesn't have any chapters yet.
                            </p>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => window.location.href = '/'}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                                >
                                    Browse Manga
                                </button>
                                <button
                                    onClick={() => fetchMangaDetail()}
                                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg transition-colors"
                                >
                                    Refresh
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Has Chapters */}
                    {!loadingChapters && chapters && chapters.length > 0 && (
                        <>
                            <ChapterList chapters={chapters} mangaId={manga.id} />

                            {/* Pagination */}
                            {pagination && pagination.totalPages > 1 && (
                                <div className="mt-8 flex flex-col items-center gap-4">
                                    <div className="flex items-center gap-2">
                                        {/* Previous */}
                                        <button
                                            onClick={() => loadPage(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <ChevronLeft className="h-5 w-5" />
                                        </button>

                                        {/* Page Numbers */}
                                        <div className="flex items-center gap-1">
                                            {getPageNumbers().map((page, index) => (
                                                page === '...' ? (
                                                    <span
                                                        key={`ellipsis-${index}`}
                                                        className="px-3 py-2 text-gray-500 dark:text-gray-400"
                                                    >
                                                        ...
                                                    </span>
                                                ) : (
                                                    <button
                                                        key={`page-${page}`}
                                                        onClick={() => loadPage(page as number)}
                                                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${currentPage === page
                                                            ? 'bg-blue-600 text-white'
                                                            : 'border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300'
                                                            }`}
                                                    >
                                                        {page}
                                                    </button>
                                                )
                                            ))}
                                        </div>

                                        {/* Next */}
                                        <button
                                            onClick={() => loadPage(currentPage + 1)}
                                            disabled={currentPage === pagination.totalPages}
                                            className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                        >
                                            <ChevronRight className="h-5 w-5" />
                                        </button>
                                    </div>

                                    {/* Info */}
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        Page {currentPage} of {pagination.totalPages} • Total {pagination.total} chapters
                                    </p>
                                </div>
                            )}
                        </>
                    )}
                </div>

                {/* Section 3: Manga Terkait */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                        Related Manga
                    </h2>

                    {/* Loading State */}
                    {loadingSimilar && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {[1, 2, 3, 4, 5, 6].map((item) => (
                                <div key={item} className="animate-pulse">
                                    <div className="bg-gray-200 dark:bg-gray-700 rounded-lg aspect-[3/4] mb-2"></div>
                                    <div className="bg-gray-200 dark:bg-gray-700 rounded h-4 w-3/4"></div>
                                </div>
                            ))}
                        </div>
                    )}

                    {/* No Similar Manga */}
                    {!loadingSimilar && similarManga.length === 0 && (
                        <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                            No related manga found.
                        </p>
                    )}

                    {/* Similar Manga Grid */}
                    {!loadingSimilar && similarManga.length > 0 && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                            {similarManga.map((item) => (
                                <Link
                                    key={item.id}
                                    href={`/manga/${item.id}`}
                                    className="group"
                                >
                                    <div className="relative w-full aspect-[3/4] rounded-lg overflow-hidden mb-2">
                                        <Image
                                            src={item.cover_url}
                                            alt={item.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                                            sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, (max-width: 1024px) 25vw, 16vw"
                                        />
                                    </div>
                                    <h3 className="text-sm font-medium text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                        {item.title}
                                    </h3>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}