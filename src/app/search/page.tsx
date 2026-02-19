'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import mangaService from '@/services/mangaService';
import { Manga, SearchFilters as SearchFiltersType } from '@/types';
import SearchFilters from '@/components/search/SearchFilters';
import MangaGrid from '@/components/manga/MangaGrid';
import Pagination from '@/components/ui/Pagination';
import MangaSkeleton from '@/components/ui/MangaSkeleton';

export default function SearchPage() {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';

    const [mangaList, setMangaList] = useState<Manga[]>([]);
    const [loading, setLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [filters, setFilters] = useState<SearchFiltersType>({
        title: query,
        tags: [],
        status: [],
        demographic: [],
        contentRating: ['safe', 'suggestive'],
        sortBy: 'relevance',
        order: 'desc'
    });

    useEffect(() => {
        searchManga();
    }, [filters, currentPage]);

    useEffect(() => {
        setFilters(prev => ({ ...prev, title: query }));
    }, [query]);

    const searchManga = async () => {
        setLoading(true);
        const response = await mangaService.searchManga({
            ...filters,
            limit: 20,
            offset: (currentPage - 1) * 20
        });

        if (response.data) {
            setMangaList(response.data);
            if (response.pagination) {
                setTotalPages(response.pagination.totalPages);
            }
        }
        setLoading(false);
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex flex-col lg:flex-row gap-8">
                {/* Filters Sidebar */}
                <aside className="w-full lg:w-64 flex-shrink-0">
                    <SearchFilters
                        filters={filters}
                        onFiltersChange={setFilters}
                        onSearch={() => {
                            setCurrentPage(1);
                            searchManga();
                        }}
                    />
                </aside>

                {/* Results */}
                <main className="flex-1">
                    <div className="mb-6 flex items-center justify-between">
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            {query ? `Search results for "${query}"` : 'Advanced Search'}
                        </h1>

                        <select
                            value={`${filters.sortBy}-${filters.order}`}
                            onChange={(e) => {
                                const [sortBy, order] = e.target.value.split('-');
                                setFilters({ ...filters, sortBy: sortBy as any, order: order as any });
                            }}
                            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                        >
                            <option value="relevance-desc">Most Relevant</option>
                            <option value="followedCount-desc">Most Popular</option>
                            <option value="createdAt-desc">Recently Added</option>
                            <option value="updatedAt-desc">Recently Updated</option>
                            <option value="title-asc">Title (A-Z)</option>
                            <option value="title-desc">Title (Z-A)</option>
                        </select>
                    </div>

                    {loading ? (
                        <MangaSkeleton count={20} />
                    ) : (
                        <>
                            <MangaGrid mangaList={mangaList} />
                            {totalPages > 1 && (
                                <Pagination
                                    currentPage={currentPage}
                                    totalPages={totalPages}
                                    onPageChange={setCurrentPage}
                                />
                            )}
                        </>
                    )}
                </main>
            </div>
        </div>
    );
}