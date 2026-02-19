import { Manga } from '@/types';
import Link from 'next/link';
import Image from 'next/image';

interface MangaCardProps {
    manga: Manga;
}

export default function MangaCard({ manga }: MangaCardProps) {
    return (
        <Link 
            href={`/manga/${manga.id}`}
            aria-label={`view for detail ${manga.title}`}
        >
            <div className="group relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                <div className="aspect-[3/4] relative overflow-hidden bg-gray-200 dark:bg-gray-700">
                    <Image
                        src={`${manga.cover_url}`}
                        alt={`${manga.title} manga title`}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    />

                    {/* Status Badge */}
                    <div className="absolute top-2 right-2">
                        <span className={`px-2 py-1 text-xs font-semibold rounded ${manga.status === 'ongoing'
                                ? 'bg-green-500 text-white'
                                : manga.status === 'completed'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-gray-500 text-white'
                            }`}>
                            {manga.status}
                        </span>
                    </div>
                </div>

                <div className="p-4">
                    <h3 className="font-semibold text-gray-900 dark:text-white line-clamp-2 mb-1">
                        {manga.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1">
                        {manga.author}
                    </p>
                    {manga.lastChapter && (
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                            Latest: Ch. {manga.lastChapter}
                        </p>
                    )}
                </div>
            </div>
        </Link>
    );
}