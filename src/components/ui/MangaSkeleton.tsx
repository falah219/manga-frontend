interface MangaSkeletonProps {
    count?: number;
}

export default function MangaSkeleton({ count = 12 }: MangaSkeletonProps) {
    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
                    <div className="aspect-[3/4] bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    <div className="p-4">
                        <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2" />
                        <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-2/3" />
                    </div>
                </div>
            ))}
        </div>
    );
}