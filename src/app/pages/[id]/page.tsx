'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import mangaService from '@/services/mangaService';
import { ChapterPages } from '@/types';
import ChapterReader from '@/components/reader/ChapterReader';
import ReaderControls from '@/components/reader/ReaderControls';
import ReaderSkeleton from '@/components/ui/ReaderSkeleton';

export default function ChapterPage() {
    const params = useParams();
    const chapterId = params.id as string;

    const [chapterData, setChapterData] = useState<ChapterPages | null>(null);
    const [loading, setLoading] = useState(true);
    const pageRefs = useRef<(HTMLDivElement | null)[]>([]);

    useEffect(() => {
        fetchChapterPages();
    }, [chapterId]);

    const fetchChapterPages = async () => {
        setLoading(true);
        const response = await mangaService.getChapterPages(chapterId);
        if (response.data) {
            setChapterData(response.data);
        }
        setLoading(false);
    };

    const scrollToPage = (pageIndex: number) => {
        pageRefs.current[pageIndex]?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    if (loading) return <ReaderSkeleton />;
    if (!chapterData) return <div>Chapter not found</div>;

    return (
        <div className="min-h-screen bg-gray-900">
            <ReaderControls
                totalPages={chapterData.pages.length}
                onJumpToPage={scrollToPage}
                navigation={chapterData.navigation}
            />

            <ChapterReader
                pages={chapterData.pages}
                pageRefs={pageRefs}
            />
        </div>
    );
}
