'use client';

import { useState, useRef, useCallback } from 'react';
import { Upload, X, ImageIcon } from 'lucide-react';

interface ImageUploadProps {
    onFilesSelected: (files: File[]) => void;
    multiple?: boolean;
    preview?: string | null;  // existing image URL for preview
    label?: string;
    accept?: string;
}

export default function ImageUpload({
    onFilesSelected,
    multiple = false,
    preview = null,
    label = 'Upload Image',
    accept = 'image/*',
}: ImageUploadProps) {
    const [previews, setPreviews] = useState<string[]>(preview ? [preview] : []);
    const [isDragOver, setIsDragOver] = useState(false);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleFiles = useCallback((files: FileList | null) => {
        if (!files || files.length === 0) return;

        const fileArray = Array.from(files);
        onFilesSelected(fileArray);

        // Generate previews
        const newPreviews: string[] = [];
        fileArray.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                newPreviews.push(e.target?.result as string);
                if (newPreviews.length === fileArray.length) {
                    setPreviews(multiple ? newPreviews : [newPreviews[0]]);
                }
            };
            reader.readAsDataURL(file);
        });
    }, [onFilesSelected, multiple]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(false);
        handleFiles(e.dataTransfer.files);
    }, [handleFiles]);

    const handleDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback(() => {
        setIsDragOver(false);
    }, []);

    const clearPreview = useCallback((index: number) => {
        setPreviews(prev => prev.filter((_, i) => i !== index));
    }, []);

    return (
        <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {label}
            </label>

            {/* Drop Zone */}
            <div
                onClick={() => inputRef.current?.click()}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                className={`
                    relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200
                    ${isDragOver
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                        : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-700/50'
                    }
                `}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept={accept}
                    multiple={multiple}
                    onChange={(e) => handleFiles(e.target.files)}
                    className="hidden"
                />

                <div className="flex flex-col items-center gap-2">
                    <div className="p-3 rounded-xl bg-gray-100 dark:bg-gray-600">
                        <Upload className="h-6 w-6 text-gray-400 dark:text-gray-300" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Drag & drop atau <span className="text-blue-600 dark:text-blue-400">pilih file</span>
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {multiple ? 'Bisa pilih multiple file' : 'PNG, JPG, WEBP'}
                        </p>
                    </div>
                </div>
            </div>

            {/* Previews */}
            {previews.length > 0 && (
                <div className={`grid gap-3 ${multiple ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5' : 'grid-cols-1 max-w-xs'}`}>
                    {previews.map((src, idx) => (
                        <div key={idx} className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-600">
                            <img
                                src={src}
                                alt={`Preview ${idx + 1}`}
                                className="w-full h-32 object-cover"
                            />
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    clearPreview(idx);
                                }}
                                className="absolute top-1 right-1 p-1 rounded-full bg-black/60 text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
