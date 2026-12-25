import { Question } from './supabase/types';
import 'server-only';

export interface DetailedExplanation {
  summary: string;
  whyCorrect: string;
  distractors: { option: string; reason: string }[];
  maritimeContext?: string;
  ruleOrFormula?: string;
}

// Comprehensive & Non-Rambling Indonesian Explanations for Marlins Test 1 (All 60 Questions)
const TEST_1_EXPLANATIONS: Record<string, DetailedExplanation> = {
  'marlins-g-01': {
    summary: 'Simple Present Tense untuk subjek tunggal (Chief Housekeeper) dengan rutinitas harian.',
    whyCorrect: 'Subjek "The Chief Housekeeper" adalah orang ketiga tunggal (he/she) dan terdapat penanda waktu rutinitas "every morning", sehingga kata kerja wajib berakhiran "-s" (inspects).',
    distractors: [
      { option: 'inspect', reason: 'Salah karena bentuk dasar tanpa akhiran -s hanya digunakan untuk subjek jamak (I/you/we/they).' },
      { option: 'inspecting', reason: 'Salah karena bentuk -ing memerlukan auxiliary verb (is/are) sebelumnya.' },
      { option: 'is inspected', reason: 'Salah karena bermakna pasif (diperiksa), sedangkan Chief Housekeeper adalah pelaku yang memeriksa kabin.' },
    ],
    ruleOrFormula: 'Simple Present: Subject (Singular) + Verb-1 (s/es).',
    maritimeContext: 'Tugas inspeksi harian supervisor tata graha (Housekeeping) di kapal pesiar untuk menjamin standar kebersihan kabin penumpang.',
  },
  'marlins-g-02': {
    summary: 'Modal auxiliary verb "must" selalu diikuti kata kerja bentuk dasar (bare infinitive).',
    whyCorrect: 'Setelah modal verb "must", kata kerja yang mengikutinya wajib dalam bentuk dasar murni tanpa tambahan akhiran (wear).',
    distractors: [
      { option: 'wears', reason: 'Salah karena modal "must" tidak boleh diikuti kata kerja berakhiran -s.' },
      { option: 'wearing', reason: 'Salah karena modal tidak bisa langsung diikuti bentuk gerund/participle (-ing).' },
      { option: 'wore', reason: 'Salah karena "wore" adalah bentuk lampau (Past Tense V2).' },
    ],
    ruleOrFormula: 'Modal Verb (must / should / can) + Bare Infinitive (Verb 1).',
    maritimeContext: 'Instruksi keselamatan wajib SOLAS saat latihan berkumpul darurat (passenger muster drill).',
  },
  'marlins-g-03': {
    summary: 'Present Continuous Tense untuk peristiwa yang sedang berlangsung sekarang (NOW).',
    whyCorrect: 'Penanda waktu "NOW" menunjukkan kegiatan yang sedang berlangsung saat ini, menggunakan pola Present Continuous: Subject + is/am/are + Verb-ing.',
    distractors: [
      { option: 'The waiter served dinner to the guests yesterday.', reason: 'Salah karena menggunakan Past Simple (served) untuk kejadian kemarin.' },
      { option: 'The waiter will serve dinner to the guests tomorrow.', reason: 'Salah karena menggunakan Future Tense (will serve) untuk kejadian besok.' },
      { option: 'The waiter has been served dinner.', reason: 'Salah karena bermakna pasif (pelayan yang disajikan makanan).' },
    ],
    ruleOrFormula: 'Present Continuous: Subject + is/am/are + Verb-ing.',
    maritimeContext: 'Aktivitas pelayanan makan malam di restoran utama kapal pesiar.',
  },
  'marlins-g-04': {
    summary: 'Kombinasi Past Continuous (was cleaning) dan Past Simple (entered).',
    whyCorrect: '"was cleaning" menyatakan aksi yang sedang berlangsung di masa lampau pada subjek tunggal (steward), yang disela oleh aksi tiba-tiba "entered" (Kapten masuk ruangan).',
    distractors: [
      { option: 'were, entered', reason: 'Salah karena subjek "steward" tunggal, harus menggunakan "was", bukan "were".' },
      { option: 'is, enters', reason: 'Salah karena konteks kalimat menceritakan kejadian masa lalu.' },
    ],
    ruleOrFormula: 'Past Continuous (was/were + V-ing) + when + Past Simple (V2).',
    maritimeContext: 'Operasional pembersihan area prasmanan restoran kapal.',
  },
  'marlins-g-05': {
    summary: 'Susunan kalimat imperatif (perintah sopan) keselamatan maritim.',
    whyCorrect: 'Susunan baku kalimat instruksi keselamatan: Please (kesopanan) + keep (kata kerja) + all emergency fire doors (frasa objek) + closed (kata sifat keadaan).',
    distractors: [
      { option: 'Keep please emergency doors all closed', reason: 'Salah karena penempatan kata "please" dan "all" tidak tepat secara gramatikal.' },
    ],
    ruleOrFormula: 'Imperative: Please + Verb + Object + Complement.',
    maritimeContext: 'Pintu kedap api di kapal wajib selalu tertutup untuk mencegah penjalaran asap dan api saat terjadi kebakaran.',
  },
  'marlins-g-06': {
    summary: 'Past Simple Tense dengan keterangan waktu lampau spesifik (yesterday morning).',
    whyCorrect: 'Penanda waktu "yesterday morning" mengharuskan penggunaan kata kerja bentuk lampau kedua / Past Simple (arrived).',
    distractors: [
      { option: 'is arriving', reason: 'Salah karena Present Continuous untuk waktu sekarang.' },
      { option: 'will arrive', reason: 'Salah karena Future Tense untuk rencana masa depan.' },
      { option: 'arrives', reason: 'Salah karena Simple Present untuk jadwal rutin berulang.' },
    ],
    ruleOrFormula: 'Past Simple: Subject + Verb 2 + Past Time Marker.',
    maritimeContext: 'Pencatatan waktu sandar kapal di pelabuhan pada logbook kapal.',
  },
  'marlins-g-07': {
    summary: 'Present Perfect Tense untuk menanyakan durasi pengalaman kerja hingga saat ini.',
    whyCorrect: 'Pertanyaan pengalaman kerja dengan pola "How long" menggunakan Present Perfect: How long + have + subject (you) + Verb 3 (worked)?',
    distractors: [
      { option: 'has', reason: 'Salah karena subjek "you" berpasangan dengan "have", bukan "has".' },
      { option: 'did', reason: 'Salah karena "did" harus diikuti kata kerja dasar (work), bukan "worked".' },
      { option: 'are', reason: 'Salah karena "are" tidak berpasangan dengan Verb 3 pada kalimat aktif.' },
    ],
    ruleOrFormula: 'Present Perfect Question: How long + have/has + Subject + Verb 3?',
    maritimeContext: 'Wawancara kompetensi dan masa layar pelaut oleh Manning Agency.',
  },
  'marlins-g-08': {
    summary: 'Modal "must" menyatakan kewajiban mutlak dalam kepatuhan APD (safety rules).',
    whyCorrect: '"must" menyatakan kewajiban wajib demi keselamatan kerja saat menangani bahan kimia pembersih sanitasi di dapur kapal.',
    distractors: [
      { option: 'might', reason: 'Salah karena hanya menyatakan kemungkinan lemah (boleh pakai atau tidak).' },
      { option: 'could', reason: 'Salah karena hanya menyatakan kesanggupan/kemampuan.' },
      { option: 'shall not', reason: 'Salah karena bermakna larangan (tidak boleh dipakai), berbahaya bagi awak kapal.' },
    ],
    ruleOrFormula: 'Modal "must" = Kewajiban mutlak regulasi keselamatan (Mandatory Requirement).',
    maritimeContext: 'Standar K3 / ISM Code penggunaan Alat Pelindung Diri (APD) di area Galley kapal.',
  },
  'marlins-g-09': {
    summary: 'Pola kalimat penawaran bantuan perhotelan yang sopan (Polite Service Offer).',
    whyCorrect: 'Susunan baku penawaran layanan hotel maritim: Would you like me to (Maukah Anda saya bantu) + bring you (bawakan Anda) + some extra towels (handuk tambahan)?',
    distractors: [
      { option: 'Do you like to bring extra towels', reason: 'Salah makna, menanyakan apakah tamu yang ingin membawa handuk.' },
    ],
    ruleOrFormula: 'Hospitality Offer: "Would you like me to + Verb 1 + Object?"',
    maritimeContext: 'Komunikasi pelayanan kabin penumpang kapal pesiar internasional.',
  },
  'marlins-g-10': {
    summary: 'Preposisi tempat "on" untuk geladak kapal dan "next to" untuk kedekatan lokasi.',
    whyCorrect: 'Geladak kapal menggunakan preposisi "on" (on Deck 5), sedangkan frasa posisi bersebelahan berpasangan dengan "next to".',
    distractors: [
      { option: 'in, of', reason: 'Salah karena lantai/deck kapal menggunakan "on", bukan "in".' },
      { option: 'at, from', reason: 'Salah karena "next from" bukan pasangan frasa yang baku.' },
    ],
    ruleOrFormula: 'Preposition of Place: "on Deck [Number]" dan "next to [Location]".',
    maritimeContext: 'Petunjuk arah navigasi lokasi Muster Station kepada tamu kapal.',
  },
  'marlins-g-11': {
    summary: 'Eksistensial "There are not" untuk kata benda jamak (wine glasses).',
    whyCorrect: 'Frasa benda "wine glasses" berbentuk jamak (plural), sehingga bentuk penyangkalan masa kini menggunakan "there are not".',
    distractors: [
      { option: 'is not', reason: 'Salah karena "is not" hanya untuk benda tunggal (singular).' },
      { option: 'was not', reason: 'Salah karena gala dinner diadakan malam ini (present), bukan lampau.' },
      { option: 'not have', reason: 'Salah secara struktur pembentukan kalimat bahasa Inggris.' },
    ],
    ruleOrFormula: 'Plural Existence: There are (not) + Plural Noun.',
    maritimeContext: 'Persiapan inventaris peralatan bar dan restoran kapal pesiar.',
  },
  'marlins-g-12': {
    summary: 'Reported speech: pertanyaan di masa lampau bergeser ke past perfect.',
    whyCorrect: 'Kalimat induknya lampau ("The supervisor asked..."), jadi kejadian sebelumnya bergeser mundur (backshift) menjadi past perfect: "had checked".',
    distractors: [
      { option: 'has checked', reason: 'Salah karena present perfect tidak dipakai setelah kalimat induk lampau (asked).' },
      { option: 'is checking', reason: 'Salah karena present continuous tidak cocok dengan reported speech lampau.' },
      { option: 'check', reason: 'Salah karena bentuk dasar tanpa penyesuaian tenses.' },
    ],
    ruleOrFormula: 'Reported speech: past simple -> past perfect (had + V3).',
    maritimeContext: 'Supervisor housekeeping memeriksa laporan steward tentang minibar kabin.',
  },

  'marlins-g-13': {
    summary: 'Permohonan sopan tamu kabin kepada bagian pemeliharaan (Polite Request).',
    whyCorrect: 'Susunan baku permohonan sopan: Could you (Modal + Subjek) + send someone (kirim seseorang) + to repair (untuk memperbaiki) + my bedside lamp (lampu tidur saya)?',
    distractors: [
      { option: 'Send someone you could to repair lamp', reason: 'Salah susunan sintaksis kata tanya bahasa Inggris.' },
    ],
    ruleOrFormula: 'Polite Request: Could you + Verb + Object + to Infinitive?',
    maritimeContext: 'Pelaporan kerusakan fasilitas kabin penumpang ke bagian Housekeeping/Maintenance.',
  },
  'marlins-g-14': {
    summary: 'Preposisi maritim baku: "at port", "in the morning", dan "on board".',
    whyCorrect: 'Kapal sandar di pelabuhan menggunakan "at the port", waktu pagi menggunakan "in the morning", dan di atas kapal menggunakan frasa baku "on board".',
    distractors: [
      { option: 'on, at, in', reason: 'Salah pasangan preposisi standar bahasa maritim.' },
    ],
    ruleOrFormula: 'Maritime Phrases: "at port", "in the morning", "on board".',
    maritimeContext: 'Pemberlakuan peraturan keselamatan pelayaran saat kapal bersandar di pelabuhan.',
  },
  'marlins-g-15': {
    summary: 'Kata penghubung korelatif berpasangan: "Neither ... nor ...".',
    whyCorrect: '"Neither" selalu berpasangan secara gramatikal dengan "nor" untuk menyatakan "baik ... maupun ... tidak".',
    distractors: [
      { option: 'or', reason: 'Salah karena "or" berpasangan dengan "Either".' },
      { option: 'and', reason: 'Salah karena "and" berpasangan dengan "Both".' },
      { option: 'but', reason: 'Salah karena "but" berpasangan dengan "Not only".' },
    ],
    ruleOrFormula: 'Correlative Conjunction: Neither [A] nor [B] + Verb.',
    maritimeContext: 'Laporan insiden tumpahan minuman di lantai dansa lounge kapal.',
  },

  // Vocabulary (16-30)
  'marlins-v-16': {
    summary: 'Peralatan stasiun kopi dan seragam pelayanan bar.',
    whyCorrect: 'sugar bowl (wadah gula), coffee cup lid (tutup cangkir kopi panas), milk carton (karton susu), dan waistcoat (rompi seragam pelayan).',
    distractors: [],
    maritimeContext: 'Standar peralatan layanan sarapan pagi di restoran kapal pesiar.',
  },
  'marlins-v-17': {
    summary: 'Peralatan bar dan penyajian minuman koktail.',
    whyCorrect: 'straw (sedotan minuman), coaster (tatakan gelas anti tumpah), strainer (penyaring es koktail), dan bar measure / jigger (gelas takar minuman keras).',
    distractors: [],
    maritimeContext: 'Operasional bar service di lounge kapal pesiar.',
  },
  'marlins-v-18': {
    summary: 'Aksesoris penyajian es dan botol minuman.',
    whyCorrect: 'serving tongs (penjepit es higienis), ice (es batu), wine cork (gabus penutup botol anggur), dan bar spoon (sendok pengaduk bergagang panjang).',
    distractors: [],
    maritimeContext: 'Standar kebersihan USPH dalam penyajian es batu minuman.',
  },
  'marlins-v-19': {
    summary: 'Definisi dan identifikasi visual alat masak dapur "Ladle".',
    whyCorrect: '"Ladle" adalah sendok sayur bergagang panjang dengan mangkuk cekung dalam yang digunakan untuk menyendok sup atau kuah kaldu di dapur kapal.',
    distractors: [
      { option: 'Whisk', reason: 'Salah. Whisk adalah pengocok telur/adonan berkawat spiral.' },
      { option: 'Spatula', reason: 'Salah. Spatula adalah sodet datar untuk membalik masakan.' },
      { option: 'Tongs', reason: 'Salah. Tongs adalah alat penjepit makanan.' },
    ],
    maritimeContext: 'Peralatan dapur utama (Galley Equipment) juru masak kapal.',
  },
  'marlins-v-20': {
    summary: 'Identifikasi visual Life Jacket (Rompi Penolong Keselamatan SOLAS).',
    whyCorrect: 'Life Jacket adalah perangkat pelampung keselamatan individu berwarna oranye mencolok dengan peluit dan lampu sinyal yang wajib ada di setiap kabin.',
    distractors: [
      { option: 'Rain Coat', reason: 'Salah. Rain coat adalah jas hujan biasa tanpa daya apung.' },
      { option: 'Galley Apron', reason: 'Salah. Apron adalah celemek pelindung koki di dapur.' },
      { option: 'Officer Blazer', reason: 'Salah. Blazer adalah jas seragam dinas perwira kapal.' },
    ],
    maritimeContext: 'Perangkat keselamatan jiwa di laut wajib SOLAS Bab III LSA Code.',
  },
  'marlins-v-21': {
    summary: 'Kosakata embarkasi: "Gangway".',
    whyCorrect: '"Gangway" adalah jembatan atau jalan masuk dari dermaga ke kapal yang dilalui tamu dan kru saat naik atau turun kapal.',
    distractors: [
      { option: 'Galley', reason: 'Salah. Galley adalah dapur kapal.' },
      { option: 'Funnel', reason: 'Salah. Funnel adalah cerobong asap kapal.' },
      { option: 'Bilge', reason: 'Salah. Bilge adalah bagian terbawah lambung kapal.' },
    ],
    maritimeContext: 'Dipakai saat embarkasi, disembarkasi, dan pemeriksaan kartu kabin di pintu masuk.',
  },
  'marlins-v-22': {
    summary: 'Arti istilah maritim "Muster Station".',
    whyCorrect: '"Muster Station" adalah area titik kumpul darurat yang telah ditentukan di mana penumpang dan awak kapal berkumpul saat terjadi situasi darurat.',
    distractors: [
      { option: 'The central dining room where breakfast is served', reason: 'Salah karena itu adalah definisi restoran utama kapal.' },
      { option: 'The luggage sorting area in the terminal building', reason: 'Salah karena itu area penanganan bagasi pelabuhan.' },
      { option: 'The crew recreation lounge on Deck 2', reason: 'Salah karena itu ruang rekreasi awak kapal.' },
    ],
    maritimeContext: 'Prosedur keselamatan evakuasi darurat kapal pesiar standar SOLAS.',
  },
  'marlins-v-23': {
    summary: 'Istilah navigasi maritim untuk sisi kanan kapal (Starboard).',
    whyCorrect: '"Starboard" adalah istilah navigasi resmi untuk lambung sisi kanan kapal saat menghadap ke arah haluan (depan).',
    distractors: [
      { option: 'Port', reason: 'Salah karena Port adalah lambung sisi kiri kapal.' },
      { option: 'Bow', reason: 'Salah karena Bow adalah bagian ujung depan kapal (haluan).' },
      { option: 'Stern', reason: 'Salah karena Stern adalah bagian ujung belakang kapal (buritan).' },
    ],
    ruleOrFormula: 'Starboard = Kanan (Lampu Hijau) | Port = Kiri (Lampu Merah).',
    maritimeContext: 'Standar perintah kemudi dan navigasi anjungan IMO SMCP.',
  },
  'marlins-v-24': {
    summary: 'Istilah navigasi maritim untuk sisi kiri kapal (Port).',
    whyCorrect: '"Port" adalah istilah resmi kelautan untuk lambung sisi kiri kapal saat menghadap ke depan (haluan).',
    distractors: [
      { option: 'Starboard', reason: 'Salah karena Starboard adalah sisi kanan kapal.' },
      { option: 'Aft', reason: 'Salah karena Aft adalah arah menuju belakang kapal.' },
      { option: 'Bridge', reason: 'Salah karena Bridge adalah ruang anjungan navigasi.' },
    ],
    maritimeContext: 'Standar navigasi dan olah gerak kapal saat sandar di dermaga.',
  },
  'marlins-v-25': {
    summary: 'Istilah kelautan untuk dapur kapal (Galley).',
    whyCorrect: '"Galley" adalah istilah maritim resmi untuk dapur tempat memasak makanan di atas kapal.',
    distractors: [
      { option: 'Pantry', reason: 'Salah karena Pantry adalah ruang persiapan makanan kecil / penyimpanan perlengkapan.' },
      { option: 'Messroom', reason: 'Salah karena Messroom adalah ruang makan awak kapal.' },
      { option: 'Stateroom', reason: 'Salah karena Stateroom adalah kamar tidur kabin penumpang.' },
    ],
    maritimeContext: 'Area kerja koki dan staf kuliner kapal pesiar.',
  },
  'marlins-v-26': {
    summary: 'Kepanjangan standar sanitasi kapal pesiar USPH.',
    whyCorrect: '"USPH" adalah singkatan dari "United States Public Health", badan inspeksi standar sanitasi dan kebersihan kapal pesiar.',
    distractors: [
      { option: 'Universal Ship Passenger Hospital', reason: 'Salah kepanjangan fiktif.' },
      { option: 'United Seafarers Protection Health', reason: 'Salah kepanjangan fiktif.' },
      { option: 'Undersea Protection and Safety Harbor', reason: 'Salah kepanjangan fiktif.' },
    ],
    maritimeContext: 'Standar inspeksi kebersihan makanan, air minum, dan kebersihan dapur kapal.',
  },
  'marlins-v-27': {
    summary: 'Arti tanda pintu perhotelan DND (Do Not Disturb).',
    whyCorrect: '"DND" adalah singkatan dari "Do Not Disturb" (Jangan Diganggu), menandakan tamu tidak ingin kamarnya dimasuki staf saat itu.',
    distractors: [
      { option: 'Day and Night Duty', reason: 'Salah kepanjangan fiktif.' },
      { option: 'Daily Neat Deck', reason: 'Salah kepanjangan fiktif.' },
      { option: 'Door Not Delivered', reason: 'Salah kepanjangan fiktif.' },
    ],
    maritimeContext: 'Etika pelayanan kabin housekeeping di kapal pesiar.',
  },
  'marlins-v-28': {
    summary: 'Definisi tangga/jembatan akses sandar kapal (Gangway).',
    whyCorrect: '"Gangway" adalah jembatan atau tangga jalan yang menghubungkan pintu lambung kapal dengan dermaga pelabuhan.',
    distractors: [
      { option: 'The narrow corridor between crew cabins', reason: 'Salah karena itu adalah lorong kabin (alleyway).' },
      { option: 'The emergency exit ladder inside the engine room', reason: 'Salah karena itu tangga darurat kamar mesin (escape trunk).' },
      { option: 'The anchor windlass control platform', reason: 'Salah karena itu anjungan mesin jangkar.' },
    ],
    maritimeContext: 'Titik kontrol keamanan akses embarkasi dan debarkasi penumpang di pelabuhan.',
  },
  'marlins-v-29': {
    summary: 'Alat pemadam api tumpahan minyak goreng di dapur (Galley Fire Safety).',
    whyCorrect: 'Kebakaran minyak goreng (lemak panas) dipadamkan dengan cara diselimuti selimut api (Fire Blanket) atau alat pemadam Wet Chemical untuk memutus oksigen.',
    distractors: [
      { option: 'Water bucket', reason: 'SANGAT BERBAHAYA! Menyiram air pada minyak panas akan menyebabkan ledakan uap api (fireball explosion).' },
      { option: 'Electric fan blower', reason: 'Salah karena meniupkan udara akan memperbesar kobaran api.' },
      { option: 'Paper napkins', reason: 'Salah karena tisu kertas adalah bahan mudah terbakar.' },
    ],
    maritimeContext: 'Prosedur pemadaman kebakaran Kelas F / K di dapur kapal.',
  },
  'marlins-v-30': {
    summary: 'Fungsi perahu angkut penumpang (Tender Boat).',
    whyCorrect: '"Tender Boat" digunakan untuk mengangkut penumpang bolak-balik antara kapal yang berlabuh di tengah laut dengan dermaga pulau/kota tujuan wisata.',
    distractors: [
      { option: 'Towing large container barges into the river', reason: 'Salah karena itu fungsi kapal tunda (tugboat).' },
      { option: 'Pumping fresh drinking water into the ship tanks', reason: 'Salah karena itu tongkang air (water barge).' },
      { option: 'Carrying heavy maintenance spare parts to the rudder', reason: 'Salah karena itu fungsi kapal kerja suplai.' },
    ],
    maritimeContext: 'Operasi transfer penumpang saat kapal pesiar berlabuh di pelabuhan dangkal (anchorage port).',
  },

  // Time & Numbers (31-40)
  'marlins-tn-31': {
    summary: 'Konversi jam analog 12-jam (07:30 PM) ke waktu maritim 24-jam (19:30).',
    whyCorrect: 'Jarum pendek berada di antara angka 7 dan 8 malam (pukul 7), jarum panjang di angka 6 (30 menit). Waktu 7:30 PM dikonversi ke sistem 24 jam menjadi 19:30.',
    distractors: [
      { option: '8:00 PM (20:00)', reason: 'Salah karena jarum panjang harus menunjuk ke angka 12 untuk jam tepat.' },
      { option: '6:15 PM (18:15)', reason: 'Salah karena jarum panjang di angka 6 menunjukkan 30 menit, bukan 15 menit.' },
      { option: '9:45 PM (21:45)', reason: 'Salah karena jarum pendek tidak berada di angka 9.' },
    ],
    ruleOrFormula: 'Format 24-Jam Maritim: PM = Jam + 12 (07:30 + 12:00 = 19:30).',
    maritimeContext: 'Pencatatan waktu reservasi restoran dan dinas jaga kapal.',
  },
  'marlins-tn-32': {
    summary: 'Konversi waktu militer 20:30 ke sistem 12-jam (8:30 PM).',
    whyCorrect: '20:30 dikurangi 12 jam menghasilkan pukul 8:30 malam (8:30 PM).',
    distractors: [
      { option: '8:30 AM', reason: 'Salah karena AM untuk pagi hari (08:30).' },
      { option: '10:30 PM', reason: 'Salah karena 10:30 PM adalah 22:30.' },
      { option: '7:30 PM', reason: 'Salah karena 7:30 PM adalah 19:30.' },
    ],
    ruleOrFormula: '20:30 - 12:00 = 8:30 PM.',
    maritimeContext: 'Komunikasi jadwal kegiatan hiburan kapal kepada penumpang.',
  },
  'marlins-tn-33': {
    summary: 'Jadwal sarapan pagi dan kapasitas tur wisata pantai.',
    whyCorrect: 'Breakfast dimulai pukul 7:00 AM dan kapasitas bus wisata maksimum adalah 150 orang sesuai teks panduan.',
    distractors: [],
    maritimeContext: 'Manajemen waktu dan kapasitas tur tamasya penumpang di pelabuhan singgah.',
  },
  'marlins-tn-34': {
    summary: 'Perhitungan durasi operasional prasmanan malam (18:45 hingga 21:15).',
    whyCorrect: 'Dari 18:45 ke 19:00 = 15 menit. Dari 19:00 ke 21:00 = 2 jam. Dari 21:00 ke 21:15 = 15 menit. Total durasi = 2 jam 30 menit.',
    distractors: [
      { option: '2 hours and 15 minutes', reason: 'Salah hitung durasi selisih 15 menit.' },
      { option: '3 hours', reason: 'Salah karena 3 jam dari 18:45 adalah 21:45.' },
      { option: '1 hour and 45 minutes', reason: 'Salah hitung pengurangan waktu.' },
    ],
    ruleOrFormula: 'Durasi = Waktu Tutup (21:15) - Waktu Buka (18:45) = 2 jam 30 menit.',
    maritimeContext: 'Jadwal operasional jam buka restoran prasmanan kapal.',
  },
  'marlins-tn-35': {
    summary: 'Kalkulasi total jam kerja pembersihan 16 kabin stateroom.',
    whyCorrect: '16 kabin × 15 menit/kabin = 240 menit. 240 menit ÷ 60 menit/jam = 4 jam tepat.',
    distractors: [
      { option: '3 hours and 30 minutes', reason: 'Salah karena 3,5 jam hanya 210 menit (14 kabin).' },
      { option: '5 hours', reason: 'Salah karena 5 jam adalah 300 menit (20 kabin).' },
      { option: '2 hours and 45 minutes', reason: 'Salah hitung perkalian menit.' },
    ],
    ruleOrFormula: 'Total Waktu = (16 × 15) ÷ 60 = 240 ÷ 60 = 4 Jam.',
    maritimeContext: 'Perencanaan beban kerja harian cabin steward kapal pesiar.',
  },
  'marlins-tn-36': {
    summary: 'Membaca nomor kabin "7042" digit per digit di telepon.',
    whyCorrect: 'Nomor kabin dibaca satu per satu agar tidak salah dengar: "Seven – zero – four – two".',
    distractors: [
      { option: 'Seventy – forty-two', reason: 'Salah karena pengelompokan puluhan mudah tertukar di telepon.' },
      { option: 'Seven thousand and forty-two', reason: 'Salah karena nomor kabin bukan jumlah, dan bentuk ribuan rawan salah dengar.' },
      { option: 'Seven hundred forty-two', reason: 'Salah karena angka nol hilang.' },
    ],
    ruleOrFormula: 'Nomor kabin, telepon, dan kode: baca tiap digit (7-0-4-2).',
    maritimeContext: 'Menerima telepon tamu di front desk atau guest services.',
  },

  'marlins-tn-37': {
    summary: 'Perhitungan persentase penumpang tur wisata (60% dari 2.400).',
    whyCorrect: '60% dari 2.400 = (60 ÷ 100) × 2.400 = 0,6 × 2.400 = 1.440 orang penumpang.',
    distractors: [
      { option: '1,200 passengers', reason: 'Salah karena 1.200 adalah 50% (setengah).' },
      { option: '1,600 passengers', reason: 'Salah karena 1.600 adalah sekitar 66,7%.' },
      { option: '1,800 passengers', reason: 'Salah karena 1.800 adalah 75%.' },
    ],
    ruleOrFormula: 'Nilai = 2.400 × 0,60 = 1.440 Penumpang.',
    maritimeContext: 'Perhitungan kuota logistik tur dan pengawasan tiket penumpang.',
  },
  'marlins-tn-38': {
    summary: 'Perhitungan tip 15% dari total tagihan $85.00.',
    whyCorrect: '15% dari $85.00 = 0,15 × 85 = $12.75.',
    distractors: [
      { option: '$10.50', reason: 'Salah hitung desimal.' },
      { option: '$15.00', reason: 'Salah karena menganggap 15% dari $100.' },
      { option: '$8.50', reason: 'Salah karena $8.50 adalah 10%.' },
    ],
    ruleOrFormula: 'Tip = $85.00 × 0,15 = $12.75.',
    maritimeContext: 'Sistem penagihan dan administrasi kasir restoran kapal.',
  },
  'marlins-tn-39': {
    summary: 'Penulisan kata bilangan bertingkat (Ordinal Number) untuk "22nd".',
    whyCorrect: 'Bilangan urutan ke-22 dalam bahasa Inggris adalah "Twenty-second" (disingkat 22nd).',
    distractors: [
      { option: 'Twenty-two', reason: 'Salah karena ini angka kardinal biasa (22), bukan urutan.' },
      { option: 'Twentieth-two', reason: 'Salah tata bahasa pembentukan kata bilangan bertingkat.' },
      { option: 'Twelfth-second', reason: 'Salah kata dasar.' },
    ],
    ruleOrFormula: 'Ordinal Number: 22nd = Twenty-second.',
    maritimeContext: 'Penyebutan tanggal dan nomor dek kapal.',
  },
  'marlins-tn-40': {
    summary: 'Sinyal isyarat alarm bahaya umum (General Emergency Alarm).',
    whyCorrect: 'Sesuai regulasi SOLAS Bab III, sinyal General Emergency Alarm terdiri dari 7 tiupan/isyarat pendek diikuti 1 tiupan panjang (7 short blasts + 1 prolonged blast).',
    distractors: [
      { option: 'Three (3)', reason: 'Salah karena 3 tiupan panjang adalah isyarat orang jatuh ke laut (Man Overboard).' },
      { option: 'Five (5)', reason: 'Salah karena 5 tiupan pendek adalah isyarat ragu-ragu/bahaya tubrukan COLREGs.' },
      { option: 'Ten (10)', reason: 'Salah jumlah tiupan.' },
    ],
    ruleOrFormula: 'SOLAS Alarm Standard: • • • • • • • — (7 pendek + 1 panjang).',
    maritimeContext: 'Tanda bahaya umum evakuasi darurat kapal di laut.',
  },

  // Reading (41-50)
  'marlins-r-41': {
    summary: 'Pencocokan judul paragraf teks pencegahan mabuk laut (Seasickness).',
    whyCorrect: 'Paragraf 1 membahas faktor sugesti pikiran (psychological cause), Paragraf 2 membahas efek samping obat patch (unwanted effects of medication), dan Paragraf 3 membahas jahe/apel hijau (helpful drug-free remedies).',
    distractors: [
      { option: 'Why children rarely get seasick.', reason: 'Judul pengalih yang tidak dibahas sama sekali di dalam teks.' },
    ],
    maritimeContext: 'Pengetahuan medis dasar penanganan keluhan mabuk laut penumpang kapal.',
  },
  'marlins-r-42': {
    summary: 'Waktu pemakaian plester anti mabuk laut scopolamine.',
    whyCorrect: 'Teks menyatakan plester harus ditempel di belakang telinga sekurang-kurangnya 8 jam sebelum terpapar ombak (at least eight hours before exposure).',
    distractors: [
      { option: 'Only after you start feeling dizzy and nauseous', reason: 'Salah karena plester bersifat pencegahan dini, bukan obat setelah mual parah.' },
      { option: 'Three days after boarding the cruise vessel', reason: 'Salah karena 3 hari adalah masa bertahannya efektivitas plester.' },
      { option: 'Immediately before going to sleep at midnight', reason: 'Salah karena tidak sesuai teks petunjuk medis.' },
    ],
    maritimeContext: 'Informasi kesehatan medis penumpang kapal pesiar.',
  },
  'marlins-r-43': {
    summary: 'Makanan alami pereda mual tanpa menyebabkan kantuk.',
    whyCorrect: 'Paragraf ke-3 menyebutkan jahe (ginger) dan apel hijau (green apples) sebagai makanan alami pencegah mual tanpa efek samping kantuk.',
    distractors: [
      { option: 'Hot milk and dark chocolate', reason: 'Tidak disebutkan dalam teks.' },
      { option: 'Citrus fruits and bread', reason: 'Tidak disebutkan dalam teks.' },
      { option: 'Raw fish and ginger ale', reason: 'Tidak tepat dan tidak tertulis di teks.' },
    ],
    maritimeContext: 'Pemberian saran makanan sehat untuk tamu yang mengalami mual di laut.',
  },
  'marlins-r-44': {
    summary: 'Pencocokan judul panduan keselamatan kebakaran kapal (Fire Safety).',
    whyCorrect: 'Paragraf 1 tentang tindakan menemukan api (What to do when you discover a fire), Paragraf 2 tentang evakuasi tamu (Evacuation procedures), Paragraf 3 tentang pencegahan (Prevention is better than cure).',
    distractors: [
      { option: 'Using heavy foam hoses only.', reason: 'Judul pengalih yang tidak ada pembahasannya di teks.' },
    ],
    maritimeContext: 'Tindakan pencegahan dan respon kebakaran kapal standar SOLAS Fire Safety.',
  },
  'marlins-r-45': {
    summary: 'Kelengkapan informasi layanan kamar (Room Service Information).',
    whyCorrect: 'Room service "available" (tersedia 24 jam), pesanan "delivered" (diantarkan), tidak ada biaya tambahan / "charge", dan hubungi / "contact" resepsionis.',
    distractors: [],
    maritimeContext: 'Standar komunikasi pelayanan kamar hotel kapal pesiar.',
  },
  'marlins-r-46': {
    summary: 'Aturan keselamatan barang terlarang (Banned Items on Cruise).',
    whyCorrect: 'Barang tertentu dilarang ("banned"), dilarang membawa ("pack") setrika baju ("iron") di koper karena risiko kebakaran, kecuali ("exception") catok rambut dengan auto shut-off.',
    distractors: [],
    maritimeContext: 'Regulasi pencegahan bahaya kebakaran akibat alat pemanas listrik di kabin.',
  },
  'marlins-r-47': {
    summary: 'Kewajiban menjaga jalur keluar darurat (Emergency Escape Route).',
    whyCorrect: 'Rambu "KEEP CLEAR AT ALL TIMES" mewajibkan lorong dan tangga darurat tidak boleh terhalang oleh koper, troli pelayanan, atau alat pembersih.',
    distractors: [
      { option: 'Only use this door when delivering room service breakfast', reason: 'Salah karena pintu ini adalah jalur keselamatan darurat.' },
      { option: 'Lock the door at night to maintain passenger cabin quietness', reason: 'DILARANG KERAS mengunci pintu darurat menurut aturan SOLAS.' },
      { option: 'Clean the door glass panels every afternoon', reason: 'Salah bukan makna inti rambu keselamatan.' },
    ],
    maritimeContext: 'Pemeriksaan rutin jalur evakuasi keselamatan kapal oleh Safety Officer.',
  },
  'marlins-r-48': {
    summary: 'Dokumen yang wajib dibawa penumpang saat tur pantai.',
    whyCorrect: 'Pengumuman secara eksplisit menginstruksikan tamu untuk siap dengan pas darat mereka ("with their shore passes ready").',
    distractors: [
      { option: 'Their heavy suitcases', reason: 'Salah karena koper tetap ditinggal di kabin kapal.' },
      { option: 'Their cabin lifejackets', reason: 'Salah karena jaket pelampung tidak dibawa ke darat.' },
      { option: 'Their passports only', reason: 'Salah karena dokumen akses utama di pelabuhan adalah shore pass kapal.' },
    ],
    maritimeContext: 'Prosedur debarkasi tur darat penumpang di pelabuhan singgah.',
  },
  'marlins-r-49': {
    summary: 'Pencegahan kontaminasi silang alergen makanan (Cross-Contamination).',
    whyCorrect: 'Roti bebas gluten disimpan di tempat terpisah untuk mencegah kontak dengan tepung terigu agar aman bagi tamu penderita alergi parah (Celiac disease).',
    distractors: [
      { option: 'Because gluten-free bread spoils faster than normal bread', reason: 'Salah bukan alasan medis pencegahan alergi.' },
      { option: 'To keep it hot before the dinner service starts', reason: 'Salah bukan tujuan penyimpanan terpisah.' },
      { option: 'Because it is only served to the Captain and Senior Officers', reason: 'Salah karena disediakan khusus bagi tamu dengan pantangan alergi.' },
    ],
    maritimeContext: 'Standar keamanan pangan USPH dan manajemen alergen di dapur kapal.',
  },
  'marlins-r-50': {
    summary: 'Tujuan pemindaian kartu identitas SeaPass di pintu gangway.',
    whyCorrect: 'Pemindaian kartu di gangway bertujuan memastikan sistem mengetahui jumlah persis orang yang ada di atas kapal (exact head count) sebelum kapal berlayar.',
    distractors: [
      { option: 'To track how much money crew members spend in port', reason: 'Salah bukan fungsi keamanan pelayaran.' },
      { option: 'To check whether the crew uniform is clean', reason: 'Salah bukan tujuan pemindaian gangway.' },
      { option: 'To verify work visas with local port immigration', reason: 'Salah karena verifikasi visa dilakukan oleh staf imigrasi kapal/pelabuhan.' },
    ],
    maritimeContext: 'Protokol keamanan kapal dan pelabuhan internasional ISPS Code.',
  },

  // Listening (51-60)
  'marlins-l-51': {
    summary: 'Pesanan bahan makanan laut dari Executive Chef (85 kg Udang/Shrimp).',
    whyCorrect: 'Dalam rekaman, Executive Chef secara jelas meminta: "...order 85 kilos of fresh jumbo shrimp..." (85 kg udang segar).',
    distractors: [
      { option: 'Lobster', reason: 'Salah karena kata yang diucapkan adalah "shrimp" bukan "lobster".' },
      { option: 'Crab', reason: 'Salah karena tidak disebutkan kepiting.' },
      { option: 'Salmon', reason: 'Salah karena tidak ada pesanan ikan salmon.' },
    ],
    maritimeContext: 'Komunikasi pengadaan logistik bahan makanan (Provisioning) di kapal.',
  },
  'marlins-l-52': {
    summary: 'Pesanan sarapan kamar (Omelette with salad).',
    whyCorrect: 'Tamu memesan: "a cheese and mushroom omelette with a side green salad and a glass of orange juice".',
    distractors: [
      { option: 'Curry with rice', reason: 'Salah karena tamu memesan telur dadar (omelette).' },
      { option: 'Toast with butter', reason: 'Salah tidak ada pesanan roti panggang.' },
      { option: 'Fresh fruit platter', reason: 'Salah tidak ada pesanan piring buah segar.' },
    ],
    maritimeContext: 'Penerimaan pesanan layanan kamar (Room Service Order) via telepon kabin.',
  },
  'marlins-l-53': {
    summary: 'Permintaan barang tambahan kabin tamu (Pillows & Mineral Water).',
    whyCorrect: 'Tamu meminta: "...two extra pillows and a large bottle of mineral water..." (dua bantal tambahan dan satu botol besar air mineral).',
    distractors: [
      { option: 'Two bath towels and extra shampoo', reason: 'Salah karena tamu meminta bantal (pillows), bukan handuk.' },
      { option: 'A breakfast tray and hot black coffee', reason: 'Salah tidak ada pesanan kopi/sarapan.' },
      { option: 'An iron and ironing board', reason: 'Salah karena setrika dilarang di kabin.' },
    ],
    maritimeContext: 'Pelayanan permintaan perlengkapan kabin oleh Cabin Steward.',
  },
  'marlins-l-54': {
    summary: 'Pengumuman kapten tentang cuaca besok pagi (moderate seas, angin sampai 25 knot).',
    whyCorrect: 'Kapten mengatakan "tomorrow morning we expect moderate seas and wind speeds up to 25 knots".',
    distractors: [
      { option: 'Severe hurricane storm', reason: 'Salah karena tidak ada badai topan.' },
      { option: 'Heavy snowfall', reason: 'Salah karena bukan cuaca salju lebat.' },
    ],
    maritimeContext: 'Pengumuman kapten untuk tamu dan kru tentang kondisi laut.',
  },
  'marlins-l-55': {
    summary: 'Briefing manajer restoran: dessert spesial gala dinner.',
    whyCorrect: 'Manajer menyebut "warm chocolate lava cake served with Tahitian vanilla ice cream".',
    distractors: [],
    maritimeContext: 'Briefing tim restoran sebelum gala dinner.',
  },

  'marlins-l-56': {
    summary: 'Pemberitahuan latihan keselamatan kapal (Muster Drill Announcement).',
    whyCorrect: 'Instruksi pengumuman anjungan mewajibkan seluruh penumpang mengenakan jaket pelampung dan menuju pos kumpul masing-masing.',
    distractors: [],
    maritimeContext: 'Pengumuman keselamatan wajib pra-keberangkatan kapal pesiar.',
  },
  'marlins-l-57': {
    summary: 'Pesanan minuman tamu di bar: iced cappuccino dengan oat milk dan sparkling water dengan lemon.',
    whyCorrect: 'Tamu memesan "one iced cappuccino with oat milk, and a glass of sparkling water with lemon".',
    distractors: [],
    maritimeContext: 'Mencatat pesanan minuman dengan detail (jenis susu, es, irisan lemon).',
  },

  'marlins-l-58': {
    summary: 'Laporan alarm suhu ruang pendingin daging dari galley.',
    whyCorrect: 'Sous chef melapor suhu cold room delapan derajat (seharusnya di bawah empat) dan meminta teknisi segera datang.',
    distractors: [],
    maritimeContext: 'Menjaga suhu penyimpanan makanan sesuai standar sanitasi USPH.',
  },

  'marlins-l-59': {
    summary: 'Jam buka toko duty-free (perhiasan) di Deck 5.',
    whyCorrect: 'Petugas mengatakan toko duty-free, termasuk toko perhiasan, buka pukul 19:00 setelah kapal masuk perairan internasional.',
    distractors: [],
    maritimeContext: 'Menjawab pertanyaan tamu di front desk tentang fasilitas kapal.',
  },

  'marlins-l-60': {
    summary: 'Jadwal tender terakhir dari dermaga Santorini.',
    whyCorrect: 'Pengumuman menyebut tender terakhir berangkat pukul 17:30 tepat; 18:00 adalah waktu kapal mengangkat jangkar, bukan jadwal tender.',
    distractors: [],
    maritimeContext: 'Pengumuman untuk tamu yang sedang tur di darat.',
  },

};

// Comprehensive & Non-Rambling Indonesian Explanations for Marlins Test 2 (All 60 Questions)
const ALL_BESPOKE_EXPLANATIONS: Record<string, DetailedExplanation> = {
  ...TEST_1_EXPLANATIONS,
};

export function getRichQuestionExplanation(q: Question): DetailedExplanation {
  // 1. Check if the question is in our bespoke bank (Test 1 through 10)
  if (q.id && ALL_BESPOKE_EXPLANATIONS[q.id]) {
    const bespoke = ALL_BESPOKE_EXPLANATIONS[q.id];
    // If admin custom edited question_data fields exist, override with them
    const qData = q.question_data || {};
    return {
      summary: bespoke.summary,
      whyCorrect: qData.why_correct || bespoke.whyCorrect,
      distractors: qData.distractor_reasons
        ? Object.entries(qData.distractor_reasons).map(([opt, reason]) => ({ option: opt, reason: String(reason) }))
        : bespoke.distractors,
      maritimeContext: qData.maritime_context || bespoke.maritimeContext,
      ruleOrFormula: qData.rule_or_formula || bespoke.ruleOrFormula,
    };
  }

  // 2. Check if custom admin/database fields exist directly on question_data
  const qData = q.question_data || {};
  if (qData.why_correct) {
    const distList = qData.distractor_reasons
      ? Object.entries(qData.distractor_reasons).map(([opt, reason]) => ({ option: opt, reason: String(reason) }))
      : [];
    return {
      summary: q.explanation || 'Pembahasan soal.',
      whyCorrect: qData.why_correct,
      distractors: distList,
      maritimeContext: qData.maritime_context,
      ruleOrFormula: qData.rule_or_formula,
    };
  }

  // 3. Fallback: Dynamic intelligent generator
  const qText = q.question_text.toLowerCase();
  const cat = q.category;
  const correctAns = String(q.correct_answer || '').trim();
  const options = q.options || q.question_data?.option_labels || [];
  const rawExpl = q.explanation || q.question_data?.explanation || '';

  let customWhyCorrect = rawExpl;
  let customSummary = '';
  let ruleOrFormula = '';
  let maritimeContext = '';

  if (cat === 'grammar') {
    customSummary = `Kaidah tata bahasa: ${rawExpl || 'Struktur kalimat bahasa Inggris untuk layanan tamu.'}`;
    customWhyCorrect = rawExpl
      ? `${rawExpl} Bentuk kata/frasa "${correctAns}" adalah satu-satunya yang memenuhi aturan struktur kalimat ini secara gramatikal.`
      : `Pilihan "${correctAns}" tepat karena sesuai dengan kaidah subjek-predikat, bentuk tenses (waktu), dan preposisi standar bahasa Inggris.`;
    ruleOrFormula = 'Subject + Verb Agreement / Passive Voice / Modal Auxiliary Rule.';
    maritimeContext = 'Kalimat yang tepat membuat instruksi kerja dan percakapan dengan tamu jelas, sopan, dan tidak ambigu.';
  } else if (cat === 'vocabulary') {
    customSummary = `Kosakata perhotelan kapal pesiar: "${correctAns}".`;
    customWhyCorrect = rawExpl || `Istilah "${correctAns}" paling tepat menggambarkan benda, jabatan, atau layanan yang ditanyakan.`;
    maritimeContext = 'Kosakata kerja di departemen hotel kapal pesiar: housekeeping, galley, restoran, bar, dan guest services.';
  } else if (cat === 'time_and_numbers') {
    customSummary = 'Angka, waktu, dan hitungan sehari-hari di kapal.';
    customWhyCorrect = rawExpl || `Hitungan atau pembacaan waktu yang tepat menghasilkan "${correctAns}".`;
    ruleOrFormula = 'Format 24 jam: 7 p.m. = 19:00. Quarter past = lewat 15 menit, half past = lewat 30 menit, quarter to = kurang 15 menit.';
    maritimeContext = 'Dipakai saat mencatat pesanan, menghitung tagihan, membaca jadwal, dan menyebut nomor kabin.';
  } else if (cat === 'reading_comprehension') {
    customSummary = 'Pemahaman teks: memo, pengumuman, menu, dan pesan tamu.';
    customWhyCorrect = rawExpl || `Informasi pada teks bacaan secara eksplisit dan faktual mendukung bahwa "${correctAns}" adalah kesimpulan/jawaban yang paling akurat.`;
    maritimeContext = 'Membaca memo supervisor, pengumuman kapal, menu, dan kartu komentar tamu.';
  } else if (cat === 'listening_comprehension') {
    customSummary = 'Menyimak percakapan dengan tamu dan rekan kerja.';
    customWhyCorrect = rawExpl || `Rekaman menyebutkan dengan jelas informasi "${correctAns}".`;
    maritimeContext = 'Permintaan tamu, arahan supervisor, dan pengumuman di kapal.';
  } else {
    customSummary = 'Bahasa Inggris untuk kru hotel kapal pesiar.';
    customWhyCorrect = rawExpl || `Pilihan "${correctAns}" paling sesuai dengan konteks pertanyaan.`;
  }

  const distractorsList: { option: string; reason: string }[] = [];
  if (options.length > 0) {
    options.forEach((opt: string) => {
      const cleanOpt = String(opt).trim();
      if (cleanOpt.toLowerCase() === correctAns.toLowerCase()) return;

      let reason = '';
      const optLower = cleanOpt.toLowerCase();

      if (cat === 'grammar') {
        if (optLower.endsWith('ing')) {
          reason = `Bentuk Participle / Gerund (-ing) tidak dapat berdiri sendiri tanpa auxiliary verb yang mendahuluinya.`;
        } else if (optLower.endsWith('ed')) {
          reason = `Bentuk Past Tense (-ed) tidak sesuai dengan tenses kalimat atau konteks waktu yang dinyatakan.`;
        } else if (optLower.startsWith('is ') || optLower.startsWith('are ')) {
          reason = `Terdapat ketidaksesuaian jumlah subjek (tunggal/jamak) atau tenses aktif/pasif pada kalimat.`;
        } else {
          reason = `Secara gramatikal, bentuk kata "${cleanOpt}" tidak sesuai dengan pola kalimat ini.`;
        }
      } else if (cat === 'time_and_numbers') {
        reason = `Hitungan yang benar tidak menghasilkan ${cleanOpt}.`;
      } else if (cat === 'vocabulary') {
        reason = `"${cleanOpt}" merujuk pada benda, jabatan, atau layanan lain.`;
      } else if (cat === 'listening_comprehension') {
        reason = `Informasi "${cleanOpt}" tidak diucapkan atau bertentangan dengan isi rekaman.`;
      } else if (cat === 'reading_comprehension') {
        reason = `Pernyataan "${cleanOpt}" tidak didukung oleh fakta yang tertulis di dalam teks bacaan.`;
      } else {
        reason = `Pilihan "${cleanOpt}" tidak memenuhi kriteria dan konteks yang diminta dalam pertanyaan.`;
      }

      distractorsList.push({
        option: cleanOpt,
        reason,
      });
    });
  }

  return {
    summary: customSummary,
    whyCorrect: customWhyCorrect,
    distractors: distractorsList,
    maritimeContext,
    ruleOrFormula,
  };
}
