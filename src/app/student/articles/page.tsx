'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { DEFAULT_ARTICLES } from '@/lib/articles';
import { PageHeader, EmptyState, articlePhoto } from '@/components/student';
import DepartmentArt from '@/components/illustrations/DepartmentArt';
import Arrow from '@/components/ui/Arrow';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Skeleton from '@/components/ui/Skeleton';

function ArticlesContent() {
  const searchParams = useSearchParams();
  const [articles, setArticles] = useState<Article[]>(DEFAULT_ARTICLES);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState(
    searchParams.get('search') || searchParams.get('q') || ''
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'all' | 'guest' | 'vocab' | 'grammar' | 'safety'
  >('all');

  useEffect(() => {
    const q = searchParams.get('search') || searchParams.get('q');
    if (q !== null && q !== undefined) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  useEffect(() => {
    async function loadArticles() {
      try {
        const { data } = await supabase
          .from('articles')
          .select('*')
          .eq('is_published', true)
          .order('created_at', { ascending: false });

        if (data && data.length > 0) {
          setArticles(data as Article[]);
        } else {
          setArticles(DEFAULT_ARTICLES);
        }
      } catch (err) {
        console.error('Error loading articles:', err);
        setArticles(DEFAULT_ARTICLES);
      } finally {
        setLoading(false);
      }
    }

    loadArticles();
  }, []);

  const filteredArticles = articles.filter((art) => {
    const matchesSearch =
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (art.summary && art.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (art.category && art.category.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (art.content && art.content.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (selectedCategory === 'guest')
      return art.category?.toLowerCase().includes('guest') || art.category?.toLowerCase().includes('communication');
    if (selectedCategory === 'vocab') return art.category?.toLowerCase().includes('vocab');
    if (selectedCategory === 'grammar')
      return (
        art.category?.toLowerCase().includes('grammar') ||
        art.category?.toLowerCase().includes('navig')
      );
    if (selectedCategory === 'safety')
      return (
        art.category?.toLowerCase().includes('safe') ||
        art.category?.toLowerCase().includes('emerg')
      );

    return true;
  });

  const categories = [
    { key: 'all', label: 'Semua' },
    { key: 'guest', label: 'Layanan tamu' },
    { key: 'vocab', label: 'Kosakata' },
    { key: 'grammar', label: 'Grammar' },
    { key: 'safety', label: 'Keselamatan' },
  ] as const;

  return (
    <div className="mx-auto min-w-0 max-w-[84rem]">
      <PageHeader
        title="Materi belajar"
        description="Frasa, kosakata, dan grammar kerja hotel kapal. Baca sebelum ujian, dengarkan pengucapannya."
        actions={
          <SearchField
            id="cari-materi"
            label="Cari materi"
            placeholder="Cari topik atau frasa"
            value={searchQuery}
            onChange={setSearchQuery}
            className="w-full sm:w-80"
          />
        }
      />

      <FilterPills label="Saring materi" items={categories} value={selectedCategory} onChange={setSelectedCategory} className="mt-7" />

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div className="grid gap-x-5 gap-y-10 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[16/11]" />
            ))}
          </div>
        ) : filteredArticles.length === 0 ? (
          <EmptyState
            title="Materi tidak ditemukan"
            description={
              searchQuery ? `Tidak ada materi yang memuat “${searchQuery}”.` : 'Belum ada materi di kelompok ini.'
            }
            actionLabel="Tampilkan semua materi"
            onAction={() => {
              setSearchQuery('');
              setSelectedCategory('all');
            }}
          />
        ) : (
          <div key={selectedCategory} className="grid gap-x-5 gap-y-11 md:grid-cols-2">
            {filteredArticles.map((art, i) => (
              <article
                key={art.id}
                className="settle-in group relative"
                style={{ '--delay': `${Math.min(i, 6) * 60}ms` } as React.CSSProperties}
              >
                <DepartmentArt
                  department={articlePhoto(art.category, art.id)}
                  morph={`materi-${art.id}`}
                  zoom
                  className="aspect-[16/10] rounded-3xl"
                  sizes="(min-width: 768px) 42vw, 100vw"
                />
                <div className="flex items-start justify-between gap-6 px-1 pt-5">
                  <div>
                    <h2 className="text-[1.4rem] font-semibold leading-tight tracking-[-0.025em] text-hull">
                      <Link href={`/student/articles/${art.id}`} className="after:absolute after:inset-0 after:rounded-3xl after:content-['']">
                        {art.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-2 text-ink-2">{art.summary || art.content}</p>
                    <p className="mt-2 text-sm text-ink-3">{art.read_time_minutes || 5} menit baca</p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-white text-hull transition-colors duration-300 group-hover:border-hull group-hover:bg-hull group-hover:text-white">
                    <Arrow to="up" />
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function StudentArticlesPage() {
  return (
    <Suspense
      fallback={
        <Skeleton className="h-96" />
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}
