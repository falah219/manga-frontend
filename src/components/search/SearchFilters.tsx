'use client';

import { useState, useEffect } from 'react';
import { ChevronDown, Filter, X } from 'lucide-react';
import mangaService from '@/services/mangaService';
import { SearchFilters as SearchFiltersType } from '@/types';

interface SearchFiltersProps {
    filters: SearchFiltersType;
    onFiltersChange: (filters: SearchFiltersType) => void;
    onSearch: () => void;
}

export default function SearchFilters({ filters, onFiltersChange, onSearch }: SearchFiltersProps) {
    const [tags, setTags] = useState<any[]>([]);
    const [expandedSections, setExpandedSections] = useState<string[]>(['status', 'demographic']);
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

    useEffect(() => {
        fetchTags();
    }, []);

    const fetchTags = async () => {
        const response = await mangaService.getTags();
        if (response.data) {
            setTags(response.data);
        }
    };

    const toggleSection = (section: string) => {
        setExpandedSections(prev =>
            prev.includes(section)
                ? prev.filter(s => s !== section)
                : [...prev, section]
        );
    };

    const handleTagToggle = (tagId: string) => {
        const newTags = filters.tags?.includes(tagId)
            ? filters.tags.filter(t => t !== tagId)
            : [...(filters.tags || []), tagId];
        onFiltersChange({ ...filters, tags: newTags });
    };

    const statusOptions = [
        { value: 'ongoing', label: 'Ongoing' },
        { value: 'completed', label: 'Completed' },
        { value: 'hiatus', label: 'Hiatus' },
        { value: 'cancelled', label: 'Cancelled' }
    ];

    const demographicOptions = [
        { value: 'shounen', label: 'Shounen' },
        { value: 'shoujo', label: 'Shoujo' },
        { value: 'seinen', label: 'Seinen' },
        { value: 'josei', label: 'Josei' }
    ];

    const FilterContent = () => (
        <div className="space-y-6">
            {/* Status Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <button
                    onClick={() => toggleSection('status')}
                    className="w-full flex items-center justify-between text-left font-semibold text-gray-900 dark:text-white"
                >
                    <span>Status</span>
                    <ChevronDown
                        className={`h-4 w-4 transition-transform ${expandedSections.includes('status') ? 'rotate-180' : ''
                            }`}
                    />
                </button>

                {expandedSections.includes('status') && (
                    <div className="mt-3 space-y-2">
                        {statusOptions.map(option => (
                            <label key={option.value} className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.status?.includes(option.value) || false}
                                    onChange={(e) => {
                                        const newStatus = e.target.checked
                                            ? [...(filters.status || []), option.value]
                                            : filters.status?.filter(s => s !== option.value) || [];
                                        onFiltersChange({ ...filters, status: newStatus });
                                    }}
                                    className="mr-2 rounded text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    {option.label}
                                </span>
                            </label>
                        ))}
                    </div>
                )}
            </div>

            {/* Demographic Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <button
                    onClick={() => toggleSection('demographic')}
                    className="w-full flex items-center justify-between text-left font-semibold text-gray-900 dark:text-white"
                >
                    <span>Demographic</span>
                    <ChevronDown
                        className={`h-4 w-4 transition-transform ${expandedSections.includes('demographic') ? 'rotate-180' : ''
                            }`}
                    />
                </button>

                {expandedSections.includes('demographic') && (
                    <div className="mt-3 space-y-2">
                        {demographicOptions.map(option => (
                            <label key={option.value} className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={filters.demographic?.includes(option.value) || false}
                                    onChange={(e) => {
                                        const newDemo = e.target.checked
                                            ? [...(filters.demographic || []), option.value]
                                            : filters.demographic?.filter(d => d !== option.value) || [];
                                        onFiltersChange({ ...filters, demographic: newDemo });
                                    }}
                                    className="mr-2 rounded text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm text-gray-700 dark:text-gray-300">
                                    {option.label}
                                </span>
                            </label>
                        ))}
                    </div>
                )}
            </div>

            {/* Genres/Tags Filter */}
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4">
                <button
                    onClick={() => toggleSection('genres')}
                    className="w-full flex items-center justify-between text-left font-semibold text-gray-900 dark:text-white"
                >
                    <span>Genres</span>
                    <ChevronDown
                        className={`h-4 w-4 transition-transform ${expandedSections.includes('genres') ? 'rotate-180' : ''
                            }`}
                    />
                </button>

                {expandedSections.includes('genres') && (
                    <div className="mt-3 space-y-2 max-h-64 overflow-y-auto">
                        {tags
                            .filter(tag => tag.attributes.group === 'genre')
                            .map(tag => (
                                <label key={tag.id} className="flex items-center">
                                    <input
                                        type="checkbox"
                                        checked={filters.tags?.includes(tag.id) || false}
                                        onChange={() => handleTagToggle(tag.id)}
                                        className="mr-2 rounded text-blue-600 focus:ring-blue-500"
                                    />
                                    <span className="text-sm text-gray-700 dark:text-gray-300">
                                        {tag.attributes.name.en}
                                    </span>
                                </label>
                            ))}
                    </div>
                )}
            </div>

            {/* Apply Filters Button */}
            <button
                onClick={onSearch}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
            >
                Apply Filters
            </button>

            {/* Clear Filters */}
            {(filters.tags?.length || filters.status?.length || filters.demographic?.length) ? (
                <button
                    onClick={() => {
                        onFiltersChange({
                            ...filters,
                            tags: [],
                            status: [],
                            demographic: []
                        });
                        onSearch();
                    }}
                    className="w-full bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-2 px-4 rounded-lg transition-colors"
                >
                    Clear All Filters
                </button>
            ) : null}
        </div>
    );

    return (
        <>
            {/* Mobile Filter Toggle */}
            <button
                onClick={() => setMobileFiltersOpen(true)}
                className="lg:hidden fixed bottom-4 right-4 z-40 bg-blue-600 text-white p-3 rounded-full shadow-lg"
            >
                <Filter className="h-6 w-6" />
            </button>

            {/* Desktop Filters */}
            <div className="hidden lg:block">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    Filters
                </h2>
                <FilterContent />
            </div>

            {/* Mobile Filters Drawer */}
            {mobileFiltersOpen && (
                <>
                    <div
                        className="lg:hidden fixed inset-0 z-40 bg-black bg-opacity-50"
                        onClick={() => setMobileFiltersOpen(false)}
                    />
                    <div className="lg:hidden fixed right-0 top-0 bottom-0 z-50 w-80 bg-gray-50 dark:bg-gray-900 p-4 overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Filters
                            </h2>
                            <button
                                onClick={() => setMobileFiltersOpen(false)}
                                className="p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <FilterContent />
                    </div>
                </>
            )}
        </>
    );
}