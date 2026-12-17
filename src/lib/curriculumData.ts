import { CPReference, ClassRoom, Student } from '../types';

export const INITIAL_CLASSES: ClassRoom[] = [];

export const INITIAL_STUDENTS: Student[] = [];

export const SUBJECT_LIST = [
  'Bahasa Indonesia',
  'Matematika',
  'Ilmu Pengetahuan Alam (IPA)',
  'Ilmu Pengetahuan Sosial (IPS)',
  'Bahasa Inggris',
  'Pendidikan Pancasila / PPKn',
  'Informatika',
  'Fisika',
  'Biologi',
  'Kimia',
  'Sejarah',
  'Geografi',
  'Ekonomi',
  'Sosiologi',
  'Pendidikan Agama Islam & Budi Pekerti',
  'Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)',
  'Seni Budaya & Prakarya',
  'Bimbingan Konseling (BK)',
];

export const LEVEL_PHASES = {
  SD: [
    { phase: 'Fase A', grades: 'Kelas 1 - 2' },
    { phase: 'Fase B', grades: 'Kelas 3 - 4' },
    { phase: 'Fase C', grades: 'Kelas 5 - 6' },
  ],
  SMP: [
    { phase: 'Fase D', grades: 'Kelas 7 - 9' },
  ],
  SMA: [
    { phase: 'Fase E', grades: 'Kelas 10' },
    { phase: 'Fase F', grades: 'Kelas 11 - 12' },
  ],
};

export const INITIAL_CP_REFERENCES: CPReference[] = [
  {
    id: 'cp-sma-e-indo',
    title: 'CP Bahasa Indonesia SMA Fase E (Capaian Pembelajaran No. 020 Tahun 2026)',
    level: 'SMA',
    phase: 'Fase E',
    subject: 'Bahasa Indonesia',
    curriculumVersion: 'Kurikulum Berbasis Deep Learning (BSKAP 020/2026)',
    uploadedAt: '2026-08-20 09:30',
    uploadedBy: 'aspianmadimu22@guru.sma.belajar.id',
    fileName: 'CP_Bahasa_Indonesia_Fase_E_2024.pdf',
    aiAnalysisSummary: 'Fokus pada kemampuan peserta didik dalam mengevaluasi informasi berupa gagasan, pikiran, pandangan, arahan atau pesan dari berbagai jenis teks (deskripsi, laporan, narasi, eksposisi, dan diskusi) secara kritis dan kreatif dengan kerangka Deep Learning (Mindful, Meaningful, Joyful).',
    elements: [
      {
        name: 'Menyimak',
        description: 'Peserta didik mampu mengevaluasi dan mengkreasi informasi berupa gagasan, pikiran, perasaan, pandangan, arahan atau pesan yang akurat dari menyimak berbagai jenis teks.',
        competencies: ['Mengevaluasi akurasi fakta', 'Menganalisis bias informasi', 'Mengkreasi tanggapan kritis'],
        essentialMaterials: ['Teks Laporan Hasil Observasi', 'Teks Anekdot Kritis', 'Teks Negosiasi Berkeadilan'],
      },
      {
        name: 'Membaca dan Memirsa',
        description: 'Peserta didik mampu mengevaluasi informasi dengan mengidentifikasi kaidah logika berpikir serta mengapresiasi nilai estetis karya sastra.',
        competencies: ['Membandingkan isi teks', 'Menilai validitas referensi', 'Menginterpretasi makna tersirat'],
        essentialMaterials: ['Teks Eksposisi Analitis', 'Resensi Karya Sastra / Hikayat', 'Infografis & Visual Data'],
      },
      {
        name: 'Berbicara dan Mempresentasikan',
        description: 'Peserta didik mampu mengolah dan menyajikan gagasan, pikiran, pandangan, atau pesan untuk tujuan pengajuan usul, perumusan masalah, dan solusi secara lisan.',
        competencies: ['Menyampaikan presentasi persuasif', 'Berdebat santun & logis', 'Melakukan negosiasi kolaboratif'],
        essentialMaterials: ['Teknik Debat Parlementer', 'Pidato Persuasif', 'Podcast Pembelajaran Kreatif'],
      },
      {
        name: 'Menulis',
        description: 'Peserta didik mampu menulis gagasan, pikiran, pandangan, arahan tertulis untuk berbagai tujuan secara logis, kritis, dan kreatif.',
        competencies: ['Menyusun teks berbasis riset mini', 'Mengembangkan cerpen berbasis kearifan lokal', 'Menyusun artikel opini publik'],
        essentialMaterials: ['Kaidah EYD V & Tata Bahasa Baku', 'Struktur Karya Ilmiah Populer', 'Menulis Puisi & Cerpen Reflektif'],
      },
    ],
  },
  {
    id: 'cp-sma-e-mat',
    title: 'CP Matematika SMA Fase E (Terbaru - Deep Learning Framework)',
    level: 'SMA',
    phase: 'Fase E',
    subject: 'Matematika',
    curriculumVersion: 'Kurikulum Berbasis Deep Learning (BSKAP 020/2026)',
    uploadedAt: '2026-08-19 14:15',
    uploadedBy: 'aspianmadimu22@guru.sma.belajar.id',
    fileName: 'CP_Matematika_Fase_E.docx',
    aiAnalysisSummary: 'Menekankan penalaran matematis, pemodelan masalah kontekstual nyata, eksponen & logaritma, barisan-deret, trigonometri segitiga siku-siku, vektor, serta statistika dan peluang menggunakan strategi pemahaman konsep mendalam.',
    elements: [
      {
        name: 'Bilangan & Aljabar',
        description: 'Mampu menggeneralisasi sifat-sifat bilangan berpangkat (eksponen) dan logaritma serta menggunakannya dalam menyelesaikan masalah pemodelan.',
        competencies: ['Menggeneralisasi eksponen', 'Menyelesaikan SPLTV', 'Memodelkan sistem pertidaksamaan linear'],
        essentialMaterials: ['Eksponen & Logaritma', 'Barisan & Deret Aritmetika/Geometri', 'SPLTV Kontekstual'],
      },
      {
        name: 'Geometri & Trigonometri',
        description: 'Menyelesaikan masalah yang berkaitan dengan perbandingan trigonometri pada segitiga siku-siku.',
        competencies: ['Menghitung sinus, cosinus, tangen', 'Mengukur tinggi/jarak objek tak langsung'],
        essentialMaterials: ['Trigonometri Dasar Segitiga Siku-siku', 'Klinometer & Pengukuran Lapangan'],
      },
      {
        name: 'Analisis Data dan Peluang',
        description: 'Mampu menampilkan dan menginterpretasi data menggunakan diagram pencar, box plot, serta mengevaluasi laporan berbasis data.',
        competencies: ['Membuat diagram pencar', 'Menghitung ukuran pemusatan data kelompok', 'Menghitung peluang majemuk'],
        essentialMaterials: ['Statistika Deskriptif', 'Diagram Pencar & Regresi Linear Sederhana', 'Peluang Kejadian Saling Lepas & Bebas'],
      },
    ],
  },
  {
    id: 'cp-smp-d-ipa',
    title: 'CP IPA SMP Fase D (Deep Learning & Etnosains Terpadu)',
    level: 'SMP',
    phase: 'Fase D',
    subject: 'Ilmu Pengetahuan Alam (IPA)',
    curriculumVersion: 'Kurikulum Berbasis Deep Learning (BSKAP 020/2026)',
    uploadedAt: '2026-08-18 11:20',
    uploadedBy: 'admin',
    fileName: 'CP_IPA_SMP_Fase_D.pdf',
    aiAnalysisSummary: 'Memahami hakikat sains, pengukuran, klasifikasi makhluk hidup, zat & perubahannya, suhu kalor, gerak gaya, sistem organ tubuh manusia, bumi antariksa, serta isu lingkungan hidup secara hands-on.',
    elements: [
      {
        name: 'Pemahaman IPA',
        description: 'Peserta didik memahami proses sains dan konsep esensial IPA tentang zat, energi, makhluk hidup, bumi dan antariksa.',
        competencies: ['Menganalisis interaksi ekosistem', 'Menjelaskan transformasi energi', 'Mengidentifikasi sistem peredaran darah'],
        essentialMaterials: ['Hakikat Sains & Metode Ilmiah', 'Zat & Perubahannya', 'Sistem Organ Manusia', 'Teknologi Ramah Lingkungan'],
      },
      {
        name: 'Keterampilan Proses',
        description: 'Mengamati, mempertanyakan, merencanakan penyelidikan, memproses data, mengevaluasi, dan mengomunikasikan hasil.',
        competencies: ['Merancang eksperimen sederhana', 'Mencatat data kuantitatif', 'Menyimpulkan bukti empiris'],
        essentialMaterials: ['Praktikum Uji Makanan', 'Praktikum Larutan Asam Basa', 'Pembuatan Kompos & Biopori'],
      },
    ],
  },
  {
    id: 'cp-sd-b-indo',
    title: 'CP Bahasa Indonesia SD Fase B (Kelas 3-4 Deep Learning)',
    level: 'SD',
    phase: 'Fase B',
    subject: 'Bahasa Indonesia',
    curriculumVersion: 'Kurikulum Berbasis Deep Learning (BSKAP 020/2026)',
    uploadedAt: '2026-08-17 08:45',
    uploadedBy: 'admin',
    fileName: 'CP_SD_Fase_B_2024.pdf',
    aiAnalysisSummary: 'Membangun literasi dasar yang bermakna, kemampuan membaca lancar dan memahami ide pokok, berbicara santun, serta menulis paragraf deskripsi dan narasi sederhana secara ceria.',
    elements: [
      {
        name: 'Menyimak & Membaca',
        description: 'Mampu memahami pesan lisan teks dongeng, cerita rakyat, dan petunjuk visual.',
        competencies: ['Menemukan ide pokok cerita', 'Menjelaskan karakter tokoh', 'Menjawab pertanyaan 5W1H'],
        essentialMaterials: ['Cerita Fabel & Karakter', 'Teks Petunjuk Pembuatan Prakarya', 'Kosakata Baru Kamus Cilik'],
      },
      {
        name: 'Berbicara & Menulis',
        description: 'Mampu berbicara santun di depan kelas dan menulis kalimat efektif dengan tanda baca yang tepat.',
        competencies: ['Menceritakan kembali pengalaman', 'Menulis paragraf deskriptif 4-5 kalimat', 'Menggunakan huruf kapital & titik'],
        essentialMaterials: ['Bercerita Pengalaman Liburan', 'Menulis Surat untuk Sahabat', 'Puisi Anak Berima Indah'],
      },
    ],
  },
];

export const CP_REFERENCES = INITIAL_CP_REFERENCES;

export type DeepLearningTPStage = 'pemahaman' | 'aplikasi' | 'refleksi';

export interface DeepLearningTPContext {
  phase?: string;
  cpExcerpt?: string;
  competencyHint?: string;
}

export interface DeepLearningTPCriteriaCheck {
  hasCPAndTwoComponents: boolean;
  hasMeasurableKKO: boolean;
  detectedKKOs: string[];
  stage: DeepLearningTPStage;
  stageLabel: string;
  hasDeepLearningExperience: boolean;
  pillars: Array<'Mindful' | 'Meaningful' | 'Joyful'>;
  hasAuthenticAssessment: boolean;
  recommendedAssessments: string[];
  isATPReady: boolean;
  score: number;
  missingReasons: string[];
}

const MEASURABLE_KKO_LIST = [
  'mengidentifikasi', 'menjelaskan', 'mengklasifikasikan', 'mendeskripsikan', 'membandingkan',
  'mengelompokkan', 'menafsirkan', 'menyimpulkan', 'menerapkan', 'menggunakan', 'memodelkan',
  'memecahkan', 'mempraktikkan', 'mengoperasikan', 'mendemonstrasikan', 'menghitung',
  'menganalisis', 'menguraikan', 'menyelidiki', 'menguji', 'membuktikan', 'mengaitkan',
  'mengevaluasi', 'menilai', 'mengkritisi', 'memvalidasi', 'merefleksikan', 'menyikapi',
  'merancang', 'menciptakan', 'mengkreasikan', 'menyusun', 'memproduksi', 'menghasilkan',
  'mengembangkan', 'mempresentasikan', 'mengomunikasikan', 'menyajikan', 'menggeneralisasi',
  'melafalkan', 'menyimak', 'membaca', 'menulis', 'berbicara', 'berinteraksi', 'menyunting',
  'mengeksplorasi', 'mengamati', 'menginternalisasi', 'membiasakan', 'mengadvokasi', 'mengintegrasikan',
];

const NON_OPERATIONAL_ALONE_PATTERNS = [
  /\bmampu memahami\b(?!.*\b(dan|serta)\s+(menjelaskan|mengidentifikasi|menganalisis|menerapkan|merancang|mengevaluasi|merefleksikan|menyajikan|memecahkan|mempraktikkan|menulis|berbicara|membaca)\b)/i,
  /\bmampu mengetahui\b(?!.*\b(dan|serta)\s+(mengidentifikasi|menjelaskan|menganalisis|menerapkan|menyajikan)\b)/i,
  /\bmampu mengerti\b/i,
];

const DEEP_LEARNING_CONTEXT_KEYWORDS = [
  'nyata', 'sehari-hari', 'kontekstual', 'kehidupan', 'kritis', 'kolaboratif', 'gotong royong',
  'refleksi', 'merefleksikan', 'bermakna', 'mindful', 'meaningful', 'joyful', 'kesadaran',
  'etika', 'nilai', 'karakter', 'tanggung jawab', 'toleransi', 'peduli', 'mandiri', 'kreatif',
  'lingkungan', 'masyarakat', 'solusi', 'lintas budaya', 'budaya', 'santun', 'percaya diri',
];

const AUTHENTIC_ASSESSMENT_KEYWORDS = [
  'proyek', 'studi kasus', 'portofolio', 'observasi', 'refleksi', 'unjuk kerja', 'praktik',
  'presentasi', 'karya', 'laporan', 'simulasi', 'role play', 'eksperimen', 'penyelidikan',
  'jurnal', 'produk', 'prototipe', 'pameran', 'wawancara', 'komunikasi', 'dialog',
];

export const evaluateDeepLearningTP = (
  tpText: string = '',
  materialTitle: string = '',
  tpIndex: number = 0
): DeepLearningTPCriteriaCheck => {
  const text = (tpText || '').trim();
  const lower = text.toLowerCase();
  const cleanMat = (materialTitle || '').replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim().toLowerCase();

  // 1. KKO Terukur (Bloom / SOLO)
  const detectedKKOs = MEASURABLE_KKO_LIST.filter((kko) => lower.includes(kko));
  const usesWeakStandaloneVerb = NON_OPERATIONAL_ALONE_PATTERNS.some((rx) => rx.test(lower));
  const hasMeasurableKKO = detectedKKOs.length > 0 && !usesWeakStandaloneVerb;

  // Determine stage based on KKO & position in ATP sequence
  let stage: DeepLearningTPStage = tpIndex === 0 ? 'pemahaman' : tpIndex === 1 ? 'aplikasi' : 'refleksi';
  if (
    detectedKKOs.some((k) =>
      ['mengevaluasi', 'merefleksikan', 'menciptakan', 'mengkreasikan', 'merancang', 'menggeneralisasi', 'mengadvokasi'].includes(k)
    )
  ) {
    stage = 'refleksi';
  } else if (
    detectedKKOs.some((k) =>
      ['menerapkan', 'menganalisis', 'memecahkan', 'mempraktikkan', 'menyelidiki', 'membuktikan', 'memodelkan', 'menguji', 'menyusun', 'memproduksi', 'mempresentasikan'].includes(k)
    )
  ) {
    stage = 'aplikasi';
  } else if (
    detectedKKOs.some((k) =>
      ['mengidentifikasi', 'menjelaskan', 'mendeskripsikan', 'mengklasifikasikan', 'mengamati'].includes(k)
    )
  ) {
    stage = 'pemahaman';
  }

  const stageLabel =
    stage === 'pemahaman'
      ? 'Tahap 1: Pemahaman (SOLO Multistruktural · C2–C3)'
      : stage === 'aplikasi'
      ? 'Tahap 2: Aplikasi & Kolaborasi (SOLO Relasional · C3–C4)'
      : 'Tahap 3: Refleksi & Kreasi (SOLO Extended Abstract · C5–C6)';

  // 2. Berbasis CP & 2 komponen inti (Kompetensi + Lingkup Materi)
  const topicWords = cleanMat
    .split(/[\s,\/\-&]+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 4);
  const mentionsMaterial =
    !cleanMat ||
    lower.includes(cleanMat.slice(0, Math.min(10, cleanMat.length))) ||
    topicWords.some((w) => lower.includes(w));
  const hasCompetencyComponent = detectedKKOs.length > 0 || lower.includes('mampu');
  const hasCPAndTwoComponents = hasCompetencyComponent && mentionsMaterial && text.length >= 35;

  // 3. Pengalaman belajar mendalam (Mindful, Meaningful, Joyful)
  const matchedDeepCount = DEEP_LEARNING_CONTEXT_KEYWORDS.filter((kw) => lower.includes(kw)).length;
  const pillars: Array<'Mindful' | 'Meaningful' | 'Joyful'> = [];
  if (/(refleksi|kesadaran|etika|nilai|karakter|bijak|teliti|sadar|jujur|toleransi|tanggung jawab|mindful)/i.test(lower)) {
    pillars.push('Mindful');
  }
  if (/(nyata|konteks|sehari-hari|kehidupan|masalah|kritis|studi kasus|masyarakat|lingkungan|bermakna|meaningful)/i.test(lower)) {
    pillars.push('Meaningful');
  }
  if (/(kolabora|gotong royong|proyek|karya|kreatif|presentasi|role play|apresiasi|eksplorasi|percaya diri|joyful)/i.test(lower)) {
    pillars.push('Joyful');
  }
  if (pillars.length === 0 && matchedDeepCount > 0) {
    pillars.push('Meaningful');
  }
  const hasDeepLearningExperience = pillars.length >= 2 || matchedDeepCount >= 2;

  // 4. Selaras asesmen autentik (proyek, studi kasus, portofolio, observasi, refleksi)
  const matchedAssessments: string[] = [];
  if (/proyek|prototipe/i.test(lower)) matchedAssessments.push('Proyek');
  if (/studi kasus|pemecahan masalah|persoalan nyata|permasalahan kontekstual/i.test(lower)) matchedAssessments.push('Studi Kasus');
  if (/portofolio|laporan|teks tertulis|karangan|produk|karya|peta konsep/i.test(lower)) matchedAssessments.push('Portofolio');
  if (/observasi|penyelidikan|eksperimen|praktik|unjuk kerja|presentasi|dialog|berbicara/i.test(lower)) matchedAssessments.push('Observasi Kinerja');
  if (/refleksi|merefleksikan|jurnal|evaluasi/i.test(lower)) matchedAssessments.push('Jurnal Refleksi');

  const hasAuthKw = AUTHENTIC_ASSESSMENT_KEYWORDS.some((kw) => lower.includes(kw));
  const hasAuthenticAssessment = matchedAssessments.length > 0 || hasAuthKw;
  const recommendedAssessments =
    matchedAssessments.length > 0
      ? matchedAssessments
      : stage === 'pemahaman'
      ? ['Observasi', 'Peta Konsep / Portofolio']
      : stage === 'aplikasi'
      ? ['Studi Kasus', 'Unjuk Kerja Kolaboratif']
      : ['Proyek', 'Portofolio & Jurnal Refleksi'];

  // 5. Siap dirangkai menjadi ATP runtut
  const isATPReady = hasCPAndTwoComponents && hasMeasurableKKO && text.length >= 45;

  const missingReasons: string[] = [];
  if (!hasCPAndTwoComponents) {
    missingReasons.push('Lengkapi dua komponen inti CP (kompetensi + lingkup materi pokok).');
  }
  if (!hasMeasurableKKO) {
    missingReasons.push('Gunakan KKO terukur Bloom/SOLO (mis. mengidentifikasi, menganalisis, merancang, mengevaluasi), hindari hanya kata "memahami".');
  }
  if (!hasDeepLearningExperience) {
    missingReasons.push('Tambahkan konteks nyata, berpikir kritis, kolaborasi, atau refleksi nilai (Mindful, Meaningful, Joyful).');
  }
  if (!hasAuthenticAssessment) {
    missingReasons.push('Arahkan pada bukti asesmen autentik (proyek, studi kasus, portofolio, observasi, atau refleksi).');
  }
  if (!isATPReady) {
    missingReasons.push('Pastikan rumusan jelas dan terukur agar siap dirangkai dalam alur ATP (dasar ke kompleks).');
  }

  const score =
    (hasCPAndTwoComponents ? 1 : 0) +
    (hasMeasurableKKO ? 1 : 0) +
    (hasDeepLearningExperience ? 1 : 0) +
    (hasAuthenticAssessment ? 1 : 0) +
    (isATPReady ? 1 : 0);

  return {
    hasCPAndTwoComponents,
    hasMeasurableKKO,
    detectedKKOs,
    stage,
    stageLabel,
    hasDeepLearningExperience,
    pillars,
    hasAuthenticAssessment,
    recommendedAssessments,
    isATPReady,
    score,
    missingReasons,
  };
};

export const getDefaultTPText = (
  tpNumber: number,
  topicTitle: string = '',
  subjectName: string = '',
  cpContext?: DeepLearningTPContext
): string => {
  const cleanTopic =
    topicTitle?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() ||
    subjectName ||
    'materi pokok';

  const phaseTag = cpContext?.phase ? ` (${cpContext.phase})` : '';

  // 6C Progressive sequencing mapping across 5 distinct TP slots to guarantee zero duplication:
  // Slot 0: Character & Critical Thinking (Pemahaman Dasar)
  // Slot 1: Collaboration & Communication (Aplikasi Kontekstual)
  // Slot 2: Creativity & Proyek (Kreasi Nyata)
  // Slot 3: Citizenship & Kolaborasi Sosial (Refleksi Masyarakat)
  // Slot 4+: Refleksi Mendalam & Evaluasi (Extended Abstract)
  const slotIndex = Math.max(0, (tpNumber || 1) - 1) % 5;

  switch (slotIndex) {
    case 0:
      return `Peserta didik mampu mengidentifikasi, menjelaskan, dan mengaitkan konsep esensial ${cleanTopic}${phaseTag} dengan konteks kehidupan nyata secara kritis dan berkarakter (Character & Critical Thinking) melalui observasi serta peta konsep bermakna (Meaningful).`;
    case 1:
      return `Peserta didik mampu menganalisis keterkaitan antarvariabel dan mengomunikasikan prinsip ${cleanTopic} untuk memecahkan studi kasus kontekstual secara kolaboratif (Collaboration & Communication) melalui unjuk kerja berpasangan atau diskusi kelompok (Joyful).`;
    case 2:
      return `Peserta didik mampu merancang penyelidikan, menyusun portofolio, dan mengkreasikan proyek pemecahan masalah nyata terkait ${cleanTopic} secara kreatif (Creativity) sebagai bukti unjuk kerja autentik.`;
    case 3:
      return `Peserta didik mampu mengevaluasi penerapan konsep ${cleanTopic} terhadap nilai kemasyarakatan dan kewargaan secara bijak (Citizenship) melalui simulasi atau aksi nyata kolaboratif (Joyful).`;
    default:
      return `Peserta didik mampu merefleksikan proses berpikir, mengevaluasi hasil karya, dan menyusun jurnal refleksi mendalam mengenai penguasaan ${cleanTopic} dalam kerangka sadar penuh (Mindful & Self-Regulated Learning).`;
  }
};

export const parseTPList = (
  tpName: string = '',
  targetCount: number = 1,
  topicTitle: string = '',
  subjectName: string = '',
  cpContext?: DeepLearningTPContext
): string[] => {
  const desiredCount = Math.max(1, targetCount || 1);
  let rawItems: string[] = [];

  if (tpName && tpName.trim()) {
    const rawLines = tpName
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);

    if (rawLines.length > 1) {
      rawItems = rawLines
        .map((line) =>
          line
            .replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/i, '')
            .trim()
        )
        .filter(Boolean);
    } else {
      const multiMatch = tpName
        .split(/(?:^|\s+)(?:\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.\d+[\.\d]*[:\s]+)/i)
        .map((s) => s.trim())
        .filter(Boolean);

      if (multiMatch.length > 1) {
        rawItems = multiMatch;
      } else {
        const clean = tpName
          .replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/i, '')
          .trim();
        rawItems = clean ? [clean] : [];
      }
    }
  }

  // Deduplicate and filter out near-identical duplicate TPs (Syarat #7: Tidak Dobel/Berulang)
  const uniqueItems: string[] = [];
  const seenSignatures = new Set<string>();

  rawItems.forEach((item) => {
    const norm = item.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 45);
    if (norm.length > 8 && seenSignatures.has(norm)) {
      return; // Skip exact or near duplicate
    }
    seenSignatures.add(norm);
    uniqueItems.push(item);
  });

  // Ensure we have exactly desiredCount unique items, filled via 6C sequence without duplicates
  const finalResult: string[] = [];
  for (let i = 0; i < desiredCount; i++) {
    if (i < uniqueItems.length && uniqueItems[i].length >= 25) {
      finalResult.push(uniqueItems[i]);
    } else {
      let candidate = getDefaultTPText(i + 1, topicTitle, subjectName, cpContext);
      let attempt = 0;
      while (
        finalResult.some(
          (existing) =>
            existing.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40) ===
            candidate.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40)
        ) &&
        attempt < 5
      ) {
        attempt++;
        candidate = getDefaultTPText(i + 1 + attempt * 7, topicTitle, subjectName, cpContext);
      }
      finalResult.push(candidate);
    }
  }

  return finalResult;
};

export const generateAutoTPForMaterial = (
  materialTitle: string,
  subjectName: string,
  _grade: number = 10,
  count: number = 1,
  cpContext?: DeepLearningTPContext
): string => {
  const cleanTopic = materialTitle?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || subjectName || 'materi pokok';
  const targetCount = Math.max(1, count);
  const tps = parseTPList('', targetCount, cleanTopic, subjectName, cpContext);
  return targetCount === 1 ? tps[0] : tps.map((t, idx) => `${idx + 1}. ${t}`).join('\n');
};

/**
 * Memisahkan string materi menjadi dua bagian terpisah: BAB dan Lingkup Materi.
 * Jika `explicitBabTitle` sudah didefinisikan (hasil pemisahan/edit manual), nilai tersebut dipertahankan apa adanya.
 */
export const splitBabAndLingkupMateri = (
  rawMaterial?: string,
  explicitBabTitle?: string,
  fallbackBabNumber: number = 1
): { babTitle: string; lingkupMateri: string } => {
  const defaultBab = `Bab ${fallbackBabNumber}`;
  const raw = (rawMaterial || '').trim();

  if (explicitBabTitle !== undefined) {
    return {
      babTitle: explicitBabTitle.trim() || defaultBab,
      lingkupMateri: raw,
    };
  }

  if (!raw) {
    return { babTitle: defaultBab, lingkupMateri: '' };
  }

  // Pola 1: Diawali "Bab X : ..." / "BAB X - ..." / "Unit X: ..." / "Tema X: ..."
  const babPrefixMatch = raw.match(/^(?:bab|unit|tema|topik)\s*(\d+|[ivx]+)\s*[:.\-–—]\s*(.+)$/i);
  if (babPrefixMatch) {
    const babNumToken = babPrefixMatch[1].trim();
    const afterPrefix = babPrefixMatch[2].trim();

    const colonIdx = afterPrefix.indexOf(':');
    const emDashIdx = afterPrefix.indexOf(' — ');
    if (colonIdx > 2 && colonIdx < 65 && afterPrefix.slice(colonIdx + 1).trim().length > 0) {
      return {
        babTitle: `Bab ${babNumToken}: ${afterPrefix.slice(0, colonIdx).trim()}`,
        lingkupMateri: afterPrefix.slice(colonIdx + 1).trim(),
      };
    }
    if (emDashIdx > 2 && emDashIdx < 65 && afterPrefix.slice(emDashIdx + 3).trim().length > 0) {
      return {
        babTitle: `Bab ${babNumToken}: ${afterPrefix.slice(0, emDashIdx).trim()}`,
        lingkupMateri: afterPrefix.slice(emDashIdx + 3).trim(),
      };
    }

    return {
      babTitle: `Bab ${babNumToken}`,
      lingkupMateri: afterPrefix,
    };
  }

  // Pola 2: "Judul Bab: Rincian Lingkup Materi"
  const colonIdx = raw.indexOf(':');
  if (colonIdx > 2 && colonIdx < 65 && raw.slice(colonIdx + 1).trim().length > 0) {
    return {
      babTitle: `Bab ${fallbackBabNumber}: ${raw.slice(0, colonIdx).trim()}`,
      lingkupMateri: raw.slice(colonIdx + 1).trim(),
    };
  }

  // Pola 3: "Judul Bab — Rincian Lingkup Materi"
  const emDashIdx = raw.indexOf(' — ');
  if (emDashIdx > 2 && emDashIdx < 65 && raw.slice(emDashIdx + 3).trim().length > 0) {
    return {
      babTitle: `Bab ${fallbackBabNumber}: ${raw.slice(0, emDashIdx).trim()}`,
      lingkupMateri: raw.slice(emDashIdx + 3).trim(),
    };
  }

  return {
    babTitle: defaultBab,
    lingkupMateri: raw,
  };
};

export const countTPsInText = (tpText: string = ''): number => {
  if (!tpText || !tpText.trim()) return 1;
  const lines = tpText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length > 1) {
    const numberedLines = lines.filter((l) => /^(\d+[\.\)\-:]|\[TP\.[^\]]+\])/i.test(l));
    return Math.max(1, numberedLines.length > 0 ? numberedLines.length : lines.length);
  }
  const multiMatch = tpText.split(/(?:^|\s+)(?:\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.\d+[\.\d]*[:\s]+)/i).filter(Boolean);
  return Math.max(1, multiMatch.length);
};

export const upgradeTPToDeepLearningStandard = (
  tpText: string = '',
  tpNumber: number = 1,
  topicTitle: string = '',
  subjectName: string = '',
  cpContext?: DeepLearningTPContext
): string => {
  const trimmed = (tpText || '').trim();
  if (!trimmed || trimmed.length < 30 || /^(peserta didik mampu\s*)?memahami$/i.test(trimmed)) {
    return getDefaultTPText(tpNumber, topicTitle, subjectName, cpContext);
  }
  const evaluation = evaluateDeepLearningTP(trimmed, topicTitle, tpNumber - 1);
  if (evaluation.score >= 4 && evaluation.isATPReady) {
    return trimmed;
  }
  const cleanTopic = topicTitle || subjectName || 'materi pokok';
  if (!evaluation.hasMeasurableKKO) {
    return `Peserta didik mampu menganalisis, mengaplikasikan, dan merefleksikan konsep ${cleanTopic} secara kritis dan bermakna (Deep Learning Mindful & Meaningful) melalui ${evaluation.recommendedAssessments[0] || 'studi kasus'}.`;
  }
  return trimmed;
};


