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
  const subLower = (subjectName || '').toLowerCase();
  const topLower = (topicTitle || '').toLowerCase();
  const isGerman = subLower.includes('jerman') || subLower.includes('deutsch') || subLower.includes('german') || topLower.includes('jerman') || topLower.includes('deutsch');
  const isArabic = subLower.includes('arab') || topLower.includes('arab');
  const isJapanese = subLower.includes('jepang') || subLower.includes('nihongo') || topLower.includes('jepang');
  const isMandarin = subLower.includes('mandarin') || subLower.includes('tionghoa') || subLower.includes('chinese') || topLower.includes('mandarin');
  const isFrench = subLower.includes('perancis') || subLower.includes('prancis') || subLower.includes('french') || topLower.includes('perancis') || topLower.includes('prancis');
  const isEnglish = subLower.includes('inggris') || subLower.includes('english') || topLower.includes('inggris') || topLower.includes('english');
  const isForeignLanguage = isGerman || isArabic || isJapanese || isMandarin || isFrench || isEnglish;
  const isLanguage = isForeignLanguage || subLower.includes('bahasa') || subLower.includes('indonesia') || subLower.includes('sastra') || subLower.includes('linguistik') || topLower.includes('bahasa');
  const isMath = subLower.includes('matematika') || subLower.includes('aljabar') || subLower.includes('geometri') || subLower.includes('kalkulus') || subLower.includes('statistika');
  const isScience = subLower.includes('fisika') || subLower.includes('kimia') || subLower.includes('biologi') || subLower.includes('ipa') || subLower.includes('sains');
  const isSocial = subLower.includes('sejarah') || subLower.includes('geografi') || subLower.includes('ekonomi') || subLower.includes('sosiologi') || subLower.includes('ips') || subLower.includes('pancasila') || subLower.includes('ppkn');
  const isTech = subLower.includes('informatika') || subLower.includes('komputer') || subLower.includes('tik') || subLower.includes('rekayasa') || subLower.includes('koding');
  const isArt = subLower.includes('seni') || subLower.includes('budaya') || subLower.includes('rupa') || subLower.includes('musik') || subLower.includes('tari') || subLower.includes('teater');
  const isReligion = subLower.includes('agama') || subLower.includes('budi pekerti') || subLower.includes('islam') || subLower.includes('kristen') || subLower.includes('katolik');
  const isSport = subLower.includes('pjok') || subLower.includes('jasmani') || subLower.includes('olahraga') || subLower.includes('kesehatan');
  const isVocational = subLower.includes('prakarya') || subLower.includes('kewirausahaan') || subLower.includes('pkwu') || subLower.includes('kejuruan');

  // Specialized German Language (Bahasa Jerman) Objectives
  if (isGerman) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi kosakata kunci, melafalkan ujaran (Aussprache), dan menjelaskan ungkapan komunikatif lisan (Hören) pada materi ${cleanTopic}${phaseTag} dalam situasi kehidupan nyata melalui observasi dialog secara percaya diri (Meaningful).`;
      case 2:
        return `Peserta didik mampu menganalisis ide pokok, informasi tersurat-tersirat, serta menerapkan kaidah tata bahasa (Grammatik) pada teks interaksional (Lesen) materi ${cleanTopic} melalui studi kasus terstruktur secara teliti dan kritis (Mindful).`;
      case 3:
        return `Peserta didik mampu mendemonstrasikan interaksi lisan (Sprechen) dalam simulasi percakapan kolaboratif dan menyusun teks tertulis (Schreiben) terkait ${cleanTopic} sebagai portofolio karya komunikasi yang santun (Joyful).`;
      case 4:
        return `Peserta didik mampu mengevaluasi wawasan lintas budaya (Interkulturelle Kompetenz), merefleksikan nilai toleransi, serta menyajikan proyek role play/media kreatif berbahasa Jerman terkait ${cleanTopic} (Mindful & Joyful).`;
      default:
        return `Peserta didik mampu mengkreasikan produk komunikasi kolaboratif berbasis studi kasus kehidupan nyata dan merefleksikan kemahiran literasi bahasa Jerman pada materi ${cleanTopic} melalui portofolio proyek.`;
    }
  }

  // Specialized Arabic Language (Bahasa Arab) Objectives
  if (isArabic) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi mufrodat baru, menyimak (Istima'), dan menjelaskan pesan tuturan lisan seputar materi ${cleanTopic}${phaseTag} dalam konteks keseharian melalui observasi terarah secara penuh kesadaran (Mindful).`;
      case 2:
        return `Peserta didik mampu menganalisis teks bacaan (Qira'ah) sesuai kaidah tarkib dan mempraktikkan hiwar/dialog komunikatif (Kalam) terkait materi ${cleanTopic} secara kolaboratif melalui unjuk kerja berpasangan (Joyful).`;
      case 3:
        return `Peserta didik mampu menyusun paragraf/karya tertulis (Kitabah) dan menyajikan proyek komunikasi kontekstual terkait materi ${cleanTopic} sebagai bukti portofolio secara teliti dan santun (Meaningful).`;
      default:
        return `Peserta didik mampu mengevaluasi penerapan kaidah berbahasa Arab dan merefleksikan nilai keilmuan serta adab komunikasi dalam proyek bermakna pada materi ${cleanTopic}.`;
    }
  }

  // General Foreign Language Objectives
  if (isForeignLanguage) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi kosakata, melafalkan ujaran, dan menjelaskan pesan komunikatif lisan terkait materi ${cleanTopic}${phaseTag} dalam konteks kehidupan sehari-hari melalui observasi aktif secara percaya diri.`;
      case 2:
        return `Peserta didik mampu menganalisis struktur kalimat dan pola tata bahasa serta menerapkan ungkapan komunikatif pada studi kasus teks/dialog materi ${cleanTopic} secara kritis dan kolaboratif.`;
      case 3:
        return `Peserta didik mampu merancang dan mempresentasikan karya tulis maupun percakapan kontekstual terkait materi ${cleanTopic} melalui proyek portofolio komunikasi yang kreatif dan santun (Joyful).`;
      default:
        return `Peserta didik mampu mengevaluasi pemahaman lintas budaya dan merefleksikan pengalaman komunikasi bermakna seputar materi ${cleanTopic} melalui jurnal refleksi dan unjuk kerja.`;
    }
  }

  if (isMath) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi konsep esensial, menjelaskan sifat-sifat matematis, dan merepresentasikan simbol pada materi ${cleanTopic}${phaseTag} dalam konteks kehidupan nyata melalui observasi dan peta konsep (Meaningful).`;
      case 2:
        return `Peserta didik mampu memodelkan hubungan variabel serta menerapkan prinsip ${cleanTopic} untuk memecahkan studi kasus kontekstual secara bernalar kritis dan kolaboratif melalui unjuk kerja pemecahan masalah.`;
      case 3:
        return `Peserta didik mampu membuktikan kebenaran prosedur penyelesaian, merancang proyek pemodelan matematis ${cleanTopic}, dan menyajikan laporan portofolio secara kreatif serta penuh ketelitian (Joyful & Mindful).`;
      default:
        return `Peserta didik mampu mengevaluasi strategi penyelesaian masalah kompleks dan merefleksikan manfaat konsep ${cleanTopic} dalam kehidupan sehari-hari melalui jurnal refleksi dan portofolio proyek.`;
    }
  }

  if (isLanguage) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi gagasan pokok, menganalisis struktur teks dan kaidah kebahasaan materi ${cleanTopic}${phaseTag} dalam konteks kehidupan nyata melalui observasi bacaan secara kritis (Meaningful).`;
      case 2:
        return `Peserta didik mampu menyusun, menyunting, dan menyajikan karya teks lisan maupun tertulis terkait ${cleanTopic} secara kolaboratif, santun, dan kreatif sebagai portofolio karya (Joyful).`;
      case 3:
        return `Peserta didik mampu mengevaluasi akurasi informasi, merefleksikan nilai moral/sosial, dan mempresentasikan proyek apresiasi atau studi kasus terkait ${cleanTopic} secara sadar dan bertanggung jawab (Mindful).`;
      default:
        return `Peserta didik mampu mengkreasikan produk literasi bermakna terkait ${cleanTopic} dan merefleksikan proses berpikir kritis dalam jurnal refleksi serta portofolio proyek.`;
    }
  }

  if (isScience) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi fenomena alam, menjelaskan konsep esensial, dan mengaitkan hukum ilmiah pada materi ${cleanTopic}${phaseTag} dengan kehidupan nyata melalui observasi terstruktur (Meaningful).`;
      case 2:
        return `Peserta didik mampu merancang penyelidikan ilmiah, menguji hipotesis, dan menganalisis data empiris terkait ${cleanTopic} secara kolaboratif dan objektif melalui praktik eksperimen atau studi kasus (Joyful).`;
      case 3:
        return `Peserta didik mampu mengkreasikan solusi atau prototipe berbasis prinsip ${cleanTopic} dan menyajikan laporan proyek secara komunikatif dan bertanggung jawab sebagai portofolio kinerja.`;
      default:
        return `Peserta didik mampu mengevaluasi dampak sosio-saintifik serta etika lingkungan dan merefleksikan penerapan konsep ${cleanTopic} bagi masyarakat melalui jurnal refleksi (Mindful).`;
    }
  }

  if (isSocial) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi fakta perkembangan, menjelaskan konsep dasar, dan mengaitkan fenomena ${cleanTopic}${phaseTag} dengan kondisi nyata masyarakat melalui observasi sumber sejarah/sosial secara kritis (Meaningful).`;
      case 2:
        return `Peserta didik mampu menganalisis hubungan sebab-akibat dan dinamika perspektif sosial pada studi kasus kontekstual terkait ${cleanTopic} secara kolaboratif serta menghargai keberagaman (Mindful).`;
      case 3:
        return `Peserta didik mampu mengevaluasi persoalan sosial dan merancang proyek gagasan solusi atau laporan portofolio kajian terkait ${cleanTopic} lalu mempresentasikannya secara aktif dan santun (Joyful).`;
      default:
        return `Peserta didik mampu merefleksikan nilai kepedulian sosial, kebangsaan, dan tanggung jawab warga melalui jurnal refleksi serta studi kasus lanjutan materi ${cleanTopic}.`;
    }
  }

  if (isTech) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi komponen sistem, menjelaskan logika komputasional, dan memetakan konsep dasar materi ${cleanTopic}${phaseTag} dalam aktivitas digital sehari-hari melalui observasi dan eksplorasi (Meaningful).`;
      case 2:
        return `Peserta didik mampu merancang, menyusun algoritma/solusi, dan menguji penerapan teknologi pada studi kasus nyata materi ${cleanTopic} secara kolaboratif dan adaptif melalui unjuk kerja praktik (Joyful).`;
      case 3:
        return `Peserta didik mampu menganalisis efisiensi solusi dan menghasilkan proyek artefak digital fungsional terkait ${cleanTopic} sebagai portofolio karya inovatif.`;
      default:
        return `Peserta didik mampu mengevaluasi dampak etis, keamanan data, dan tanggung jawab digital serta merefleksikan inovasi ${cleanTopic} melalui jurnal refleksi (Mindful).`;
    }
  }

  if (isArt) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengamati, mengidentifikasi elemen estetika, dan menjelaskan makna budaya karya seni pada materi ${cleanTopic}${phaseTag} secara peka dan penuh kesadaran (Mindful).`;
      case 2:
        return `Peserta didik mampu mengeksplorasi teknik berkarya dan menerapkan media kreatif untuk mengekspresikan gagasan orisinal terkait ${cleanTopic} melalui unjuk kerja praktik kolaboratif (Joyful).`;
      case 3:
        return `Peserta didik mampu menciptakan proyek karya seni bermakna terkait ${cleanTopic} dan mempresentasikannya dalam pameran/portofolio apresiasi kontekstual (Meaningful).`;
      default:
        return `Peserta didik mampu mengevaluasi keunikan karya seni budaya dan merefleksikan nilai estetika serta karakter kreatif melalui jurnal refleksi pada materi ${cleanTopic}.`;
    }
  }

  if (isReligion) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi dalil atau ajaran pokok, menjelaskan pesan moral, dan mengaitkan nilai keimanan pada materi ${cleanTopic}${phaseTag} dengan kehidupan nyata melalui observasi kisah/studi kasus (Meaningful).`;
      case 2:
        return `Peserta didik mampu mempraktikkan perilaku terpuji, toleransi, dan kolaborasi akhlak mulia terkait materi ${cleanTopic} melalui simulasi atau unjuk kerja keseharian secara sadar dan tulus (Mindful).`;
      case 3:
        return `Peserta didik mampu merancang aksi nyata proyek kebaikan/kepedulian sosial dan merefleksikan pengamalan nilai ibadah terkait materi ${cleanTopic} melalui portofolio dan jurnal refleksi (Joyful).`;
      default:
        return `Peserta didik mampu mengevaluasi sikap diri dan menginternalisasi nilai religius serta budi pekerti luhur dalam kehidupan sehari-hari pada materi ${cleanTopic}.`;
    }
  }

  if (isSport) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi pola gerak dasar, menjelaskan strategi aktivitas, dan menyadari pentingnya kebugaran pada materi ${cleanTopic}${phaseTag} melalui observasi terarah (Mindful).`;
      case 2:
        return `Peserta didik mampu mempraktikkan keterampilan gerak secara aman, menerapkan sportivitas, dan berkolaborasi dalam permainan/aktivitas materi ${cleanTopic} melalui unjuk kerja aktif yang menggembirakan (Joyful).`;
      case 3:
        return `Peserta didik mampu menganalisis capaian kebugaran jasmani, merancang program latihan sederhana, dan merefleksikan pola hidup sehat aktif terkait ${cleanTopic} dalam portofolio proyek/jurnal refleksi (Meaningful).`;
      default:
        return `Peserta didik mampu mengevaluasi dan membiasakan gaya hidup sehat jasmani-rohani secara mandiri melalui observasi dan refleksi aktivitas ${cleanTopic}.`;
    }
  }

  if (isVocational) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi potensi sumber daya lokal, menganalisis peluang usaha, dan menjelaskan rancangan desain produk pada materi ${cleanTopic}${phaseTag} berdasarkan kebutuhan nyata masyarakat (Meaningful).`;
      case 2:
        return `Peserta didik mampu merancang, membuat prototipe proyek produk kreatif, dan menghitung kelayakan biaya terkait materi ${cleanTopic} secara kolaboratif serta teliti (Joyful).`;
      case 3:
        return `Peserta didik mampu mempresentasikan hasil karya, mengevaluasi mutu produk lewat studi kasus, dan merefleksikan nilai kemandirian wirausaha pada materi ${cleanTopic} dalam portofolio proyek dan jurnal refleksi (Mindful).`;
      default:
        return `Peserta didik mampu mengkreasikan inovasi produk bernilai guna dan mengevaluasi keberlanjutan usaha terkait ${cleanTopic} secara bertanggung jawab.`;
    }
  }

  switch (tpNumber) {
    case 1:
      return `Peserta didik mampu mengidentifikasi, menjelaskan, dan mengaitkan konsep esensial ${cleanTopic}${phaseTag} dengan konteks kehidupan nyata secara bernalar kritis melalui observasi dan peta konsep (Meaningful).`;
    case 2:
      return `Peserta didik mampu menganalisis keterkaitan konsep dan menerapkan prinsip ${cleanTopic} untuk memecahkan studi kasus kontekstual secara kolaboratif melalui unjuk kerja atau diskusi aktif (Joyful).`;
    case 3:
      return `Peserta didik mampu merancang penyelidikan atau proyek pemecahan masalah nyata, mengumpulkan bukti, dan menyajikan karya/laporan terkait ${cleanTopic} secara gotong royong sebagai portofolio.`;
    case 4:
      return `Peserta didik mampu mengevaluasi proses dan hasil belajar, mengkreasikan solusi bermakna, serta merefleksikan nilai karakter dan penerapan ${cleanTopic} melalui jurnal refleksi (Mindful).`;
    default:
      return `Peserta didik mampu menggeneralisasi dan merefleksikan pemahaman bermakna terkait ${cleanTopic} dalam proyek kolaboratif kehidupan nyata (Tahap Lanjut ATP).`;
  }
};

export const upgradeTPToDeepLearningStandard = (
  existingTP: string = '',
  tpNumber: number = 1,
  topicTitle: string = '',
  subjectName: string = '',
  cpContext?: DeepLearningTPContext
): string => {
  const cleanExisting = (existingTP || '').trim();
  const evaluation = evaluateDeepLearningTP(cleanExisting, topicTitle, Math.max(0, tpNumber - 1));
  if (evaluation.score >= 5 && cleanExisting.length >= 60) {
    return cleanExisting;
  }

  // If empty or generic placeholder, generate full Deep Learning TP aligned to stage & subject
  if (
    !cleanExisting ||
    cleanExisting.length < 25 ||
    /kajian materi pokok|materi pokok & kajian|konsep dasar, hakikat|prinsip operasional|eksplorasi kontekstual/i.test(cleanExisting)
  ) {
    return getDefaultTPText(tpNumber, topicTitle, subjectName, cpContext);
  }

  // Otherwise enrich the teacher's existing sentence cleanly without discarding their core substance
  let upgraded = cleanExisting.replace(/[.]+$/, '');
  upgraded = upgraded.replace(/\bmampu memahami\b/i, 'mampu mengidentifikasi dan menjelaskan');
  upgraded = upgraded.replace(/\bmampu mengetahui\b/i, 'mampu mengidentifikasi dan mendeskripsikan');
  upgraded = upgraded.replace(/\bmampu mengerti\b/i, 'mampu menjelaskan dan menerapkan');

  const postCheck = evaluateDeepLearningTP(upgraded, topicTitle, Math.max(0, tpNumber - 1));
  const cleanTopic = topicTitle?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || subjectName;

  if (!postCheck.hasCPAndTwoComponents && cleanTopic && !upgraded.toLowerCase().includes(cleanTopic.toLowerCase().slice(0, 8))) {
    upgraded += ` pada lingkup materi ${cleanTopic}`;
  }
  if (!postCheck.hasDeepLearningExperience) {
    upgraded +=
      tpNumber === 1
        ? ' dalam konteks kehidupan nyata secara kritis dan penuh kesadaran (Mindful & Meaningful)'
        : tpNumber === 2
        ? ' secara kolaboratif, kritis, dan kreatif dalam konteks nyata (Meaningful & Joyful)'
        : ' disertai refleksi nilai karakter dan pemaknaan mendalam (Mindful, Meaningful & Joyful)';
  }
  if (!postCheck.hasAuthenticAssessment) {
    upgraded +=
      tpNumber === 1
        ? ' melalui observasi dan penyusunan portofolio peta konsep'
        : tpNumber === 2
        ? ' melalui studi kasus dan unjuk kerja kolaboratif'
        : ' melalui proyek, presentasi karya, dan jurnal refleksi';
  }

  return `${upgraded}.`;
};

export const countTPsInText = (text: string = ''): number => {
  if (!text || !text.trim()) return 1;
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (lines.length > 1) return lines.length;
  const matches = text
    .split(/(?:^|\s+)(?:\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.\d+[\.\d]*[:\s]+)/i)
    .map((s) => s.trim())
    .filter(Boolean);
  return matches.length > 1 ? matches.length : 1;
};

export const parseTPList = (
  tpName: string = '',
  targetCount: number = 1,
  topicTitle: string = '',
  subjectName: string = '',
  cpContext?: DeepLearningTPContext
): string[] => {
  const desiredCount = Math.max(1, targetCount || 1);
  if (!tpName || !tpName.trim()) {
    const list: string[] = [];
    for (let i = 1; i <= desiredCount; i++) {
      list.push(getDefaultTPText(i, topicTitle, subjectName, cpContext));
    }
    return list;
  }

  // Check lines
  const rawLines = tpName
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let extracted: string[] = [];
  if (rawLines.length > 1) {
    extracted = rawLines
      .map((line) =>
        line
          .replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/i, '')
          .trim()
      )
      .filter(Boolean);
  } else {
    // Single string: check if contains numbered items (1. ..., 2. ...)
    const multiMatch = tpName
      .split(/(?:^|\s+)(?:\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.\d+[\.\d]*[:\s]+)/i)
      .map((s) => s.trim())
      .filter(Boolean);

    if (multiMatch.length > 1) {
      extracted = multiMatch;
    } else {
      const clean = tpName
        .replace(/^(\d+[\.\)\-:]|\[TP\.[^\]]+\]|TP\.[^\s:]+[:\s]*|\-|\*|\•)\s*/i, '')
        .trim();
      extracted = clean ? [clean] : [];
    }
  }

  if (extracted.length === 0) {
    for (let i = 1; i <= desiredCount; i++) {
      extracted.push(getDefaultTPText(i, topicTitle, subjectName, cpContext));
    }
    return extracted;
  }

  const result = [...extracted];
  while (result.length < desiredCount) {
    result.push(getDefaultTPText(result.length + 1, topicTitle, subjectName, cpContext));
  }
  if (result.length > desiredCount) {
    return result.slice(0, desiredCount);
  }

  return result;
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
  const tps: string[] = [];
  for (let i = 1; i <= targetCount; i++) {
    tps.push(getDefaultTPText(i, cleanTopic, subjectName, cpContext));
  }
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

