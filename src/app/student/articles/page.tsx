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
    <div className="min-w-0">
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

      <FilterPills label="Saring materi" items={categories} value={selectedCategory} onChange={setSelectedCategory} className="mt-9" />

      <div className="mt-8" aria-live="polite">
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
          <div key={selectedCategory} className="grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {filteredArticles.map((art, i) => {
              // Materi teratas tampil lebar, sisanya berbaris tiga.
              const lead = i === 0 && filteredArticles.length > 1;
              return (
                <article
                  key={art.id}
                  data-cursor="Baca"
                  className={`settle-in group relative ${
                    lead ? 'overflow-hidden rounded-[clamp(1.5rem,2.6vw,2.5rem)] bg-sky-100 sm:col-span-2 sm:grid sm:grid-cols-[1.15fr_1fr] lg:col-span-3' : ''
                  }`}
                  style={{ '--delay': `${Math.min(i, 6) * 60}ms` } as React.CSSProperties}
                >
                  <DepartmentArt
                    department={articlePhoto(art.category, art.id)}
                    zoom
                    className={lead ? 'aspect-[16/10] sm:aspect-auto sm:h-full sm:min-h-[22rem] lg:min-h-[27rem]' : 'aspect-[4/3] rounded-window'}
                    sizes={lead ? '(min-width: 640px) 55vw, 100vw' : '(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 100vw'}
                  />
                  <div className={lead ? 'flex flex-col justify-center p-6 sm:p-10 lg:p-14' : 'px-1 pt-5'}>
                    <h2 className={lead ? 'wide text-title text-hull' : 'text-[1.4rem] font-semibold leading-tight tracking-[-0.025em] text-hull'}>
                      <Link href={`/student/articles/${art.id}`} className="after:absolute after:inset-0 after:rounded-window after:content-['']">
                        {art.title}
                      </Link>
                    </h2>
                    <p className={`line-clamp-3 text-ink-2 ${lead ? 'mt-4 text-lg' : 'mt-2'}`}>{art.summary || art.content}</p>
                    <p className={`flex items-center gap-3 text-sm text-ink-2 ${lead ? 'mt-7' : 'mt-3'}`}>
                      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full ${lead ? 'bg-white' : 'bg-sky-100'} text-signal transition-colors duration-300 group-hover:bg-signal group-hover:text-white`}>
                        <Arrow to="up" />
                      </span>
                      {art.read_time_minutes || 5} menit baca
                    </p>
                  </div>
                </article>
              );
            })}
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
