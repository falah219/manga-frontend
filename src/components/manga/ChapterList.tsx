import { Chapter } from '@/types';
import Link from 'next/link';
import { Clock, Users } from 'lucide-react';

interface ChapterListProps {
    chapters: Chapter[];
    mangaId: string;
}

export default function ChapterList({ chapters, mangaId }: ChapterListProps) {
    if (chapters.length === 0) {
        return (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No chapters available yet
            </div>
        );
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - date.getTime());
        const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
        if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
        return `${Math.floor(diffDays / 365)} years ago`;
    };

    return (
        <div className="space-y-2 max-h-[600px] overflow-y-auto">
            {chapters.map((chapter) => (
                <Link
                    key={chapter.id}
                    href={`/pages/${chapter.id}`}
                    className="block"
                >
                    <div className="flex items-center justify-between p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors border border-gray-200 dark:border-gray-700">
                        <div className="flex-1">
                            <div className="flex items-center gap-3">
                                <span className="font-medium text-gray-900 dark:text-white">
                                    {chapter.volume && `Vol. ${chapter.volume} `}
                                    Chapter {chapter.chapter}
                                </span>
                                {chapter.title && (
                                    <span className="text-gray-600 dark:text-gray-400">
                                        - {chapter.title}
                                    </span>
                                )}
                            </div>

                            <div className="flex items-center gap-4 mt-1 text-sm text-gray-500 dark:text-gray-400">
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {formatDate(chapter.publishAt)}
                                </span>
                                {chapter.scanlationGroup && (
                                    <span className="flex items-center gap-1">
                                        <Users className="h-3 w-3" />
                                        {chapter.scanlationGroup}
                                    </span>
                                )}
                                <span className="text-xs bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                                    {chapter.translatedLanguage.toUpperCase()}
                                </span>
                            </div>
                        </div>
                    </div>
                </Link>
            ))}
        </div>
    );
}