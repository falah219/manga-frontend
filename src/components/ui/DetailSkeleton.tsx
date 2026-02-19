export default function DetailSkeleton() {
    return (
        <div className="min-h-screen">
            {/* Banner Background Skeleton */}
            <div className="relative h-96 w-full bg-gray-200 dark:bg-gray-800 animate-pulse" />

            {/* Content Skeleton */}
            <div className="relative -mt-64 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
                <div className="flex flex-col lg:flex-row gap-8">
                    {/* Cover and Quick Info Skeleton */}
                    <div className="lg:w-1/3">
                        <div className="sticky top-20">
                            {/* Cover Skeleton */}
                            <div className="w-full aspect-[3/4] rounded-lg bg-gray-300 dark:bg-gray-700 animate-pulse mb-6" />

                            {/* Quick Actions Skeleton */}
                            <div className="space-y-3">
                                <div className="w-full h-12 bg-gray-300 dark:bg-gray-700 rounded-lg animate-pulse" />
                                <div className="w-full h-12 bg-gray-300 dark:bg-gray-700 rounded-lg animate-pulse" />
                            </div>
                        </div>
                    </div>

                    {/* Details Skeleton */}
                    <div className="lg:w-2/3">
                        {/* Title and Meta Skeleton */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 mb-6">
                            {/* Title */}
                            <div className="h-8 w-3/4 bg-gray-300 dark:bg-gray-700 rounded animate-pulse mb-4" />

                            {/* Alt Titles */}
                            <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-600 rounded animate-pulse mb-4" />

                            {/* Meta Info */}
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                <div className="h-6 w-20 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                            </div>

                            {/* Description */}
                            <div className="mb-6">
                                <div className="h-5 w-24 bg-gray-300 dark:bg-gray-700 rounded animate-pulse mb-3" />
                                <div className="space-y-2">
                                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                    <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                    <div className="h-4 w-5/6 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                    <div className="h-4 w-3/4 bg-gray-200 dark:bg-gray-600 rounded animate-pulse" />
                                </div>
                            </div>

                            {/* Tags */}
                            <div>
                                <div className="h-5 w-32 bg-gray-300 dark:bg-gray-700 rounded animate-pulse mb-3" />
                                <div className="flex flex-wrap gap-2">
                                    {Array.from({ length: 8 }).map((_, i) => (
                                        <div
                                            key={i}
                                            className="h-7 w-20 bg-gray-200 dark:bg-gray-600 rounded-full animate-pulse"
                                        />
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Chapters Section Skeleton */}
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6">
                            <div className="h-5 w-32 bg-gray-300 dark:bg-gray-700 rounded animate-pulse mb-4" />

                            <div className="space-y-2 max-h-[600px] overflow-hidden">
                                {Array.from({ length: 10 }).map((_, i) => (
                                    <div
                                        key={i}
                                        className="h-20 bg-gray-100 dark:bg-gray-700 rounded-lg animate-pulse"
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}