export default function ReaderSkeleton() {
    return (
        <div className="min-h-screen bg-gray-900">
            {/* Controls Skeleton */}
            <div className="fixed top-0 left-0 right-0 z-50 bg-gray-900 border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-14">
                        {/* Left section */}
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-6 bg-gray-700 rounded animate-pulse" />
                            <div className="h-6 w-px bg-gray-700" />
                            <div className="w-32 h-4 bg-gray-700 rounded animate-pulse" />
                        </div>

                        {/* Center section */}
                        <div className="w-40 h-8 bg-gray-800 rounded-lg animate-pulse" />

                        {/* Right section */}
                        <div className="w-24 h-6 bg-gray-700 rounded animate-pulse" />
                    </div>
                </div>
            </div>

            {/* Reader Content Skeleton */}
            <div className="pt-14 max-w-4xl mx-auto pb-20">
                <div className="space-y-4">
                    {/* Simulate loading pages */}
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div
                            key={i}
                            className="relative w-full aspect-[3/4] bg-gray-800 rounded animate-pulse"
                        >
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="text-gray-600">
                                    <svg
                                        className="w-16 h-16"
                                        fill="none"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                    >
                                        <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                    </svg>
                                    <p className="mt-2 text-sm">Loading pages...</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Floating navigation skeleton */}
            <div className="fixed bottom-8 left-1/2 -translate-x-1/2 w-64 h-12 bg-gray-900/90 backdrop-blur-sm rounded-full border border-gray-700 animate-pulse" />
        </div>
    );
}