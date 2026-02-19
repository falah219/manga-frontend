import { Manga } from '@/types';
import MangaCard from './MangaCard';
import EmptyState from '@/components/ui/EmptyState';

interface MangaGridProps {
    mangaList: Manga[];
}

export default function MangaGrid({ mangaList }: MangaGridProps) {
    if (mangaList.length === 0) {
        return <EmptyState message="No manga found" />;
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {mangaList.map((manga) => (
                <MangaCard key={manga.id} manga={manga} />
            ))}
        </div>
    );
}