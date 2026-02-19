// Standardized interfaces that will remain consistent regardless of backend
export interface Manga {
    id: string;
    title: string;
    description: string;
    cover_url: string;
    author: string;
    artist: string;
    status: 'ongoing' | 'completed' | 'hiatus' | 'cancelled';
    year: number | null;
    categories: string[];
    demographic: Demographic | null;
    lastChapter: string | null;
    lastVolume: string | null;
    createdAt: string;
    updatedAt: string;
}

export interface MangaDetail extends Manga {
    //     altTitles: { [key: string]: string }[];
    chapters: Chapter[];
    //     volumes: number | null;
    //     contentRating: ContentRating;
    //     publicationStatus: string;
}

export interface Chapter {
    id: string;
    mangaId: string;
    number: number;
    title: string | null;
    chapter: string;
    volume: string | null;
    pages: number;
    translatedLanguage: string;
    scanlationGroup: string | null;
    publishAt: string;
    readableAt: string;
    createdAt: string;
    updatedAt: string;
}

export interface PageItem {
    id: string;
    chapter_id: string;
    page_no: number;
    image_url: string;
    created_at: string;
    updated_at: string | null;
}

export interface ChapterNavInfo {
    id: string;
    number: number;
    title: string;
}

export interface ChapterNavigation {
    current_chapter: ChapterNavInfo;
    prev_chapter: ChapterNavInfo | null;
    next_chapter: ChapterNavInfo | null;
}

export interface ChapterPages {
    pages: PageItem[];
    navigation: ChapterNavigation;
}

export interface SearchFilters {
    title?: string;
    tags?: string[];
    status?: string[];
    demographic?: string[];
    contentRating?: string[];
    sortBy?: 'latestUploadedChapter' | 'relevance' | 'followedCount' | 'createdAt' | 'updatedAt' | 'title';
    order?: 'asc' | 'desc';
    limit?: number;
    offset?: number;
}

export interface PaginationInfo {
    total: number;
    limit: number;
    offset: number;
    currentPage: number;
    totalPages: number;
}

export interface ApiResponse<T> {
    success?: boolean;  // Add this
    message?: string;   // Add this
    data: T;
    pagination?: PaginationInfo;
    error?: string;
}

export type Demographic = 'shounen' | 'shoujo' | 'seinen' | 'josei' | 'none';
export type ContentRating = 'safe' | 'suggestive' | 'erotica' | 'pornographic';

// Auth Types
export type UserRole = 'USER' | 'ADMIN';

export interface User {
    id: string;
    username: string;
    email: string;
    name: string;
    role: UserRole;
    created_at: string;
    updated_at: string;
}

export interface AuthResponse {
    user: User;
    accessToken: string;
    refreshToken: string;
}

export interface LoginPayload {
    identifier: string;
    password: string;
}

export interface RegisterPayload {
    username: string;
    email: string;
    name: string;
    password: string;
}