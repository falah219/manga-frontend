import { Manga } from '@/types';
import Image from 'next/image';
import Link from 'next/link';
import { BookOpen, Star } from 'lucide-react';

interface HeroSectionProps {
    manga: Manga;
}

export default function HeroSection({ manga }: HeroSectionProps) {
    return (
        <div className="relative h-[500px] w-full overflow-hidden">
            {/* Background Image with Blur */}
            <div className="absolute inset-0">
                <Image
                    src={manga.coverUrl}
                    alt={manga.title}
                    fill
                    className="object-cover blur-xl scale-110 opacity-50"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/50 to-transparent" />
            </div>

            {/* Content */}
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    {/* Cover Art */}
                    <div className="relative w-48 h-72 rounded-lg overflow-hidden shadow-2xl flex-shrink-0">
                        <Image
                            src={manga.coverUrl}
                            alt={manga.title}
                            fill
                            className="object-cover"
                            priority
                        />
                    </div>

                    {/* Info */}
                    <div className="text-center md:text-left text-white max-w-2xl">
                        <div className="flex items-center gap-2 mb-2 justify-center md:justify-start">
                            <span className="bg-blue-600 text-white text-xs font-bold px-2 py-1 rounded">
                                FEATURED
                            </span>
                            <span className="bg-yellow-500 text-gray-900 text-xs font-bold px-2 py-1 rounded flex items-center gap-1">
                                <Star className="h-3 w-3" /> TRENDING
                            </span>
                        </div>

                        <h1 className="text-4xl font-bold mb-3">{manga.title}</h1>
                        <p className="text-gray-300 mb-4 line-clamp-3">{manga.description}</p>

                        <div className="flex flex-wrap gap-2 mb-6 justify-center md:justify-start">
                            {manga.tags.slice(0, 5).map((tag) => (
                                <span
                                    key={tag.id}
                                    className="bg-white/10 backdrop-blur-sm text-white text-sm px-3 py-1 rounded-full"
                                >
                                    {tag.name}
                                </span>
                            ))}
                        </div>

                        <Link href={`/manga/${manga.id}`}>
                            <button className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg flex items-center gap-2 transition-colors mx-auto md:mx-0">
                                <BookOpen className="h-5 w-5" />
                                Read Now
                            </button>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}