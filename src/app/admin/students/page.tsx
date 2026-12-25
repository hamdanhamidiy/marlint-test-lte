'use client';

import React, { useEffect, useState } from 'react';
import { Plus, KeyRound, FileCheck2, X, Unlock, Lock, Edit2, Trash2, Save, Check, BookOpen, BarChart3 } from 'lucide-react';
import Link from 'next/link';
import { EmptyState, PageHeader } from '@/components/student';
import Skeleton from '@/components/ui/Skeleton';
import FilterPills from '@/components/ui/FilterPills';
import SearchField from '@/components/ui/SearchField';
import { supabase } from '@/lib/supabase/client';
import { UserProfile, UserRole, StudentResult } from '@/lib/supabase/types';
import { getLevelBadge, formatDateIndo, formatDuration } from '@/lib/utils';
import { useAuth } from '@/lib/context/AuthContext';
import { PACKAGES } from '@/lib/packages';

const MARLINS_10_TESTS = PACKAGES.map((pkg) => ({
  number: pkg.number,
  name: `Marlins Test #${pkg.number}`,
  subtitle: pkg.exam,
  isFree: pkg.number === 1,
}));

const MARLINT_TEST_UUIDS: Record<number, string> = {
  1: 'c943bc21-c159-4c8f-9af0-2f8be1582b0f',
  2: '77e831cf-a3d0-4306-bb32-49dddf130248',
  3: 'b25d1278-a95a-4719-afa1-831d06a7eb3e',
  4: 'c1991eb1-d47a-4be1-aeb3-b71e2b9d068a',
  5: '1edeb04e-3d22-4194-b517-336b9ee75158',
  6: '7e7d4ff8-c051-4bed-9662-8ea02c2c37a3',
  7: '518759f3-3a81-47bd-afaf-168a2c3aab90',
  8: 'c09f9dbb-df21-4e1d-af01-d806c25e0521',
  9: '62854365-907b-43ad-a3dc-6c19debc0cf6',
  10: '9e18e110-47bc-4a47-aab3-1eb52a8b635d',
};

const DEFAULT_STUDENTS: UserProfile[] = [];

export default function AdminStudentsPage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState<'all' | 'fb' | 'housekeeping' | 'culinary' | 'frontoffice'>('all');

  // Add Student Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStudentForm, setNewStudentForm] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    job_title: 'F&B Service / Waiter',
    level_code: 'A2',
    nationality: 'Indonesia',
    about: '',
  });
  const [addingStudent, setAddingStudent] = useState(false);

  // Edit Student Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<UserProfile | null>(null);
  const [editForm, setEditForm] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    job_title: '',
    level_code: 'A1',
    total_points: 0,
    nationality: 'Indonesia',
    about: '',
  });
  const [savingEdit, setSavingEdit] = useState(false);

  // Student Detail / Access / Scores Modal
  const [selectedStudent, setSelectedStudent] = useState<UserProfile | null>(null);
  const [modalTab, setModalTab] = useState<'access' | 'scores'>('access');
  const [studentResults, setStudentResults] = useState<StudentResult[]>([]);
  const [studentEntitlements, setStudentEntitlements] = useState<number[]>([1]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [updatingAccess, setUpdatingAccess] = useState(false);

  const loadStudents = async () => {
    try {
      setLoading(true);

      // 1. Fetch live student records directly from Supabase
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .neq('role', 'instructor')
        .neq('role', 'super_admin')
        .neq('role', 'admin')
        .order('created_at', { ascending: false });

      // 2. Get locally created students
      let localCustom: UserProfile[] = [];
      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_students_list');
        if (stored) {
          try {
            localCustom = JSON.parse(stored);
          } catch (e) {}
        }
      }

      // 3. Deduplicate strictly by email so each student appears ONLY ONCE
      const map = new Map<string, UserProfile>();

      if (data && data.length > 0) {
        data.forEach((s: any) => {
          if (s.email && s.role !== 'instructor' && s.role !== 'super_admin' && s.role !== 'admin') {
            map.set(s.email.toLowerCase(), s as UserProfile);
          }
        });
      } else {
        DEFAULT_STUDENTS.forEach((s) => {
          if (s.email) map.set(s.email.toLowerCase(), s);
        });
      }

      localCustom.forEach((s) => {
        if (s.email && !map.has(s.email.toLowerCase()) && s.role !== 'instructor' && s.role !== 'super_admin' && s.role !== 'admin') {
          map.set(s.email.toLowerCase(), s);
        }
      });

      setStudents(Array.from(map.values()));
    } catch (err) {
      console.error('Error loading students:', err);
      setStudents(DEFAULT_STUDENTS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();

    const channel = supabase
      .channel('admin_students_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'users' },
        () => {
          loadStudents();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const handleCreateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentForm.full_name.trim() || !newStudentForm.email.trim()) {
      alert('Nama lengkap dan email wajib diisi.');
      return;
    }

    try {
      setAddingStudent(true);
      const newId = `user-${Date.now()}`;
      const newStudent: UserProfile = {
        id: newId,
        email: newStudentForm.email.trim().toLowerCase(),
        full_name: newStudentForm.full_name.trim(),
        role: 'student',
        status: 'active',
        level: newStudentForm.level_code,
        level_code: newStudentForm.level_code,
        total_points: 100,
        phone_number: newStudentForm.phone_number.trim() || null,
        photo_url: null,
        job_title: newStudentForm.job_title.trim() || 'F&B Service / Waiter',
        date_of_birth: null,
        nationality: newStudentForm.nationality.trim() || 'Indonesia',
        about: newStudentForm.about.trim() || null,
        placement_test_taken: true,
        placement_test_date: new Date().toISOString(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_students_list');
        const list: UserProfile[] = stored ? JSON.parse(stored) : [];
        localStorage.setItem('marlins_students_list', JSON.stringify([newStudent, ...list]));
      }

      const newEmail = (newStudent.email || '').toLowerCase();
      setStudents((prev) => [
        newStudent,
        ...prev.filter((s) => (s.email?.toLowerCase() || '') !== newEmail),
      ]);

      try {
        await supabase.from('users').insert([newStudent]);
      } catch (dbErr) {
        console.warn('Supabase insert student note:', dbErr);
      }

      setIsAddModalOpen(false);
      setNewStudentForm({
        full_name: '',
        email: '',
        phone_number: '',
        job_title: 'F&B Service / Waiter',
        level_code: 'A2',
        nationality: 'Indonesia',
        about: '',
      });
      alert(`Siswa ${newStudent.full_name} berhasil didaftarkan ke direktori!`);
    } catch (err: any) {
      alert('Gagal menambah siswa: ' + err.message);
    } finally {
      setAddingStudent(false);
    }
  };

  const handleOpenEditModal = (st: UserProfile) => {
    setEditingStudent(st);
    setEditForm({
      full_name: st.full_name || '',
      email: st.email || '',
      phone_number: st.phone_number || '',
      job_title: st.job_title || 'F&B Service / Waiter',
      level_code: st.level_code || 'A1',
      total_points: st.total_points || 0,
      nationality: st.nationality || 'Indonesia',
      about: st.about || '',
    });
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;

    try {
      setSavingEdit(true);
      const studentEmail = (editingStudent.email || '').toLowerCase();

      const updatedStudent: UserProfile = {
        ...editingStudent,
        full_name: editForm.full_name.trim(),
        phone_number: editForm.phone_number.trim() || null,
        job_title: editForm.job_title.trim() || 'F&B Service / Waiter',
        level: editForm.level_code,
        level_code: editForm.level_code,
        total_points: Number(editForm.total_points) || 0,
        nationality: editForm.nationality.trim() || 'Indonesia',
        about: editForm.about.trim() || null,
        updated_at: new Date().toISOString(),
      };

      setStudents((prev) =>
        prev.map((s) => ((s.email?.toLowerCase() || '') === studentEmail ? updatedStudent : s))
      );

      if (selectedStudent && (selectedStudent.email?.toLowerCase() || '') === studentEmail) {
        setSelectedStudent(updatedStudent);
      }

      try {
        await supabase
          .from('users')
          .update({
            full_name: updatedStudent.full_name,
            phone_number: updatedStudent.phone_number,
            job_title: updatedStudent.job_title,
            level: updatedStudent.level_code,
            level_code: updatedStudent.level_code,
            total_points: updatedStudent.total_points,
            nationality: updatedStudent.nationality,
            about: updatedStudent.about,
            updated_at: updatedStudent.updated_at,
          })
          .or(`id.eq.${editingStudent.id},email.eq.${editingStudent.email}`);
      } catch (dbErr) {
        console.warn('Supabase update student note:', dbErr);
      }

      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_students_list');
        if (stored) {
          try {
            const list: UserProfile[] = JSON.parse(stored);
            const updatedList = list.map((s) => ((s.email?.toLowerCase() || '') === studentEmail ? updatedStudent : s));
            localStorage.setItem('marlins_students_list', JSON.stringify(updatedList));
          } catch (e) {}
        }
      }

      setIsEditModalOpen(false);
      setEditingStudent(null);
      alert(`Data siswa ${updatedStudent.full_name} berhasil diperbarui!`);
    } catch (err: any) {
      alert('Gagal menyimpan perubahan: ' + err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteStudent = async (st: UserProfile) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus data siswa "${st.full_name}" (${st.email || '-'})?\nSeluruh data dan riwayat nilai siswa ini akan dihapus.`)) {
      return;
    }

    try {
      const targetEmail = (st.email || '').toLowerCase();

      setStudents((prev) => prev.filter((s) => (s.email?.toLowerCase() || '') !== targetEmail));

      if (selectedStudent && (selectedStudent.email?.toLowerCase() || '') === targetEmail) {
        setSelectedStudent(null);
      }

      try {
        const isValidUuid = (str?: string | null): boolean =>
          !!str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

        if (st.id && isValidUuid(st.id)) {
          await supabase.from('test_entitlements').delete().eq('user_id', st.id);
          await supabase.from('student_results').delete().eq('student_id', st.id);
          await supabase.from('users').delete().eq('id', st.id);
        } else if (st.email) {
          await supabase.from('users').delete().eq('email', st.email);
        }
      } catch (dbErr) {
        console.warn('Supabase delete student note:', dbErr);
      }

      if (typeof window !== 'undefined') {
        const stored = localStorage.getItem('marlins_students_list');
        if (stored) {
          try {
            const list: UserProfile[] = JSON.parse(stored);
            const filtered = list.filter((s) => (s.email?.toLowerCase() || '') !== targetEmail);
            localStorage.setItem('marlins_students_list', JSON.stringify(filtered));
          } catch (e) {}
        }
      }

      alert(`Siswa ${st.full_name} berhasil dihapus.`);
    } catch (err: any) {
      alert('Gagal menghapus siswa: ' + err.message);
    }
  };

  const handleOpenStudentDetail = async (st: UserProfile, defaultTab: 'access' | 'scores' = 'access') => {
    setSelectedStudent(st);
    setModalTab(defaultTab);
    try {
      setLoadingDetails(true);

      const isValidUuid = (str?: string | null): boolean =>
        !!str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

      let studentRecord = st;
      let targetUuid: string | null = isValidUuid(st.id) ? st.id : null;

      try {
        let uQuery = supabase.from('users').select('*');
        if (isValidUuid(st.id) && st.email) {
          uQuery = uQuery.or(`id.eq.${st.id},email.eq.${st.email}`);
        } else if (st.email) {
          uQuery = uQuery.eq('email', st.email);
        } else if (isValidUuid(st.id)) {
          uQuery = uQuery.eq('id', st.id);
        }

        const { data: freshUser } = await uQuery.maybeSingle();
        if (freshUser) {
          studentRecord = { ...st, ...freshUser };
          if (isValidUuid(freshUser.id)) targetUuid = freshUser.id;
          setSelectedStudent(studentRecord);
        }
      } catch (e) {}

      // 1. Load results from Supabase student_results using valid UUID ONLY
      let resultsList: StudentResult[] = [];
      if (targetUuid) {
        try {
          const { data: resultsData } = await supabase
            .from('student_results')
            .select('*')
            .eq('student_id', targetUuid)
            .order('created_at', { ascending: false });

          if (resultsData && resultsData.length > 0) {
            resultsList = resultsData as StudentResult[];
          }
        } catch (err) {
          console.warn('Load student results error:', err);
        }
      }

      // Results strictly from Supabase
      resultsList.sort((a, b) => new Date(b.created_at || '').getTime() - new Date(a.created_at || '').getTime());
      setStudentResults(resultsList);

      // 2. Load entitlements from Supabase
      const entSet = new Set<number>([1]); // Test 1 free by default

      // A. Check database department_track JSON
      if (studentRecord.department_track && studentRecord.department_track.startsWith('[')) {
        try {
          const parsed = JSON.parse(studentRecord.department_track);
          if (Array.isArray(parsed)) parsed.forEach((num) => entSet.add(Number(num)));
        } catch (e) {}
      }

      // B. Check test_entitlements table
      if (targetUuid) {
        try {
          const { data: ents } = await supabase
            .from('test_entitlements')
            .select('test_number, is_active')
            .eq('user_id', targetUuid)
            .eq('is_active', true);

          if (ents && ents.length > 0) {
            ents.forEach((e) => entSet.add(e.test_number));
          }
        } catch (e) {}
      }

      // C. Check localStorage entitlements
      if (typeof window !== 'undefined') {
        const keys = [`marlins_entitlements_${studentRecord.id}`, `marlins_entitlements_${studentRecord.email?.toLowerCase()}`];
        keys.forEach((k) => {
          const val = localStorage.getItem(k);
          if (val) {
            try {
              const arr = JSON.parse(val);
              if (Array.isArray(arr)) arr.forEach((num) => entSet.add(Number(num)));
            } catch (e) {}
          }
        });
      }

      setStudentEntitlements(Array.from(entSet));
    } catch (err) {
      console.error('Error loading student details:', err);
      setStudentEntitlements([1]);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleToggleTestAccess = async (testNumber: number) => {
    if (!selectedStudent) return;

    try {
      setUpdatingAccess(true);
      const hasAccess = studentEntitlements.includes(testNumber);
      const marlintTestId = MARLINT_TEST_UUIDS[testNumber] || 'c943bc21-c159-4c8f-9af0-2f8be1582b0f';
      const isValidUuid = (str?: string | null): boolean =>
        !!str && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);
      const validStudentId = isValidUuid(selectedStudent.id) ? selectedStudent.id : null;

      let nextEnts: number[] = [];
      if (hasAccess) {
        // Revoke access
        nextEnts = studentEntitlements.filter((t) => t !== testNumber);
        if (validStudentId) {
          try {
            await supabase
              .from('test_entitlements')
              .delete()
              .eq('user_id', validStudentId)
              .eq('test_number', testNumber);
          } catch (e) {}
        }
      } else {
        // Grant access
        nextEnts = Array.from(new Set([...studentEntitlements, testNumber]));
        if (validStudentId) {
          try {
            await supabase.from('test_entitlements').insert([
              {
                user_id: validStudentId,
                marlint_test_id: marlintTestId,
                test_number: testNumber,
                source: 'super_admin_grant',
                is_active: true,
                granted_at: new Date().toISOString(),
              },
            ]);
          } catch (e) {}
        }
      }

      // Synchronize directly to users.department_track in Supabase
      try {
        await supabase
          .from('users')
          .update({ department_track: JSON.stringify(nextEnts) })
          .or(`id.eq.${selectedStudent.id},email.eq.${selectedStudent.email}`);
      } catch (e) {}

      setStudentEntitlements(nextEnts);

      // Update state in memory
      const updatedStudent = {
        ...selectedStudent,
        department_track: JSON.stringify(nextEnts),
      };
      setSelectedStudent(updatedStudent);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === selectedStudent.id || s.email?.toLowerCase() === selectedStudent.email?.toLowerCase()
            ? { ...s, department_track: JSON.stringify(nextEnts) }
            : s
        )
      );

      // Save to local storage for cross-session fallback
      if (typeof window !== 'undefined') {
        localStorage.setItem(`marlins_entitlements_${selectedStudent.id}`, JSON.stringify(nextEnts));
        if (selectedStudent.email) {
          localStorage.setItem(`marlins_entitlements_${selectedStudent.email.toLowerCase()}`, JSON.stringify(nextEnts));
        }
      }
    } catch (err: any) {
      alert('Gagal memperbarui akses: ' + err.message);
    } finally {
      setUpdatingAccess(false);
    }
  };

  const handleGrantAllAccess = async () => {
    if (!selectedStudent) return;
    try {
      setUpdatingAccess(true);
      const allNums = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
      setStudentEntitlements(allNums);

      // 1. Update Supabase users table
      try {
        await supabase
          .from('users')
          .update({ department_track: JSON.stringify(allNums) })
          .or(`id.eq.${selectedStudent.id},email.eq.${selectedStudent.email}`);
      } catch (e) {}

      // 2. Insert into test_entitlements
      try {
        const records = allNums.map((num) => ({
          user_id: selectedStudent.id,
          marlint_test_id: MARLINT_TEST_UUIDS[num],
          test_number: num,
          source: 'super_admin_grant_all',
          is_active: true,
          granted_at: new Date().toISOString(),
        }));
        await supabase.from('test_entitlements').insert(records);
      } catch (e) {}

      const updatedStudent = {
        ...selectedStudent,
        department_track: JSON.stringify(allNums),
      };
      setSelectedStudent(updatedStudent);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === selectedStudent.id || s.email?.toLowerCase() === selectedStudent.email?.toLowerCase()
            ? { ...s, department_track: JSON.stringify(allNums) }
            : s
        )
      );

      if (typeof window !== 'undefined') {
        localStorage.setItem(`marlins_entitlements_${selectedStudent.id}`, JSON.stringify(allNums));
        if (selectedStudent.email) {
          localStorage.setItem(`marlins_entitlements_${selectedStudent.email.toLowerCase()}`, JSON.stringify(allNums));
        }
      }
    } catch (err: any) {
      setStudentEntitlements([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    } finally {
      setUpdatingAccess(false);
    }
  };

  const handleRevokeAllAccess = async () => {
    if (!selectedStudent) return;
    try {
      setUpdatingAccess(true);
      setStudentEntitlements([1]);

      // 1. Update Supabase users table
      try {
        await supabase
          .from('users')
          .update({ department_track: JSON.stringify([1]) })
          .or(`id.eq.${selectedStudent.id},email.eq.${selectedStudent.email}`);
      } catch (e) {}

      // 2. Delete from test_entitlements
      try {
        await supabase
          .from('test_entitlements')
          .delete()
          .or(`user_id.eq.${selectedStudent.id},user_id.eq.${selectedStudent.email}`)
          .neq('test_number', 1);
      } catch (e) {}

      const updatedStudent = {
        ...selectedStudent,
        department_track: JSON.stringify([1]),
      };
      setSelectedStudent(updatedStudent);

      setStudents((prev) =>
        prev.map((s) =>
          s.id === selectedStudent.id || s.email?.toLowerCase() === selectedStudent.email?.toLowerCase()
            ? { ...s, department_track: JSON.stringify([1]) }
            : s
        )
      );

      if (typeof window !== 'undefined') {
        localStorage.setItem(`marlins_entitlements_${selectedStudent.id}`, JSON.stringify([1]));
        if (selectedStudent.email) {
          localStorage.setItem(`marlins_entitlements_${selectedStudent.email.toLowerCase()}`, JSON.stringify([1]));
        }
      }
    } catch (err: any) {
      setStudentEntitlements([1]);
    } finally {
      setUpdatingAccess(false);
    }
  };

  const handleDeleteStudentResult = async (resultId: string) => {
    if (!confirm('Hapus rekaman sesi ujian ini? Sesi yang dihapus tidak dapat dipulihkan.')) return;
    try {
      setUpdatingAccess(true);

      // Find the result being deleted to get attempt_id for cache cleanup
      const deletedResult = studentResults.find((r) => r.id === resultId);
      const attemptId = deletedResult?.attempt_id || resultId;

      let deleteSuccess = false;

      // 1. Try elevated RPC function first (SECURITY DEFINER bypasses RLS/table restrictions)
      try {
        const { data: rpcRes, error: rpcErr } = await supabase.rpc('delete_student_result', {
          p_result_id: resultId,
        });
        if (!rpcErr && rpcRes) {
          deleteSuccess = true;
        }
      } catch (e) {}

      // 2. Fallback to direct DELETE operations if RPC is not installed
      if (!deleteSuccess) {
        // Delete related certificates first
        try {
          await supabase.from('certificates').delete().eq('result_id', resultId);
        } catch (certErr) {
          console.warn('Certificate cleanup note:', certErr);
        }

        // Delete from student_results
        const { error } = await supabase.from('student_results').delete().eq('id', resultId);
        if (error) {
          // Try deleting by attempt_id
          const { error: error2 } = await supabase.from('student_results').delete().eq('attempt_id', attemptId);
          if (error2) {
            throw new Error(error.message || error2.message);
          }
        }
      }

      // 3. Update local UI state
      setStudentResults((prev) => prev.filter((r) => r.id !== resultId && r.attempt_id !== resultId && r.attempt_id !== attemptId));

      // 4. Clean ALL localStorage caches that might contain this result
      if (typeof window !== 'undefined') {
        // Remove individual result keys
        const keysToRemove: string[] = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (!key) continue;
          if (
            key === `marlins_result_${attemptId}` ||
            key === `test_result_${attemptId}` ||
            key === `marlins_result_${resultId}` ||
            key === `test_result_${resultId}`
          ) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach((k) => localStorage.removeItem(k));

        // Clean history array caches for this student
        const studentId = deletedResult?.student_id || selectedStudent?.id;
        const studentEmail = selectedStudent?.email;
        const historyKeys = [
          `marlins_history_results_${studentId}`,
          `marlins_history_results_${studentEmail}`,
        ];
        historyKeys.forEach((hk) => {
          const str = localStorage.getItem(hk);
          if (str) {
            try {
              const arr = JSON.parse(str);
              if (Array.isArray(arr)) {
                const filtered = arr.filter(
                  (item: any) =>
                    item.id !== resultId &&
                    item.attempt_id !== resultId &&
                    item.id !== attemptId &&
                    item.attempt_id !== attemptId
                );
                localStorage.setItem(hk, JSON.stringify(filtered));
              }
            } catch (e) {}
          }
        });

        // Track deleted IDs so student-side never re-syncs them
        try {
          const deletedIdsKey = 'marlins_deleted_result_ids';
          const existing = JSON.parse(localStorage.getItem(deletedIdsKey) || '[]');
          const updated = Array.from(new Set([...existing, resultId, attemptId]));
          localStorage.setItem(deletedIdsKey, JSON.stringify(updated));
        } catch (e) {}
      }

      alert('Rekaman sesi ujian berhasil dihapus.');
    } catch (err: any) {
      alert('Gagal menghapus hasil ujian: ' + (err?.message || err));
    } finally {
      setUpdatingAccess(false);
    }
  };

  const filteredStudents = students.filter((s) => {
    if (s.role === 'instructor' || s.role === 'super_admin' || s.role === 'admin') return false;

    if (deptFilter === 'fb') {
      const match = (s.job_title + ' ' + (s.about || '')).toLowerCase();
      if (!match.includes('f&b') && !match.includes('waiter') && !match.includes('bar') && !match.includes('beverage') && !match.includes('restaurant') && !match.includes('sommelier') && !match.includes('dining')) {
        return false;
      }
    } else if (deptFilter === 'housekeeping') {
      const match = (s.job_title + ' ' + (s.about || '')).toLowerCase();
      if (!match.includes('housekeeping') && !match.includes('cabin') && !match.includes('steward') && !match.includes('cleaner') && !match.includes('laundry')) {
        return false;
      }
    } else if (deptFilter === 'culinary') {
      const match = (s.job_title + ' ' + (s.about || '')).toLowerCase();
      if (!match.includes('culinary') && !match.includes('cook') && !match.includes('chef') && !match.includes('kitchen') && !match.includes('galley') && !match.includes('baker') && !match.includes('pastry')) {
        return false;
      }
    } else if (deptFilter === 'frontoffice') {
      const match = (s.job_title + ' ' + (s.about || '')).toLowerCase();
      if (!match.includes('front') && !match.includes('office') && !match.includes('guest') && !match.includes('reception') && !match.includes('concierge')) {
        return false;
      }
    }

    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.full_name?.toLowerCase().includes(q) ||
      (s.email && s.email.toLowerCase().includes(q)) ||
      (s.job_title && s.job_title.toLowerCase().includes(q)) ||
      (s.nationality && s.nationality.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title="Siswa dan nilai"
        description={`${filteredStudents.length} siswa. Buka paket, lihat nilai, atau ubah data mereka.`}
        actions={
          <button type="button" onClick={() => setIsAddModalOpen(true)} className="btn">
            <Plus className="h-[18px] w-[18px]" />
            Tambah siswa
          </button>
        }
      />

      <div className="flex flex-col gap-3">
        <FilterPills
          label="Saring departemen"
          items={[
            { key: 'all', label: `Semua (${students.length})` },
            { key: 'fb', label: 'Restoran & bar' },
            { key: 'housekeeping', label: 'Housekeeping' },
            { key: 'culinary', label: 'Galley' },
            { key: 'frontoffice', label: 'Front office' },
          ]}
          value={deptFilter}
          onChange={setDeptFilter}
        />
        <SearchField
          id="cari-siswa"
          label="Cari siswa"
          placeholder="Cari nama, email, atau posisi"
          value={search}
          onChange={setSearch}
          className="sm:w-96"
        />
      </div>

      {/* Student List */}
      {loading ? (
        <Skeleton className="h-96" label="Memuat siswa" />
      ) : filteredStudents.length === 0 ? (
        <EmptyState title="Tidak ada siswa yang cocok" description="Ubah departemen atau kata pencarian Anda." />
      ) : (
        <ul className="overflow-hidden rounded-3xl border border-line bg-white">
          {filteredStudents.map((st, i) => (
            <li
              key={st.id || st.email}
              className="settle-in grid grid-cols-[3.25rem_1fr] items-center gap-x-4 gap-y-4 border-b border-line p-4 last:border-b-0 sm:px-6 xl:grid-cols-[3.25rem_1fr_6rem_auto]"
              style={{ '--delay': `${Math.min(i, 8) * 40}ms` } as React.CSSProperties}
            >
              {st.photo_url ? (
                <img src={st.photo_url} alt="" className="h-[3.25rem] w-[3.25rem] rounded-full object-cover" />
              ) : (
                <span aria-hidden="true" className="grid h-[3.25rem] w-[3.25rem] place-items-center rounded-full bg-hull text-lg font-semibold text-white">
                  {(st.full_name || 'S').charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold leading-snug tracking-[-0.018em] text-hull">{st.full_name}</h3>
                <p className="truncate text-[0.95rem] text-ink-2">
                  {[st.job_title, st.email, st.phone_number].filter(Boolean).join(', ')}
                </p>
              </div>
              <p className="hidden xl:block">
                <span className="wide block text-xl leading-none text-hull">{st.level_code || 'A1'}</span>
                <span className="font-data mt-1 block text-sm text-ink-3">{st.total_points || 0} poin</span>
              </p>
              <div className="col-span-2 flex flex-wrap items-center gap-2 xl:col-span-1">
                <button type="button" onClick={() => handleOpenStudentDetail(st, 'access')} className="btn btn-sm btn-hull">
                  Buka paket
                </button>
                <button type="button" onClick={() => handleOpenStudentDetail(st, 'scores')} className="btn btn-sm btn-ghost">
                  Nilai
                </button>
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(st)}
                  className="icon-btn"
                  aria-label={`Ubah data ${st.full_name}`}
                  title="Ubah data"
                >
                  <Edit2 className="h-[18px] w-[18px]" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteStudent(st)}
                  className="icon-btn icon-btn-danger"
                  aria-label={`Keluarkan ${st.full_name}`}
                  title="Hapus siswa"
                >
                  <Trash2 className="h-[18px] w-[18px]" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* Student Detail Modal: Access & Score Management */}
      {selectedStudent && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-2xl w-full p-5 sm:p-7 rounded-window modal-panel border border-line space-y-5 max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-3.5 min-w-0">
                {selectedStudent.photo_url ? (
                  <img
                    src={selectedStudent.photo_url}
                    alt={selectedStudent.full_name}
                    className="w-12 h-12 rounded-xl object-cover border border-line shrink-0"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-hull text-white flex items-center justify-center font-semibold text-base shrink-0">
                    {(selectedStudent.full_name || 'S').charAt(0)}
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-semibold text-base sm:text-lg text-hull truncate">
                    {selectedStudent.full_name}
                  </h3>
                  <p className="text-sm text-ink-2 font-medium truncate">
                    {selectedStudent.email} • {selectedStudent.job_title}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleOpenEditModal(selectedStudent);
                  }}
                  className="btn btn-sm btn-ghost"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit Biodata</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedStudent(null)}
                  className="icon-btn"
                aria-label="Tutup"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Modal Tab Switcher */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl text-sm font-semibold text-ink-2">
              <button
                type="button"
                onClick={() => setModalTab('access')}
                className={`flex-1 py-2 rounded-full transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalTab === 'access'
                    ? 'bg-hull text-white'
                    : 'hover:text-signal'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>Hak Akses Ujian (1–10)</span>
              </button>
              <button
                type="button"
                onClick={() => setModalTab('scores')}
                className={`flex-1 py-2 rounded-full transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                  modalTab === 'scores'
                    ? 'bg-hull text-white'
                    : 'hover:text-signal'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                <span>Riwayat Nilai ({studentResults.length})</span>
              </button>
            </div>

            {/* Tab 1: Access Control */}
            {modalTab === 'access' && (
              <div className="space-y-4">
                {/* Action Bar */}
                <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                  <div>
                    <h4 className="font-semibold text-hull text-sm">
                      Hak Akses Paket Ujian Marlins (1–10)
                    </h4>
                    <p className="text-sm text-ink-2 font-medium">
                      Buka atau kunci hak akses simulasi ujian perhotelan kapal pesiar untuk siswa ini.
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleGrantAllAccess}
                      disabled={updatingAccess}
                      className="px-3.5 py-1.5 rounded-full bg-pass-wash hover:bg-pass-wash text-pass text-sm font-semibold border border-transparent transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Buka Semua (1–10)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleRevokeAllAccess}
                      disabled={updatingAccess}
                      className="btn btn-sm btn-ghost"
                    >
                      <Lock className="w-3.5 h-3.5" />
                      <span>Kunci Berbayar</span>
                    </button>
                  </div>
                </div>

                {/* 10 Test Packages Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {MARLINS_10_TESTS.map((t) => {
                    const isUnlocked = studentEntitlements.includes(t.number) || t.isFree;

                    return (
                      <div
                        key={t.number}
                        className={`p-3.5 rounded-[22px] border transition-all flex items-center justify-between gap-3 ${
                          isUnlocked
                            ? 'bg-pass-wash border-transparent'
                            : 'bg-slate-50/70 border-line'
                        }`}
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-sm text-hull">
                              {t.name}
                            </span>
                            {t.isFree ? (
                              <span className="px-1.5 py-0.5 rounded-full bg-pass-wash text-pass text-xs font-semibold">
                                Gratis
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-ink-2 font-medium truncate">{t.subtitle}</p>
                        </div>

                        {t.isFree ? (
                          <span className="px-3 py-1 rounded-full bg-pass-wash text-pass font-semibold text-xs shrink-0">
                            Terbuka
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleToggleTestAccess(t.number)}
                            disabled={updatingAccess}
                            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all shrink-0 cursor-pointer flex items-center gap-1 ${
                              isUnlocked
                                ? 'bg-pass text-white hover:bg-pass'
                                : 'bg-hull text-white hover:bg-signal-dark'
                            }`}
                          >
                            {isUnlocked ? (
                              <>
                                <Unlock className="w-3 h-3" />
                                <span>Terbuka</span>
                              </>
                            ) : (
                              <>
                                <Lock className="w-3 h-3 text-blue-200" />
                                <span>Buka Akses</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 2: Scores & Results History */}
            {modalTab === 'scores' && (
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-hull text-sm">
                    Rekapitulasi Nilai & Sesi Ujian Siswa
                  </h4>
                  <p className="text-sm text-ink-2 font-medium">
                    Daftar seluruh simulasi ujian yang telah diselesaikan oleh {selectedStudent.full_name}.
                  </p>
                </div>

                {loadingDetails ? (
                  <div className="p-8 text-center bg-fog rounded-xl text-ink-2 text-sm">
                    Memuat riwayat nilai...
                  </div>
                ) : studentResults.length === 0 ? (
                  <div className="p-8 text-center bg-fog rounded-xl border border-line space-y-2">
                    <FileCheck2 className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="font-semibold text-hull text-sm">Belum ada riwayat ujian tercatat.</p>
                    <p className="text-sm text-ink-2">
                      Siswa ini belum menyelesaikan simulasi ujian Marlins.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {studentResults.map((res) => (
                      <div
                        key={res.id || res.attempt_id}
                        className="p-3.5 sm:p-4 rounded-xl border border-line bg-white hover:border-signal/50 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <p className="font-data wide w-12 shrink-0 text-[1.9rem] leading-none text-hull">{res.score}</p>

                          <div className="space-y-0.5 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-sm text-hull truncate">
                                {res.test_name || `Marlins Test #${res.marlint_test_number || 1}`}
                              </span>
                              <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                                res.is_passed ? 'bg-pass-wash text-pass' : 'bg-fail-wash text-fail'
                              }`}>
                                {res.is_passed ? 'Lulus' : 'Belum lulus'}
                              </span>
                              <span className="px-2 py-0.5 rounded-full bg-sky-100 text-signal text-xs font-semibold border border-transparent">
                                Level {res.level || 'A1'}
                              </span>
                            </div>

                            <div className="flex items-center gap-2 text-sm text-ink-2 font-medium">
                              <span>{formatDateIndo(res.created_at)}</span>
                              <span>•</span>
                              <span>Benar: <strong className="text-hull">{res.correct_answers}/{res.total_questions}</strong></span>
                              <span>•</span>
                              <span>{formatDuration(res.time_spent_seconds || 1800)}</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                          <Link
                            href={`/student/test/review/${res.attempt_id || res.id}`}
                            target="_blank"
                            className="btn btn-sm btn-ghost"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-signal" />
                            <span>Review</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleDeleteStudentResult(res.id)}
                            className="icon-btn icon-btn-danger"
                            title="Reset / Hapus Sesi Ujian"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {isEditModalOpen && editingStudent && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-lg w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <span className="text-xs font-semibold text-signal block">
                  Perbarui Informasi Siswa
                </span>
                <h3 className="wide text-2xl text-hull">Edit Biodata Siswa</h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingStudent(null);
                }}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-hull">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={editForm.full_name}
                  onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                  className="field field-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Email Akun</label>
                  <input
                    type="email"
                    disabled
                    value={editForm.email}
                    className="w-full px-3.5 py-2.5 rounded-full bg-sky-100 border border-line text-ink-2 text-sm cursor-not-allowed font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Nomor Telepon / WhatsApp</label>
                  <input
                    type="tel"
                    value={editForm.phone_number}
                    onChange={(e) => setEditForm({ ...editForm, phone_number: e.target.value })}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Departemen & Posisi di Kapal</label>
                  <input
                    type="text"
                    value={editForm.job_title}
                    onChange={(e) => setEditForm({ ...editForm, job_title: e.target.value })}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Level CEFR</label>
                  <select
                    value={editForm.level_code}
                    onChange={(e) => setEditForm({ ...editForm, level_code: e.target.value })}
                    className="field field-sm"
                  >
                    <option value="A1">Level A1 (Beginner)</option>
                    <option value="A2">Level A2 (Elementary)</option>
                    <option value="A2+">Level A2+ (Pre-Intermediate)</option>
                    <option value="B1">Level B1 (Intermediate)</option>
                    <option value="B1+">Level B1+ (Upper-Intermediate)</option>
                    <option value="B2">Level B2 (Vantage)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Akumulasi XP</label>
                  <input
                    type="number"
                    value={editForm.total_points}
                    onChange={(e) => setEditForm({ ...editForm, total_points: Number(e.target.value) })}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Kewarganegaraan</label>
                  <input
                    type="text"
                    value={editForm.nationality}
                    onChange={(e) => setEditForm({ ...editForm, nationality: e.target.value })}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-hull">Catatan / Minat Bidang Kerja Siswa</label>
                <textarea
                  rows={3}
                  placeholder="Catatan keahlian, minat departemen perhotelan kapal pesiar..."
                  value={editForm.about}
                  onChange={(e) => setEditForm({ ...editForm, about: e.target.value })}
                  className="field field-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => {
                    setIsEditModalOpen(false);
                    setEditingStudent(null);
                  }}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold text-ink-2 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="btn btn-sm btn-hull"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{savingEdit ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add New Student Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 !mt-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-hull-deep/60 animate-page-enter">
          <div className="bg-white max-w-lg w-full p-6 sm:p-7 rounded-window modal-panel border border-line space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div>
                <span className="text-xs font-semibold text-signal block">
                  Registrasi Siswa Baru LTE Cruise
                </span>
                <h3 className="wide text-2xl text-hull">Tambah Data Siswa</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="icon-btn"
                aria-label="Tutup"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-4 text-sm">
              <div className="space-y-1">
                <label className="font-semibold text-hull">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Ahmad Syahputra"
                  value={newStudentForm.full_name}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, full_name: e.target.value })}
                  className="field field-sm"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Email Akun *</label>
                  <input
                    type="email"
                    required
                    placeholder="nama@student.lte.id"
                    value={newStudentForm.email}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, email: e.target.value })}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Nomor Telepon / WA</label>
                  <input
                    type="tel"
                    placeholder="08123456789"
                    value={newStudentForm.phone_number}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, phone_number: e.target.value })}
                    className="field field-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-hull">Departemen & Posisi Kerja</label>
                  <input
                    type="text"
                    placeholder="Contoh: F&B Service / Waiter"
                    value={newStudentForm.job_title}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, job_title: e.target.value })}
                    className="field field-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-hull">Level CEFR Awal</label>
                  <select
                    value={newStudentForm.level_code}
                    onChange={(e) => setNewStudentForm({ ...newStudentForm, level_code: e.target.value })}
                    className="field field-sm"
                  >
                    <option value="A1">Level A1 (Beginner)</option>
                    <option value="A2">Level A2 (Elementary)</option>
                    <option value="A2+">Level A2+ (Pre-Intermediate)</option>
                    <option value="B1">Level B1 (Intermediate)</option>
                    <option value="B1+">Level B1+ (Upper-Intermediate)</option>
                    <option value="B2">Level B2 (Vantage)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-hull">Catatan Minat / Pelatihan</label>
                <textarea
                  rows={2}
                  placeholder="Informasi pelatihan di LTE Cruise atau minat kerja perhotelan kapal pesiar..."
                  value={newStudentForm.about}
                  onChange={(e) => setNewStudentForm({ ...newStudentForm, about: e.target.value })}
                  className="field field-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-line">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-full text-sm font-semibold text-ink-2 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={addingStudent}
                  className="btn btn-sm btn-hull"
                >
                  <Plus className="w-4 h-4 text-blue-200" />
                  <span>{addingStudent ? 'Menyimpan...' : 'Simpan Siswa'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
