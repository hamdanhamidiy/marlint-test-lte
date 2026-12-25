'use client';

import React, { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { Article } from '@/lib/supabase/types';
import { DEFAULT_ARTICLES } from '@/lib/articles';
import { PageHeader, EmptyState, getArticleImage } from '@/components/student';

function ArticlesContent() {
  const searchParams = useSearchParams();
  const [articles, setArticles] = useState<Article[]>(DEFAULT_ARTICLES);
  const [loading, setLoading] = useState(true);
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
        setLoading(true);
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
    { id: 'all', label: `Semua (${articles.length})` },
    { id: 'guest', label: 'Layanan tamu' },
    { id: 'vocab', label: 'Kosakata' },
    { id: 'grammar', label: 'Grammar' },
    { id: 'safety', label: 'Keselamatan' },
  ] as const;

  return (
    <div className="mx-auto min-w-0 max-w-[80rem] pb-16">
      <PageHeader
        title="Materi belajar"
        description="Frasa layanan tamu, kosakata departemen hotel, grammar laporan kerja, dan keselamatan untuk dibaca sebelum ujian."
      />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 lg:mx-0 lg:px-0" role="group" aria-label="Saring materi">
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              aria-pressed={selectedCategory === cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`h-11 shrink-0 px-4 text-sm font-semibold transition-colors ${
                selectedCategory === cat.id ? 'bg-hull text-white' : 'bg-white text-ink-2 hover:text-hull'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="relative lg:w-72">
          <label htmlFor="cari-materi" className="sr-only">
            Cari materi
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-3" />
          <input
            id="cari-materi"
            type="search"
            placeholder="Cari topik atau frasa"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-11 w-full rounded-2xl border border-line bg-white pl-10 pr-3 text-sm focus:border-signal focus:outline-none focus:ring-2 focus:ring-signal/25"
          />
        </div>
      </div>

      <div className="mt-6" aria-live="polite">
        {loading ? (
          <div className="grid gap-5 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-80 animate-pulse bg-sky-100" />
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
          <div className="grid gap-5 md:grid-cols-2">
            {filteredArticles.map((art) => {
              const img = getArticleImage(art.category, art.id);
              return (
                <article
                  key={art.id}
                  className="group relative flex flex-col rounded-2xl border border-line bg-white transition-colors hover:border-hull/40"
                >
                  <div className="aspect-[16/8] overflow-hidden bg-sky-200">
                    <img
                      src={img.src}
                      alt={img.alt}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 ease-hoist group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h2 className="semiwide text-xl font-bold leading-tight tracking-[-0.02em]">
                      <Link href={`/student/articles/${art.id}`} className="after:absolute after:inset-0 after:content-['']">
                        {art.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-2 text-sm text-ink-2">{art.summary || art.content}</p>
                    <p className="mt-auto pt-4 text-sm font-medium">{art.read_time_minutes || 5} menit baca</p>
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
        <div className="h-96 animate-pulse bg-sky-100" />
      }
    >
      <ArticlesContent />
    </Suspense>
  );
}
