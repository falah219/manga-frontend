'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ChapterNavigation } from '@/types';

interface ReaderControlsProps {
    totalPages: number;
    onJumpToPage: (pageIndex: number) => void;
    navigation: ChapterNavigation;
}

export default function ReaderControls({
    totalPages,
    onJumpToPage,
    navigation
}: ReaderControlsProps) {
    const router = useRouter();
    const [jumpInput, setJumpInput] = useState('');

    const handleJump = () => {
        const pageNum = parseInt(jumpInput);
        if (pageNum >= 1 && pageNum <= totalPages) {
            onJumpToPage(pageNum - 1);
            setJumpInput('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') handleJump();
    };

    return (
        <div className="fixed top-0 left-0 right-0 z-50 bg-gray-900 text-white border-b border-gray-700">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-14">
                    {/* Left - Back + Chapter title */}
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 hover:text-blue-400 transition-colors"
                        >
                            <ArrowLeft className="h-5 w-5" />
                            <span className="hidden sm:inline">Back</span>
                        </button>

                        <div className="h-6 w-px bg-gray-700" />

                        <span className="text-sm truncate max-w-[200px] sm:max-w-none">
                            Ch. {navigation.current_chapter.number} - {navigation.current_chapter.title}
                        </span>
                    </div>

                    {/* Right - Jump to page */}
                    <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-400 hidden sm:inline">Go to page:</span>
                        <input
                            type="number"
                            min={1}
                            max={totalPages}
                            value={jumpInput}
                            onChange={(e) => setJumpInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={`1-${totalPages}`}
                            className="w-20 px-2 py-1 text-sm bg-gray-800 border border-gray-600 rounded text-white text-center focus:outline-none focus:border-blue-500"
                        />
                        <button
                            onClick={handleJump}
                            className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 rounded transition-colors"
                        >
                            Go
                        </button>
                    </div>
                </div>
            </div>

            {/* Floating chapter navigation */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-gray-900/90 backdrop-blur-sm px-6 py-3 rounded-full border border-gray-700">
                {navigation.prev_chapter ? (
                    <button
                        onClick={() => router.push(`/pages/${navigation.prev_chapter!.id}`)}
                        className="flex items-center gap-2 text-sm hover:text-blue-400 transition-colors"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Prev Chapter
                    </button>
                ) : (
                    <span className="flex items-center gap-2 text-sm text-gray-600 cursor-not-allowed">
                        <ChevronLeft className="h-4 w-4" />
                        Prev Chapter
                    </span>
                )}

                <div className="h-4 w-px bg-gray-700" />

                {navigation.next_chapter ? (
                    <button
                        onClick={() => router.push(`/pages/${navigation.next_chapter!.id}`)}
                        className="flex items-center gap-2 text-sm hover:text-blue-400 transition-colors"
                    >
                        Next Chapter
                        <ChevronRight className="h-4 w-4" />
                    </button>
                ) : (
                    <span className="flex items-center gap-2 text-sm text-gray-600 cursor-not-allowed">
                        Next Chapter
                        <ChevronRight className="h-4 w-4" />
                    </span>
                )}
            </div>
        </div>
    );
}