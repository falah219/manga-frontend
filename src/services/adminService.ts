import { ApiResponse, Manga, Chapter, PageItem } from '@/types';
import authService from './authService';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

class AdminService {
    // ==================== MANGA CRUD ====================

    async getMangaList(page: number = 1, limit: number = 10): Promise<ApiResponse<Manga[]>> {
        try {
            const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas?${params}`);
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: [], error: result.message || 'Gagal memuat manga' };
            }

            return { success: true, data: result.data || [], pagination: result.pagination };
        } catch (error) {
            console.error('Get manga list error:', error);
            return { success: false, data: [], error: 'Gagal terhubung ke server' };
        }
    }

    async createManga(formData: FormData): Promise<ApiResponse<Manga>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas`, {
                method: 'POST',
                body: formData,  // FormData (cover + fields), jangan set Content-Type
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null as any, error: result.message || 'Gagal membuat manga' };
            }

            return { success: true, message: result.message || 'Manga berhasil dibuat', data: result.data };
        } catch (error) {
            console.error('Create manga error:', error);
            return { success: false, data: null as any, error: 'Gagal terhubung ke server' };
        }
    }

    async updateManga(id: string, formData: FormData): Promise<ApiResponse<Manga>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas/${id}`, {
                method: 'PATCH',
                body: formData,
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null as any, error: result.message || 'Gagal mengupdate manga' };
            }

            return { success: true, message: result.message || 'Manga berhasil diupdate', data: result.data };
        } catch (error) {
            console.error('Update manga error:', error);
            return { success: false, data: null as any, error: 'Gagal terhubung ke server' };
        }
    }

    async deleteManga(id: string): Promise<ApiResponse<null>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas/${id}`, {
                method: 'DELETE',
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null, error: result.message || 'Gagal menghapus manga' };
            }

            return { success: true, message: result.message || 'Manga berhasil dihapus', data: null };
        } catch (error) {
            console.error('Delete manga error:', error);
            return { success: false, data: null, error: 'Gagal terhubung ke server' };
        }
    }

    async getMangaDetail(id: string): Promise<ApiResponse<any>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas/${id}`);
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null, error: result.message || 'Gagal memuat detail manga' };
            }

            return { success: true, data: result.data };
        } catch (error) {
            console.error('Get manga detail error:', error);
            return { success: false, data: null, error: 'Gagal terhubung ke server' };
        }
    }

    // ==================== CHAPTER CRUD ====================

    async getChapterList(mangaId: string, page: number = 1, limit: number = 50): Promise<ApiResponse<Chapter[]>> {
        try {
            const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas/${mangaId}/chapters?${params}`);
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: [], error: result.message || 'Gagal memuat chapters' };
            }

            return { success: true, data: result.data || [], pagination: result.pagination };
        } catch (error) {
            console.error('Get chapters error:', error);
            return { success: false, data: [], error: 'Gagal terhubung ke server' };
        }
    }

    async createChapter(mangaId: string, data: { number: number; title?: string }): Promise<ApiResponse<Chapter>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/mangas/${mangaId}/chapters`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null as any, error: result.message || 'Gagal membuat chapter' };
            }

            return { success: true, message: result.message || 'Chapter berhasil dibuat', data: result.data };
        } catch (error) {
            console.error('Create chapter error:', error);
            return { success: false, data: null as any, error: 'Gagal terhubung ke server' };
        }
    }

    async updateChapter(chapterId: string, data: { number?: number; title?: string }): Promise<ApiResponse<Chapter>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/chapters/${chapterId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null as any, error: result.message || 'Gagal mengupdate chapter' };
            }

            return { success: true, message: result.message || 'Chapter berhasil diupdate', data: result.data };
        } catch (error) {
            console.error('Update chapter error:', error);
            return { success: false, data: null as any, error: 'Gagal terhubung ke server' };
        }
    }

    async deleteChapter(chapterId: string): Promise<ApiResponse<null>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/chapters/${chapterId}`, {
                method: 'DELETE',
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null, error: result.message || 'Gagal menghapus chapter' };
            }

            return { success: true, message: result.message || 'Chapter berhasil dihapus', data: null };
        } catch (error) {
            console.error('Delete chapter error:', error);
            return { success: false, data: null, error: 'Gagal terhubung ke server' };
        }
    }

    // ==================== PAGE CRUD ====================

    async getPages(chapterId: string): Promise<ApiResponse<PageItem[]>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/pages/${chapterId}`);
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: [], error: result.message || 'Gagal memuat pages' };
            }

            const pages = (result.data || []).sort((a: PageItem, b: PageItem) => a.page_no - b.page_no);
            return { success: true, data: pages };
        } catch (error) {
            console.error('Get pages error:', error);
            return { success: false, data: [], error: 'Gagal terhubung ke server' };
        }
    }

    async uploadPages(chapterId: string, formData: FormData): Promise<ApiResponse<PageItem[]>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/pages/${chapterId}/upload`, {
                method: 'POST',
                body: formData,
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: [], error: result.message || 'Gagal mengupload pages' };
            }

            return { success: true, message: result.message || 'Pages berhasil diupload', data: result.data || [] };
        } catch (error) {
            console.error('Upload pages error:', error);
            return { success: false, data: [], error: 'Gagal terhubung ke server' };
        }
    }

    async updatePage(pageId: string, formData: FormData): Promise<ApiResponse<PageItem>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/pages/${pageId}`, {
                method: 'PATCH',
                body: formData,
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null as any, error: result.message || 'Gagal mengupdate page' };
            }

            return { success: true, message: result.message || 'Page berhasil diupdate', data: result.data };
        } catch (error) {
            console.error('Update page error:', error);
            return { success: false, data: null as any, error: 'Gagal terhubung ke server' };
        }
    }

    async deletePage(pageId: string): Promise<ApiResponse<null>> {
        try {
            const response = await authService.authenticatedFetch(`${API_BASE}/pages/${pageId}`, {
                method: 'DELETE',
            });
            const result = await response.json();

            if (!response.ok) {
                return { success: false, data: null, error: result.message || 'Gagal menghapus page' };
            }

            return { success: true, message: result.message || 'Page berhasil dihapus', data: null };
        } catch (error) {
            console.error('Delete page error:', error);
            return { success: false, data: null, error: 'Gagal terhubung ke server' };
        }
    }
}

export default new AdminService();
