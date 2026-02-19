import { BookX } from 'lucide-react';

interface EmptyStateProps {
    message?: string;
    description?: string;
}

export default function EmptyState({
    message = 'No results found',
    description = 'Try adjusting your filters or search terms'
}: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16">
            <BookX className="h-24 w-24 text-gray-300 dark:text-gray-600 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                {message}
            </h3>
            <p className="text-gray-600 dark:text-gray-400 text-center max-w-sm">
                {description}
            </p>
        </div>
    );
}