'use client';

import React, { useEffect, useState } from 'react';
import { Eye, Plus, Edit2, Trash2, X, AlertTriangle, ChevronLeft, ChevronRight, Sparkles, Filter } from 'lucide-react';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import Toggle from '@/components/admin/Toggle';
import { supabase } from '@/lib/supabase/client';
import { Question, QuestionCategory, QuestionType } from '@/lib/supabase/types';
import { getCategoryInfo } from '@/lib/utils';
import MultipleChoiceQuestion from '@/components/test-engine/MultipleChoiceQuestion';
import GapFillQuestion from '@/components/test-engine/GapFillQuestion';
import SentenceReorderQuestion from '@/components/test-engine/SentenceReorderQuestion';
import DragDropLabelQuestion from '@/components/test-engine/DragDropLabelQuestion';
import ImageChoiceQuestion from '@/components/test-engine/ImageChoiceQuestion';
import ParagraphTitleMatchQuestion from '@/components/test-engine/ParagraphTitleMatchQuestion';
import AudioListeningQuestion from '@/components/test-engine/AudioListeningQuestion';
import { authHeaders } from '@/lib/supabase/client';
import type { DetailedExplanation } from '@/lib/questionExplanations';

type BankQuestion = Question & { rich_explanation?: DetailedExplanation };

/** Pembahasan dikirim server bersama soal; soal buatan admin memakai isi formulirnya. */
function getRichQuestionExplanation(q: BankQuestion): DetailedExplanation {
  if (q.rich_explanation) return q.rich_explanation;
  const data: any = q.question_data || {};
  return {
    summary: data.explanation || '',
    whyCorrect: data.why_correct || data.explanation || '',
    distractors: [],
    maritimeContext: data.maritime_context,
    ruleOrFormula: data.rule_or_formula,
  } as DetailedExplanation;
}

export default function AdminQuestionsPage() {
  const [allQuestions, setAllQuestions] = useState<BankQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedTestNum, setSelectedTestNum] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Modals
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<Partial<Question> | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form Fields
  const [formData, setFormData] = useState({
    category: 'grammar' as QuestionCategory,
    question_type: 'multiple_choice' as QuestionType,
    marlint_test_number: 1,
    question_text: '',
    optionsRaw: '',
    correct_answer: '',
    audio_url: '',
    explanation: '',
    why_correct: '',
    distractor_reasons_raw: '',
    maritime_context: '',
    rule_or_formula: '',
    points: 10,
    is_active: true,
  });

  const loadQuestions = async () => {
    try {
      setLoading(true);
      let customAdditions: Question[] = [];
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_custom_questions');
        if (stored) {
          try {
            const parsed: Question[] = JSON.parse(stored);
            // Bersihkan dan hapus semua butir soal duplikat / salinan yang tersimpan
            customAdditions = parsed.filter(
              (q) =>
                q.question_text &&
                !q.question_text.toLowerCase().includes('(salinan)') &&
                !q.question_text.toLowerCase().includes('(copy)')
            );
            if (customAdditions.length > 0) {
              localStorage.setItem('marlins_custom_questions', JSON.stringify(customAdditions));
            } else {
              localStorage.removeItem('marlins_custom_questions');
            }
          } catch (e) {
            localStorage.removeItem('marlins_custom_questions');
          }
        }
      }

      let bank: BankQuestion[] = [];
      const response = await fetch('/api/admin/questions', { headers: await authHeaders(), cache: 'no-store' });
      if (response.ok) {
        bank = (await response.json()).questions || [];
      } else {
        console.error('Gagal memuat bank soal:', response.status);
      }

      const combined = [...customAdditions, ...bank].filter(
        (q) =>
          q.question_text &&
          !q.question_text.toLowerCase().includes('(salinan)') &&
          !q.question_text.toLowerCase().includes('(copy)')
      );
      setAllQuestions(combined);
    } catch (err) {
      console.error('Gagal memuat bank soal:', err);
      setAllQuestions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  // Filter questions dynamically
  const questions = allQuestions.filter((q) => {
    if (selectedCategory !== 'all' && q.category !== selectedCategory) return false;
    if (selectedType !== 'all' && q.question_type !== selectedType) return false;
    if (selectedTestNum !== 'all' && q.marlint_test_number !== Number(selectedTestNum)) return false;
    if (search.trim() !== '') {
      const s = search.toLowerCase();
      const matchText = q.question_text?.toLowerCase().includes(s);
      const matchCat = q.category?.toLowerCase().includes(s);
      const matchAns = typeof q.correct_answer === 'string' && q.correct_answer.toLowerCase().includes(s);
      if (!matchText && !matchCat && !matchAns) return false;
    }
    return true;
  });

  const handleOpenCreate = () => {
    setFormData({
      category: 'grammar',
      question_type: 'multiple_choice',
      marlint_test_number: selectedTestNum !== 'all' ? Number(selectedTestNum) : 1,
      question_text: '',
      optionsRaw: '',
      correct_answer: '',
      audio_url: '',
      explanation: '',
      why_correct: '',
      distractor_reasons_raw: '',
      maritime_context: '',
      rule_or_formula: '',
      points: 10,
      is_active: true,
    });
    setEditingQuestion(null);
    setFormError(null);
    setModalMode('create');
  };

  const handleOpenEdit = (q: Question) => {
    setEditingQuestion(q);
    const rich = getRichQuestionExplanation(q);
    const qData = q.question_data || {};

    let distRaw = '';
    if (qData.distractor_reasons) {
      distRaw = Object.entries(qData.distractor_reasons)
        .map(([opt, reason]) => `${opt} : ${reason}`)
        .join('\n');
    } else if (rich.distractors && rich.distractors.length > 0) {
      distRaw = rich.distractors
        .map((d) => `${d.option} : ${d.reason}`)
        .join('\n');
    }

    setFormData({
      category: q.category,
      question_type: q.question_type,
      marlint_test_number: q.marlint_test_number || 1,
      question_text: q.question_text,
      optionsRaw: Array.isArray(q.options) ? q.options.join('\n') : '',
      correct_answer: typeof q.correct_answer === 'string' ? q.correct_answer : JSON.stringify(q.correct_answer),
      audio_url: q.audio_url || '',
      explanation: q.explanation || rich.summary || '',
      why_correct: qData.why_correct || rich.whyCorrect || '',
      distractor_reasons_raw: distRaw,
      maritime_context: qData.maritime_context || rich.maritimeContext || '',
      rule_or_formula: qData.rule_or_formula || rich.ruleOrFormula || '',
      points: q.points || 10,
      is_active: q.is_active !== false,
    });
    setFormError(null);
    setModalMode('edit');
  };

  const handleToggleActive = async (q: Question) => {
    const nextStatus = !q.is_active;
    setAllQuestions((prev: Question[]) =>
      prev.map((item: Question) => (item.id === q.id ? { ...item, is_active: nextStatus } : item))
    );

    try {
      await supabase
        .from('questions')
        .update({ is_active: nextStatus })
        .eq('id', q.id);
    } catch (err) {}
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setFormError(null);

      const parsedOptions = formData.optionsRaw
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);

      const distractorMap: Record<string, string> = {};
      if (formData.distractor_reasons_raw) {
        formData.distractor_reasons_raw.split('\n').forEach((line) => {
          const parts = line.split(':');
          if (parts.length >= 2) {
            const k = parts[0].trim();
            const v = parts.slice(1).join(':').trim();
            if (k && v) distractorMap[k] = v;
          }
        });
      }

      const existingData =
        modalMode === 'edit' && editingQuestion?.question_data ? editingQuestion.question_data : {};
      const updatedQuestionData = {
        ...existingData,
        why_correct: formData.why_correct.trim() || undefined,
        distractor_reasons: Object.keys(distractorMap).length > 0 ? distractorMap : undefined,
        maritime_context: formData.maritime_context.trim() || undefined,
        rule_or_formula: formData.rule_or_formula.trim() || undefined,
      };

      const payload: Question = {
        id: modalMode === 'edit' && editingQuestion?.id ? editingQuestion.id : `custom-q-${Date.now()}`,
        category: formData.category,
        question_type: formData.question_type,
        marlint_test_number: Number(formData.marlint_test_number),
        question_text: formData.question_text.trim(),
        options: parsedOptions.length > 0 ? parsedOptions : undefined,
        correct_answer: formData.correct_answer.trim(),
        audio_url: formData.audio_url.trim() || null,
        image_url: editingQuestion?.image_url || null,
        pronunciation_text: editingQuestion?.pronunciation_text || null,
        level: editingQuestion?.level || 'A2',
        question_data: updatedQuestionData,
        explanation: formData.explanation.trim() || undefined,
        points: Number(formData.points) || 10,
        is_active: formData.is_active,
        created_at: editingQuestion?.created_at || new Date().toISOString(),
      };

      if (modalMode === 'create') {
        setAllQuestions((prev) => [payload, ...prev]);
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem('marlins_custom_questions');
          const list = stored ? JSON.parse(stored) : [];
          localStorage.setItem('marlins_custom_questions', JSON.stringify([payload, ...list]));
        }
        try {
          await supabase.from('questions').insert([payload]);
        } catch (e) {}
      } else if (modalMode === 'edit' && editingQuestion?.id) {
        setAllQuestions((prev) =>
          prev.map((item) => (item.id === editingQuestion.id ? { ...item, ...payload } : item))
        );
        try {
          await supabase
            .from('questions')
            .update(payload)
            .eq('id', editingQuestion.id);
        } catch (e) {}
      }

      setModalMode(null);
    } catch (err: any) {
      console.error('Save question error:', err);
      setFormError(err.message || 'Gagal menyimpan data soal');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      setSaving(true);
      setAllQuestions((prev) => prev.filter((item) => item.id !== id));
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_custom_questions');
        if (stored) {
          const list = JSON.parse(stored).filter((item: any) => item.id !== id);
          localStorage.setItem('marlins_custom_questions', JSON.stringify(list));
        }
      }
      try {
        await supabase.from('questions').delete().eq('id', id);
      } catch (e) {}
      setDeleteConfirmId(null);
    } catch (err: any) {
      alert('Gagal menghapus soal: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const totalPages = Math.ceil(questions.length / itemsPerPage);
  const paginatedQuestions = questions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const formatQuestionTypeName = (type: string) => {
    const map: Record<string, string> = {
      multiple_choice: 'Pilihan ganda',
      gap_fill: 'Isian',
      sentence_reorder: 'Susun kalimat',
      drag_drop_label: 'Tempel label',
      image_choice: 'Pilih gambar',
      paragraph_title_match: 'Cocokkan judul',
      audio_question: 'Soal audio',
      audio_listening: 'Listening',
    };
    return map[type] || type;
  };

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Bank soal"
        description={`${allQuestions.length} soal di sepuluh paket.`}
        actions={
          <button type="button" onClick={handleOpenCreate} className="btn">
            <Plus className="h-[18px] w-[18px]" />
            Tambah soal
          </button>
        }
      />

      <div className="flex flex-col gap-3">
        <FilterPills
          label="Pilih paket"
          items={[
            { key: 'all', label: 'Semua paket' },
            ...Array.from({ length: 10 }, (_, i) => ({ key: String(i + 1), label: `Paket ${i + 1}` })),
          ]}
          value={selectedTestNum}
          onChange={(key) => {
            setSelectedTestNum(key);
            setCurrentPage(1);
          }}
        />
        <div className="flex flex-col gap-3 md:flex-row">
          <SearchField
            id="cari-bank"
            label="Cari soal"
            placeholder="Cari kata di soal atau kunci"
            value={search}
            onChange={setSearch}
            className="md:w-80"
          />
          <select
            aria-label="Bagian tes"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="field field-sm md:w-52"
          >
            <option value="all">Semua bagian</option>
            <option value="grammar">Grammar</option>
            <option value="vocabulary">Vocabulary</option>
            <option value="listening_comprehension">Listening</option>
            <option value="reading_comprehension">Reading</option>
            <option value="time_and_numbers">Time &amp; numbers</option>
            <option value="pronunciation">Pronunciation</option>
          </select>
          <select
            aria-label="Jenis soal"
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="field field-sm md:w-52"
          >
            <option value="all">Semua jenis soal</option>
            <option value="multiple_choice">Pilihan ganda</option>
            <option value="gap_fill">Isian</option>
            <option value="sentence_reorder">Susun kalimat</option>
            <option value="drag_drop_label">Tempel label</option>
            <option value="image_choice">Pilih gambar</option>
            <option value="paragraph_title_match">Cocokkan judul</option>
            <option value="audio_listening">Listening</option>
          </select>
        </div>
        <p className="text-[0.98rem] text-ink-2" aria-live="polite">
          {questions.length} soal cocok.{' '}
          {(search || selectedCategory !== 'all' || selectedType !== 'all' || selectedTestNum !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setSelectedCategory('all');
                setSelectedType('all');
                setSelectedTestNum('all');
              }}
              className="link text-hull"
            >
              Hapus saringan
            </button>
          )}
        </p>
      </div>

      {/* Questions Cards List */}
      {loading ? (
        <Skeleton className="h-96" label="Memuat soal" />
      ) : questions.length === 0 ? (
        <EmptyState title="Tidak ada soal yang cocok" description="Ubah paket, bagian, atau kata pencarian Anda." />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {paginatedQuestions.map((q, idx) => {
            const questionNumber = (currentPage - 1) * itemsPerPage + idx + 1;
            const on = q.is_active !== false;
            return (
              <li
                key={q.id}
                className="settle-in grid gap-x-6 gap-y-3 border-b border-line p-5 last:border-b-0 sm:p-6 lg:grid-cols-[3rem_1fr_auto]"
                style={{ '--delay': `${idx * 35}ms` } as React.CSSProperties}
              >
                <span className="font-data text-lg text-ink-3">{questionNumber}</span>
                <div className={`min-w-0 ${on ? '' : 'opacity-55'}`}>
                  <p className="text-sm text-ink-3">
                    {getCategoryInfo(q.category).name}, {formatQuestionTypeName(q.question_type).toLowerCase()}
                    {q.marlint_test_number ? `, paket ${q.marlint_test_number}` : ''}, level {q.level || 'A1'}
                    {q.audio_url ? ', dengan audio' : ''}
                  </p>
                  <p lang="en" className="mt-1 break-words text-lg font-medium leading-snug tracking-[-0.015em] text-hull">
                    {q.question_text}
                  </p>
                  <p className="mt-2 text-[0.95rem] text-ink-2">
                    Kunci:{' '}
                    <span lang="en" className="font-semibold text-pass">
                      {q.correct_answer || '-'}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <Toggle on={on} onChange={() => handleToggleActive(q)} label={`Status soal ${questionNumber}`} />
                  <button type="button" onClick={() => setPreviewQuestion(q)} className="icon-btn" aria-label={`Lihat soal ${questionNumber}`} title="Lihat">
                    <Eye className="h-[18px] w-[18px]" />
                  </button>
                  <button type="button" onClick={() => handleOpenEdit(q)} className="icon-btn" aria-label={`Ubah soal ${questionNumber}`} title="Ubah">
                    <Edit2 className="h-[18px] w-[18px]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmId(q.id)}
                    className="icon-btn icon-btn-danger"
                    aria-label={`Hapus soal ${questionNumber}`}
                    title="Hapus"
                  >
                    <Trash2 className="h-[18px] w-[18px]" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between gap-4 pt-2">
          <p className="text-base text-ink-2 font-medium">
            Menampilkan <strong className="text-hull font-semibold">{Math.min((currentPage - 1) * itemsPerPage + 1, questions.length)}</strong> - <strong className="text-hull font-semibold">{Math.min(currentPage * itemsPerPage, questions.length)}</strong> dari <strong className="text-hull font-semibold">{questions.length}</strong> soal
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="icon-btn"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-semibold text-hull px-2">
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              type="button"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="icon-btn"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal: Delete Confirmation */}
      {deleteConfirmId && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-sm w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-4 text-center">
            <div className="w-14 h-14 rounded-xl bg-fail-wash text-fail flex items-center justify-center mx-auto border border-transparent">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="wide text-2xl text-hull">
                Hapus Soal Ini?
              </h3>
              <p className="text-sm text-ink-2 leading-relaxed">
                Soal ini akan dihapus secara permanen dari bank soal database dan tidak dapat dipulihkan.
              </p>
            </div>
            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmId(null)}
                className="btn btn-sm btn-ghost flex-1"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => handleDeleteQuestion(deleteConfirmId)}
                className="btn btn-sm btn-danger flex-1"
              >
                {saving ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create / Edit Question */}
      {modalMode && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-2xl w-full p-6 sm:p-8 rounded-window modal-panel border border-line space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3.5 border-b border-line">
              <div>
                <span className="text-xs font-semibold text-signal block">
                  {modalMode === 'create' ? 'Modul Soal Baru' : 'Perbarui Soal'}
                </span>
                <h3 className="wide text-2xl text-hull">
                  {modalMode === 'create' ? 'Tambah Soal Baru' : 'Edit Soal'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestion} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Paket Tes:</label>
                  <select
                    value={formData.marlint_test_number}
                    onChange={(e) => setFormData({ ...formData, marlint_test_number: Number(e.target.value) })}
                    className="field field-sm"
                  >
                    <option value={1}>Marlins Test 1</option>
                    <option value={2}>Marlins Test 2</option>
                    <option value={3}>Marlins Test 3</option>
                    <option value={4}>Marlins Test 4</option>
                    <option value={5}>Marlins Test 5</option>
                    <option value={6}>Marlins Test 6</option>
                    <option value={7}>Marlins Test 7</option>
                    <option value={8}>Marlins Test 8</option>
                    <option value={9}>Marlins Test 9</option>
                    <option value={10}>Marlins Test 10</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Kategori Modul:</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as QuestionCategory })}
                    className="field field-sm"
                  >
                    <option value="grammar">Grammar</option>
                    <option value="vocabulary">Vocabulary</option>
                    <option value="listening_comprehension">Listening</option>
                    <option value="reading_comprehension">Reading</option>
                    <option value="time_and_numbers">Time & Numbers</option>
                    <option value="pronunciation">Pronunciation</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Tipe Soal:</label>
                  <select
                    value={formData.question_type}
                    onChange={(e) => setFormData({ ...formData, question_type: e.target.value as QuestionType })}
                    className="field field-sm"
                  >
                    <option value="multiple_choice">Multiple Choice</option>
                    <option value="gap_fill">Gap Fill</option>
                    <option value="sentence_reorder">Sentence Reorder</option>
                    <option value="drag_drop_label">Drag & Drop</option>
                    <option value="image_choice">Image Choice</option>
                    <option value="paragraph_title_match">Title Match</option>
                    <option value="audio_listening">Audio Listening</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-semibold text-hull">Teks Pertanyaan / Instruksi:</label>
                <textarea
                  rows={3}
                  required
                  value={formData.question_text}
                  onChange={(e) => setFormData({ ...formData, question_text: e.target.value })}
                  placeholder="Ketik teks pertanyaan atau instruksi soal..."
                  className="field field-sm"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-semibold text-hull">
                  Pilihan Opsi Jawaban (1 Baris per Opsi):
                </label>
                <textarea
                  rows={4}
                  value={formData.optionsRaw}
                  onChange={(e) => setFormData({ ...formData, optionsRaw: e.target.value })}
                  placeholder="Opsi A&#10;Opsi B&#10;Opsi C&#10;Opsi D"
                  className="field field-sm font-data"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Kunci Jawaban Benar:</label>
                  <input
                    type="text"
                    required
                    value={formData.correct_answer}
                    onChange={(e) => setFormData({ ...formData, correct_answer: e.target.value })}
                    placeholder="Contoh: Option A atau kata kunci"
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">Audio URL (Opsional):</label>
                  <input
                    type="url"
                    value={formData.audio_url}
                    onChange={(e) => setFormData({ ...formData, audio_url: e.target.value })}
                    placeholder="https://.../audio.mp3"
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-semibold text-hull">Ringkasan Pembahasan Singkat (Opsional):</label>
                <textarea
                  rows={2}
                  value={formData.explanation}
                  onChange={(e) => setFormData({ ...formData, explanation: e.target.value })}
                  placeholder="Ringkasan inti pembahasan..."
                  className="field field-sm"
                />
              </div>

              {/* Deep Explanation & Distractor Analysis Section */}
              <div className="p-4 sm:p-5 rounded-xl bg-fog border border-line space-y-3.5">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-xl bg-sky-100 text-signal flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="text-sm font-semibold text-hull">
                    Pembahasan & Analisis Kesalahan Opsi (Sistem Review Ujian)
                  </h4>
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">1. Alasan Mengapa Kunci Jawaban Benar:</label>
                  <textarea
                    rows={2}
                    value={formData.why_correct}
                    onChange={(e) => setFormData({ ...formData, why_correct: e.target.value })}
                    placeholder="Jelaskan alasan gramatikal / teknis mengapa opsi ini benar..."
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-sm font-semibold text-hull">
                    2. Analisis Kenapa Opsi Lain Salah (1 Opsi per Baris, Format: <code className="text-signal">Opsi : Alasan salah</code>):
                  </label>
                  <textarea
                    rows={3}
                    value={formData.distractor_reasons_raw}
                    onChange={(e) => setFormData({ ...formData, distractor_reasons_raw: e.target.value })}
                    placeholder="Opsi B : Salah karena bentuk past tense tidak sesuai&#10;Opsi C : Salah karena subjek tunggal..."
                    className="field field-sm font-data"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-hull">3. Kaidah / Rumus Singkat (Opsional):</label>
                    <input
                      type="text"
                      value={formData.rule_or_formula}
                      onChange={(e) => setFormData({ ...formData, rule_or_formula: e.target.value })}
                      placeholder="Contoh: Subject + Verb-1 (s/es)"
                      className="field field-sm"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-semibold text-hull">4. Dipakai saat bekerja di kapal (boleh dikosongkan):</label>
                    <input
                      type="text"
                      value={formData.maritime_context}
                      onChange={(e) => setFormData({ ...formData, maritime_context: e.target.value })}
                      placeholder="Contoh: Saat tamu meminta handuk tambahan lewat telepon"
                      className="field field-sm"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <p className="text-sm text-fail bg-fail-wash p-3 rounded-xl border border-transparent font-medium">
                  {formError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="btn btn-sm btn-ghost"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn btn-sm btn-hull"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Soal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Interactive Preview */}
      {previewQuestion && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter duration-150">
          <div className="bg-white max-w-2xl w-full p-6 sm:p-8 rounded-window modal-panel border border-line space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-line">
              <div>
                <span className="text-sm font-semibold text-signal">
                  Pratinjau: {previewQuestion.category}
                </span>
                <h3 className="wide text-2xl text-hull">
                  Tipe Soal: {formatQuestionTypeName(previewQuestion.question_type)}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQuestion(null)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Audio player if audio exists */}
            {previewQuestion.audio_url && (
              <AudioListeningQuestion audioUrl={previewQuestion.audio_url} />
            )}

            {/* Prompt */}
            <div className="space-y-2">
              <p className="text-base sm:text-lg font-semibold text-hull leading-relaxed">{previewQuestion.question_text}</p>
            </div>

            {/* Interactive Renderer Preview */}
            <div className="p-4 rounded-xl bg-fog border border-line">
              {previewQuestion.question_type === 'gap_fill' ? (
                <GapFillQuestion question={previewQuestion} onAnswer={() => {}} />
              ) : previewQuestion.question_type === 'sentence_reorder' ? (
                <SentenceReorderQuestion question={previewQuestion} onAnswer={() => {}} />
              ) : previewQuestion.question_type === 'drag_drop_label' ? (
                <DragDropLabelQuestion question={previewQuestion} onAnswer={() => {}} />
              ) : previewQuestion.question_type === 'image_choice' ? (
                <ImageChoiceQuestion question={previewQuestion} onAnswer={() => {}} />
              ) : previewQuestion.question_type === 'paragraph_title_match' ? (
                <ParagraphTitleMatchQuestion question={previewQuestion} onAnswer={() => {}} />
              ) : (
                <MultipleChoiceQuestion question={previewQuestion} onAnswer={() => {}} />
              )}
            </div>

            {/* Deep Explanation Details Preview */}
            {(() => {
              const rich = getRichQuestionExplanation(previewQuestion);
              return (
                <div className="p-5 rounded-xl bg-sky-100/75 border border-transparent text-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-pass">
                      Kunci jawaban: <strong>{previewQuestion.correct_answer}</strong>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-sky-100 text-signal-dark font-data text-xs font-semibold">
                      Pembahasan
                    </span>
                  </div>

                  <div className="space-y-1">
                    <p className="font-semibold text-hull text-xs">
                      Mengapa Kunci Jawaban Benar:
                    </p>
                    <p className="text-hull leading-relaxed font-medium bg-white/80 p-2.5 rounded-xl border border-transparent">
                      {rich.whyCorrect}
                    </p>
                  </div>

                  {rich.distractors && rich.distractors.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      <p className="font-semibold text-fail text-xs">
                        Analisis Kenapa Opsi Lain Salah:
                      </p>
                      <div className="grid grid-cols-1 gap-1.5">
                        {rich.distractors.map((d, dIdx) => (
                          <div key={dIdx} className="p-2 rounded-xl bg-fail-wash border border-transparent text-xs">
                            <span className="font-semibold text-fail">Opsi "{d.option}":</span> {d.reason}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {rich.maritimeContext && (
                    <p className="text-ink-2 text-xs italic pt-1 border-t border-sky-200/60">
                      Di kapal: {rich.maritimeContext}
                    </p>
                  )}
                </div>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
}
