-- =============================================================================
-- MARLINS TEST · LTE CRUISE — SETUP DATABASE YANG AMAN
-- Jalankan SEKALI di Supabase Dashboard → SQL Editor. Aman dijalankan ulang.
--
-- Menggantikan skrip lama (FIX_DATABASE_PERMISSIONS.sql, supabase_fix_all_sync.sql,
-- supabase_sync_fix.sql, supabase_admin_sync.sql, supabase_production_rls.sql)
-- yang mematikan RLS atau membuka tabel untuk semua orang.
--
-- Prinsip:
--   * Hasil ujian dan sertifikat hanya ditulis oleh server (service role) setelah
--     jawaban dinilai di server. Siswa tidak bisa menulis nilainya sendiri.
--   * Siswa tidak bisa mengubah peran, poin, atau level di profilnya.
--   * Siswa hanya bisa mengajukan pembayaran (status pending), bukan membuka paket.
--   * Kode voucher tidak bisa dibaca siswa; penukaran lewat fungsi redeem_access_token.
--   * Sertifikat diverifikasi publik lewat fungsi verify_certificate (data terbatas).
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 0. TABEL DAN KOLOM YANG DIPAKAI APLIKASI
-- -----------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS public.student_results (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
ALTER TABLE public.student_results
  ADD COLUMN IF NOT EXISTS student_id uuid,
  ADD COLUMN IF NOT EXISTS student_email text,
  ADD COLUMN IF NOT EXISTS attempt_id text,
  ADD COLUMN IF NOT EXISTS test_number integer,
  ADD COLUMN IF NOT EXISTS marlint_test_number integer,
  ADD COLUMN IF NOT EXISTS test_name text,
  ADD COLUMN IF NOT EXISTS score integer,
  ADD COLUMN IF NOT EXISTS overall_score integer,
  ADD COLUMN IF NOT EXISTS total_score integer,
  ADD COLUMN IF NOT EXISTS correct_answers integer,
  ADD COLUMN IF NOT EXISTS total_questions integer,
  ADD COLUMN IF NOT EXISTS passing_grade integer,
  ADD COLUMN IF NOT EXISTS is_passed boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS level text,
  ADD COLUMN IF NOT EXISTS level_code text,
  ADD COLUMN IF NOT EXISTS category_scores jsonb,
  ADD COLUMN IF NOT EXISTS answers jsonb,
  ADD COLUMN IF NOT EXISTS points_earned integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS start_time timestamptz,
  ADD COLUMN IF NOT EXISTS end_time timestamptz,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();

CREATE TABLE IF NOT EXISTS public.certificates (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
ALTER TABLE public.certificates
  ADD COLUMN IF NOT EXISTS certificate_number text,
  ADD COLUMN IF NOT EXISTS verification_code text,
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS student_name text,
  ADD COLUMN IF NOT EXISTS student_email text,
  ADD COLUMN IF NOT EXISTS test_name text,
  ADD COLUMN IF NOT EXISTS test_number integer,
  ADD COLUMN IF NOT EXISTS result_id uuid,
  ADD COLUMN IF NOT EXISTS score integer,
  ADD COLUMN IF NOT EXISTS grade text,
  ADD COLUMN IF NOT EXISTS level text,
  ADD COLUMN IF NOT EXISTS is_passed boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS category_scores jsonb,
  ADD COLUMN IF NOT EXISTS total_questions integer,
  ADD COLUMN IF NOT EXISTS correct_answers integer,
  ADD COLUMN IF NOT EXISTS duration_minutes integer,
  ADD COLUMN IF NOT EXISTS passing_grade integer,
  ADD COLUMN IF NOT EXISTS issue_date timestamptz,
  ADD COLUMN IF NOT EXISTS issued_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS is_valid boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS certificates_verification_code_key ON public.certificates (verification_code);
CREATE UNIQUE INDEX IF NOT EXISTS certificates_result_id_key ON public.certificates (result_id);

CREATE TABLE IF NOT EXISTS public.test_entitlements (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
ALTER TABLE public.test_entitlements
  ADD COLUMN IF NOT EXISTS user_id uuid,
  ADD COLUMN IF NOT EXISTS marlint_test_id uuid,
  ADD COLUMN IF NOT EXISTS test_number integer,
  ADD COLUMN IF NOT EXISTS source text,
  ADD COLUMN IF NOT EXISTS source_id uuid,
  ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS granted_at timestamptz DEFAULT now(),
  ADD COLUMN IF NOT EXISTS revoked_at timestamptz,
  ADD COLUMN IF NOT EXISTS revoke_reason text;

CREATE TABLE IF NOT EXISTS public.access_tokens (id uuid PRIMARY KEY DEFAULT gen_random_uuid());
ALTER TABLE public.access_tokens
  ADD COLUMN IF NOT EXISTS token_code text,
  ADD COLUMN IF NOT EXISTS plan_type text DEFAULT 'full_access',
  ADD COLUMN IF NOT EXISTS max_test_number integer DEFAULT 10,
  ADD COLUMN IF NOT EXISTS max_usage integer DEFAULT 1,
  ADD COLUMN IF NOT EXISTS used_count integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS organization text,
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS is_active boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS expires_at timestamptz,
  ADD COLUMN IF NOT EXISTS created_by uuid,
  ADD COLUMN IF NOT EXISTS created_at timestamptz DEFAULT now();
CREATE UNIQUE INDEX IF NOT EXISTS access_tokens_token_code_key ON public.access_tokens (token_code);

-- Satu akun hanya bisa memakai satu voucher yang sama sekali.
CREATE TABLE IF NOT EXISTS public.access_token_redemptions (
  token_id uuid NOT NULL,
  user_id uuid NOT NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (token_id, user_id)
);

-- Voucher contoh yang dulu tertulis di kode aplikasi (bisa dipakai siapa saja) dimatikan.
UPDATE public.access_tokens SET is_active = false
WHERE upper(token_code) IN ('MLT-SAMPLE-FULL-ACCESS', 'MLT-MARITIME-2026', 'MLT-CRUISE-HOSPITALITY', 'MLT-FULL-PASS');

-- -----------------------------------------------------------------------------
-- 1. FUNGSI BANTUAN PERAN
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin') AND coalesce(status, 'active') = 'active'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = auth.uid() AND role IN ('admin', 'super_admin', 'instructor') AND coalesce(status, 'active') = 'active'
  );
$$;

-- -----------------------------------------------------------------------------
-- 2. RLS DI SEMUA TABEL, HAPUS SEMUA POLICY LAMA
-- -----------------------------------------------------------------------------
ALTER TABLE IF EXISTS public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.student_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.test_entitlements ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.test_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.access_tokens ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.access_token_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.marlint_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS public.articles ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname, tablename FROM pg_policies WHERE schemaname = 'public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol.policyname, pol.tablename);
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- 3. USERS
-- -----------------------------------------------------------------------------
CREATE POLICY users_select ON public.users FOR SELECT
  USING (auth.uid() = id OR public.is_staff());
CREATE POLICY users_insert_self ON public.users FOR INSERT
  WITH CHECK (auth.uid() = id OR public.is_admin());
CREATE POLICY users_update ON public.users FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (auth.uid() = id OR public.is_admin());
CREATE POLICY users_delete ON public.users FOR DELETE
  USING (public.is_admin());

-- Kolom yang hanya boleh diubah admin atau server. Pengguna biasa yang mencoba
-- mengubahnya akan diam-diam dikembalikan ke nilai lama.
CREATE OR REPLACE FUNCTION public.protect_user_columns()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR public.is_admin() THEN
    RETURN NEW; -- service role, SQL editor, atau admin
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.role := 'student';
    NEW.status := 'active';
    NEW.total_points := 0;
    NEW.level := 'A1';
    NEW.level_code := 'A1';
    NEW.placement_test_taken := false;
    NEW.placement_test_date := NULL;
    RETURN NEW;
  END IF;

  NEW.id := OLD.id;
  NEW.email := OLD.email;
  NEW.role := OLD.role;
  NEW.status := OLD.status;
  NEW.total_points := OLD.total_points;
  NEW.level := OLD.level;
  NEW.level_code := OLD.level_code;
  NEW.placement_test_taken := OLD.placement_test_taken;
  NEW.placement_test_date := OLD.placement_test_date;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_user_columns ON public.users;
CREATE TRIGGER protect_user_columns
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.protect_user_columns();

-- Akun baru dari Supabase Auth selalu menjadi siswa, apa pun isi metadata pendaftarannya.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.users (
    id, email, full_name, role, status, level, level_code, total_points,
    job_title, placement_test_taken, created_at, updated_at
  ) VALUES (
    NEW.id,
    NEW.email,
    coalesce(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'student', 'active', 'A1', 'A1', 0,
    NEW.raw_user_meta_data->>'job_title',
    false, now(), now()
  )
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- 4. HASIL UJIAN DAN SERTIFIKAT (ditulis hanya oleh server)
-- -----------------------------------------------------------------------------
CREATE POLICY results_select ON public.student_results FOR SELECT
  USING (auth.uid() = student_id OR public.is_staff());
CREATE POLICY results_admin_write ON public.student_results FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY certificates_select ON public.certificates FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());
CREATE POLICY certificates_admin_write ON public.certificates FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Verifikasi publik: hanya data yang tercetak di sertifikat, tanpa email.
CREATE OR REPLACE FUNCTION public.verify_certificate(p_verification_code text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'id', c.id,
    'student_name', c.student_name,
    'test_name', c.test_name,
    'test_number', c.test_number,
    'score', c.score,
    'level', coalesce(c.level, c.grade),
    'certificate_number', c.certificate_number,
    'verification_code', c.verification_code,
    'issued_at', coalesce(c.issued_at, c.issue_date, c.created_at),
    'category_scores', c.category_scores,
    'is_valid', coalesce(c.is_valid, true)
  )
  FROM public.certificates c
  WHERE upper(trim(p_verification_code)) IN (upper(c.verification_code), upper(c.certificate_number))
  LIMIT 1;
$$;
REVOKE ALL ON FUNCTION public.verify_certificate(text) FROM public;
GRANT EXECUTE ON FUNCTION public.verify_certificate(text) TO anon, authenticated;

-- -----------------------------------------------------------------------------
-- 5. AKSES PAKET (QRIS dan voucher)
-- -----------------------------------------------------------------------------
CREATE POLICY entitlements_select ON public.test_entitlements FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());
-- Siswa hanya boleh mengajukan pembayaran yang menunggu verifikasi.
CREATE POLICY entitlements_request ON public.test_entitlements FOR INSERT
  WITH CHECK (
    public.is_staff()
    OR (auth.uid() = user_id AND is_active = false AND source = 'qris_pending')
  );
CREATE POLICY entitlements_staff_update ON public.test_entitlements FOR UPDATE
  USING (public.is_staff()) WITH CHECK (public.is_staff());
CREATE POLICY entitlements_staff_delete ON public.test_entitlements FOR DELETE
  USING (public.is_staff());

-- Kode voucher hanya terlihat oleh staf.
CREATE POLICY tokens_staff ON public.access_tokens FOR ALL
  USING (public.is_staff()) WITH CHECK (public.is_staff());
CREATE POLICY redemptions_select ON public.access_token_redemptions FOR SELECT
  USING (auth.uid() = user_id OR public.is_staff());

CREATE OR REPLACE FUNCTION public.redeem_access_token(p_token_code text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_user uuid := auth.uid();
  v_token public.access_tokens%ROWTYPE;
  v_max integer;
  n integer;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('success', false, 'message', 'Silakan masuk terlebih dahulu.');
  END IF;

  -- Kunci baris voucher supaya kuota tidak terlampaui oleh penukaran bersamaan.
  SELECT * INTO v_token FROM public.access_tokens
  WHERE upper(token_code) = upper(trim(p_token_code))
  FOR UPDATE;

  IF NOT FOUND OR NOT coalesce(v_token.is_active, true) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Kode token tidak ditemukan atau sudah tidak aktif.');
  END IF;
  IF v_token.expires_at IS NOT NULL AND v_token.expires_at < now() THEN
    RETURN jsonb_build_object('success', false, 'message', 'Kode token sudah kedaluwarsa.');
  END IF;
  IF EXISTS (SELECT 1 FROM public.access_token_redemptions WHERE token_id = v_token.id AND user_id = v_user) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Anda sudah memakai token ini.');
  END IF;
  IF coalesce(v_token.used_count, 0) >= coalesce(v_token.max_usage, 1) THEN
    RETURN jsonb_build_object('success', false, 'message', 'Kuota token ini sudah habis.');
  END IF;

  v_max := least(greatest(coalesce(v_token.max_test_number, 10), 1), 10);
  FOR n IN 1..v_max LOOP
    IF NOT EXISTS (
      SELECT 1 FROM public.test_entitlements WHERE user_id = v_user AND test_number = n AND is_active = true
    ) THEN
      INSERT INTO public.test_entitlements (user_id, test_number, source, source_id, is_active, granted_at)
      VALUES (v_user, n, 'access_token', v_token.id, true, now());
    END IF;
  END LOOP;

  INSERT INTO public.access_token_redemptions (token_id, user_id) VALUES (v_token.id, v_user);
  UPDATE public.access_tokens SET used_count = coalesce(used_count, 0) + 1 WHERE id = v_token.id;

  RETURN jsonb_build_object(
    'success', true,
    'max_test_number', v_max,
    'message', format('Token berhasil diaktifkan. Paket 1 sampai %s sudah terbuka.', v_max)
  );
END;
$$;
REVOKE ALL ON FUNCTION public.redeem_access_token(text) FROM public;
GRANT EXECUTE ON FUNCTION public.redeem_access_token(text) TO authenticated;

CREATE OR REPLACE FUNCTION public.issue_access_token(
  p_plan_type text,
  p_max_test_number integer,
  p_max_usage integer,
  p_organization text DEFAULT NULL,
  p_description text DEFAULT NULL
)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_code text;
  v_row public.access_tokens%ROWTYPE;
BEGIN
  IF NOT public.is_staff() THEN
    RAISE EXCEPTION 'Hanya staf yang dapat menerbitkan token.';
  END IF;
  -- 12 karakter acak dari generator kriptografis, bukan kode yang bisa ditebak.
  v_code := 'LTE-' || upper(substr(encode(gen_random_bytes(9), 'hex'), 1, 4)) || '-'
                   || upper(substr(encode(gen_random_bytes(9), 'hex'), 1, 4)) || '-'
                   || upper(substr(encode(gen_random_bytes(9), 'hex'), 1, 4));
  INSERT INTO public.access_tokens (token_code, plan_type, max_test_number, max_usage, used_count, organization, description, is_active, created_by)
  VALUES (v_code, coalesce(p_plan_type, 'full_access'), least(greatest(coalesce(p_max_test_number, 10), 1), 10),
          greatest(coalesce(p_max_usage, 1), 1), 0, p_organization, p_description, true, auth.uid())
  RETURNING * INTO v_row;
  RETURN to_jsonb(v_row);
END;
$$;
REVOKE ALL ON FUNCTION public.issue_access_token(text, integer, integer, text, text) FROM public;
GRANT EXECUTE ON FUNCTION public.issue_access_token(text, integer, integer, text, text) TO authenticated;

-- -----------------------------------------------------------------------------
-- 6. KATALOG, BANK SOAL ADMIN, ARTIKEL, PERCOBAAN
-- -----------------------------------------------------------------------------
CREATE POLICY tests_public_select ON public.marlint_tests FOR SELECT
  USING (is_active = true OR public.is_staff());
CREATE POLICY tests_admin_write ON public.marlint_tests FOR ALL
  USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Tabel questions berisi kunci jawaban: hanya staf yang boleh membaca.
DO $$ BEGIN
  IF to_regclass('public.questions') IS NOT NULL THEN
    EXECUTE 'CREATE POLICY questions_staff_select ON public.questions FOR SELECT USING (public.is_staff())';
    EXECUTE 'CREATE POLICY questions_admin_write ON public.questions FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff())';
  END IF;
  IF to_regclass('public.articles') IS NOT NULL THEN
    EXECUTE 'CREATE POLICY articles_public_select ON public.articles FOR SELECT USING (is_published = true OR public.is_staff())';
    EXECUTE 'CREATE POLICY articles_staff_write ON public.articles FOR ALL USING (public.is_staff()) WITH CHECK (public.is_staff())';
  END IF;
  IF to_regclass('public.test_attempts') IS NOT NULL THEN
    EXECUTE 'CREATE POLICY attempts_staff_select ON public.test_attempts FOR SELECT USING (public.is_staff())';
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 7. NAMA PAKET: departemen hotel kapal pesiar (bukan dek/mesin)
-- -----------------------------------------------------------------------------
UPDATE public.marlint_tests AS t SET test_name = v.name, description = v.description, passing_grade = 70, updated_at = now(),
  -- Komposisi dan jumlah soal diubah bersamaan: tabel ini punya constraint yang
  -- mewajibkan jumlah komposisi sama dengan total_questions.
  total_questions = 60,
  question_composition = '{"grammar": 15, "vocabulary": 15, "time_and_numbers": 10, "reading_comprehension": 10, "listening_comprehension": 10}'::jsonb
FROM (VALUES
  (1, 'Cruise Hospitality & Maritime English', 'Sapaan tamu, kabin, restoran, dan keselamatan penumpang.'),
  (2, 'Housekeeping & Cabin Stewarding', 'Membersihkan kabin, turndown service, linen, dan permintaan tamu.'),
  (3, 'Galley & Culinary', 'Instruksi chef, takaran resep, suhu penyimpanan, dan alergen.'),
  (4, 'Restaurant & Buffet Service', 'Menyambut tamu, pesanan, menu, tagihan, dan buffet.'),
  (5, 'Bar & Beverage Service', 'Koktail, mocktail, paket minuman, dan layanan yang bertanggung jawab.'),
  (6, 'Front Office & Guest Services', 'Embarkasi, kartu kabin, tur darat, dan akun tamu.'),
  (7, 'Safety & Emergency English for Hotel Crew', 'Muster drill, memandu tamu saat darurat, dan pertolongan pertama.'),
  (8, 'Guest Complaints & Service Recovery', 'Mendengar, meminta maaf, memberi solusi, dan menindaklanjuti.'),
  (9, 'Hygiene, Health & Teamwork on Board', 'Sanitasi, kesehatan kru, briefing, dan kerja tim.'),
  (10, 'Final Mock Exam – Hotel Department', 'Simulasi akhir level B2 untuk semua departemen hotel.')
) AS v(num, name, description)
WHERE t.test_number = v.num;

-- -----------------------------------------------------------------------------
-- 8. REALTIME
-- -----------------------------------------------------------------------------
DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['student_results', 'test_entitlements', 'users'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND tablename = tbl) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', tbl);
    END IF;
  END LOOP;
END $$;
