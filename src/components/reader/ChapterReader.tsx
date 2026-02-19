import Image from 'next/image';
import { PageItem } from '@/types';
import { MutableRefObject } from 'react';

interface ChapterReaderProps {
    pages: PageItem[];
    pageRefs: MutableRefObject<(HTMLDivElement | null)[]>;
}

export default function ChapterReader({
    pages,
    pageRefs
}: ChapterReaderProps) {
    return (
        <div className="max-w-4xl mx-auto pt-16 pb-24">
            {pages.map((page, index) => (
                <div
                    key={page.id}
                    ref={(el) => { pageRefs.current[index] = el; }}
                    className="relative w-full"
                >
                    <Image
                        src={page.image_url}
                        alt={`Page ${page.page_no}`}
                        width={1200}
                        height={1800}
                        className="w-full h-auto"
                        loading="lazy"
                        quality={90}
                    />
                </div>
            ))}
        </div>
    );
}