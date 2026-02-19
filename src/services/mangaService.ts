import {
    Manga,
    MangaDetail,
    Chapter,
    ChapterPages,
    PageItem,
    ChapterNavigation,
    SearchFilters,
    ApiResponse,
    PaginationInfo
} from '@/types';

import placeholderImage from '@/assets/placeholder.jpg';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class MangaService {
    // Helper untuk normalize data dari backend sendiri
    private normalizeBackendManga(data: any): Manga {
        const coverUrl = data.cover_url
            ? `${API_BASE}${data.cover_url}`
            : placeholderImage.src;

        return {
            id: data.id,
            title: data.title,
            description: data.description || '',
            cover_url: coverUrl,
            author: data.author_name || 'Unknown',
            artist: data.author_name || 'Unknown',
            status: (data.status?.toLowerCase() || 'ongoing') as 'ongoing' | 'completed' | 'hiatus' | 'cancelled',
            year: data.year || null,
            categories: data.categories || [],
            demographic: null,
            lastChapter: null,
            lastVolume: null,
            createdAt: data.created_at || new Date().toISOString(),
            updatedAt: data.updated_at || new Date().toISOString()
        };
    }

    // Helper untuk normalize chapter dari backend
    private normalizeBackendChapter(chapterData: any): Chapter {
        return {
            id: chapterData.id,
            mangaId: chapterData.manga_id || chapterData.mangaId || '',
            number: chapterData.number,
            title: chapterData.title || `Chapter ${chapterData.number}`,
            chapter: chapterData.number?.toString() || '0',
            volume: null,
            pages: 0,
            translatedLanguage: 'en',
            scanlationGroup: null,
            publishAt: chapterData.published_at || new Date().toISOString(),
            readableAt: chapterData.published_at || new Date().toISOString(),
            createdAt: chapterData.created_at || new Date().toISOString(),
            updatedAt: chapterData.updated_at || new Date().toISOString()
        };
    }

    // Fetch popular/latest manga with pagination
    async getMangaList(page: number = 1, limit: number = 20): Promise<ApiResponse<Manga[]>> {
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString()
            });

            const response = await fetch(`${API_BASE}/mangas?${params}`);

            if (!response.ok) throw new Error('Failed to fetch manga list');

            const result = await response.json();

            const normalizedData = result.data?.map((manga: any) =>
                this.normalizeBackendManga(manga)
            ) || [];

            return {
                success: true,
                data: normalizedData,
                pagination: result.pagination
            };
        } catch (error) {
            console.error('Error fetching manga list:', error);
            return {
                success: false,
                data: [],
                error: 'Failed to fetch manga list'
            };
        }
    }

    // ✅ Get manga details WITH pagination parameters
    async getMangaDetail(
        mangaId: string,
        page: number = 1,
        limit: number = 15
    ): Promise<ApiResponse<MangaDetail>> {
        try {
            // Fetch manga info
            const mangaResponse = await fetch(`${API_BASE}/mangas/${mangaId}`);

            if (!mangaResponse.ok) throw new Error('Failed to fetch manga details');

            const mangaResult = await mangaResponse.json();

            console.log('Raw Manga Detail Response:', mangaResult);

            const normalizedManga = this.normalizeBackendManga(mangaResult.data);

            // ✅ Fetch chapters dengan pagination
            const chaptersResponse = await this.getMangaChapters(mangaId, page, limit);

            const mangaDetail: MangaDetail = {
                ...normalizedManga,
                chapters: chaptersResponse.data || [],
            };

            console.log('Normalized Manga Detail:', mangaDetail);
            console.log('Chapters Pagination:', chaptersResponse.pagination);

            return {
                success: true,
                data: mangaDetail,
                pagination: chaptersResponse.pagination
            };
        } catch (error) {
            console.error('Error fetching manga detail:', error);
            return {
                success: false,
                data: null as any,
                error: 'Failed to fetch manga details'
            };
        }
    }

    // ✅ Fetch chapters dengan pagination
    async getMangaChapters(
        mangaId: string,
        page: number = 1,
        limit: number = 10
    ): Promise<ApiResponse<Chapter[]>> {
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: limit.toString()
            });

            // ✅ Endpoint: /mangas/:idmanga/chapters (sesuai backend)
            const response = await fetch(
                `${API_BASE}/mangas/${mangaId}/chapters?${params}`
            );

            if (!response.ok) {
                console.log('No chapters found or endpoint error');
                return {
                    success: false,
                    data: [],
                    pagination: undefined
                };
            }

            const result = await response.json();

            console.log('Chapters Response:', result);

            const chapters = result.data?.map((chapter: any) =>
                this.normalizeBackendChapter(chapter)
            ) || [];

            return {
                success: true,
                data: chapters,
                pagination: result.pagination // { total, page, limit, totalPages }
            };
        } catch (error) {
            console.error('Error fetching chapters:', error);
            return {
                success: false,
                data: [],
                error: 'Failed to fetch chapters'
            };
        }
    }

    // Get chapter pages for reading
    async getChapterPages(chapterId: string): Promise<ApiResponse<ChapterPages>> {
        try {
            const response = await fetch(`${API_BASE}/pages/${chapterId}/`);

            if (!response.ok) throw new Error('Failed to fetch chapter pages');

            const result = await response.json();

            // Map pages from API response
            const pages: PageItem[] = (result.data || []).map((page: any) => ({
                id: page.id,
                chapter_id: page.chapter_id,
                page_no: page.page_no,
                image_url: page.image_url,
                created_at: page.created_at,
                updated_at: page.updated_at
            })).sort((a: PageItem, b: PageItem) => a.page_no - b.page_no);

            // Map navigation from API response
            const navigation: ChapterNavigation = {
                current_chapter: result.navigation?.current_chapter || { id: chapterId, number: 0, title: '' },
                prev_chapter: result.navigation?.prev_chapter || null,
                next_chapter: result.navigation?.next_chapter || null
            };

            return {
                success: true,
                data: {
                    pages,
                    navigation
                }
            };
        } catch (error) {
            console.error('Error fetching chapter pages:', error);
            return {
                success: false,
                data: null as any,
                error: 'Failed to fetch chapter pages'
            };
        }
    }

    // Search manga with filters
    async searchManga(filters: SearchFilters): Promise<ApiResponse<Manga[]>> {
        try {
            const params = new URLSearchParams();

            if (filters.title) params.append('title', filters.title);
            if (filters.limit) params.append('limit', filters.limit.toString());
            if (filters.offset) params.append('offset', filters.offset.toString());

            const response = await fetch(`${API_BASE}/mangas/search?${params}`);
            if (!response.ok) throw new Error('Search failed');

            const result = await response.json();
            const normalizedData = result.data?.map((manga: any) =>
                this.normalizeBackendManga(manga)
            ) || [];

            return {
                success: true,
                data: normalizedData,
                pagination: result.pagination
            };
        } catch (error) {
            console.error('Error searching manga:', error);
            return {
                success: false,
                data: [],
                error: 'Search failed'
            };
        }
    }

    // Get similar manga by genre
    async getSimilarManga(mangaId: string): Promise<ApiResponse<Manga[]>> {
        try {
            const response = await fetch(`${API_BASE}/mangas/${mangaId}/similar`);

            if (!response.ok) throw new Error('Failed to fetch similar manga');

            const result = await response.json();

            console.log(result);


            const normalizedData = result.data?.map((manga: any) =>
                this.normalizeBackendManga(manga)
            ) || [];

            return {
                success: true,
                data: normalizedData,
            };
        } catch (error) {
            console.error('Error fetching similar manga:', error);
            return {
                success: false,
                data: [],
                error: 'Failed to fetch similar manga'
            };
        }
    }
}

export default new MangaService();