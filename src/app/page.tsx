'use client';

import { useEffect, useState } from 'react';
import mangaService from '@/services/mangaService';
import { Manga } from '@/types';
import MangaGrid from '@/components/manga/MangaGrid';
import Pagination from '@/components/ui/Pagination';
import HeroSection from '@/components/home/HeroSection';
import MangaSkeleton from '@/components/ui/MangaSkeleton';

export default function HomePage() {
  const [mangaList, setMangaList] = useState<Manga[]>([]);
  const [featuredManga, setFeaturedManga] = useState<Manga | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    fetchManga();
    //fetchFeaturedManga();
  }, [currentPage]);

  // useEffect(() => {
  //   fetchFeaturedManga();
  // }, []); // Hanya sekali saat mount

  const fetchManga = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await mangaService.getMangaList(currentPage, 20);
      if (response.data) {
        setMangaList(response.data);
        if (response.pagination) {
          setTotalPages(response.pagination.totalPages);
        }
      }
    } catch (err) {
      setError('Failed to load manga');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // const fetchFeaturedManga = async () => {
  //   const response = await mangaService.getFeaturedManga();
  //   if (response.data) {
  //     setFeaturedManga(response.data);
  //   }
  // };

  return (
    <div className="min-h-screen">
      {featuredManga && <HeroSection manga={featuredManga} />}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
          Popular Manga
        </h2>

        {loading ? (
          <MangaSkeleton count={20} />
        ) : (
          <>
            <MangaGrid mangaList={mangaList} />
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </>
        )}
      </div>
    </div>
  );
}