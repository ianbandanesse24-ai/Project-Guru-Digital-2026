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

export const getDefaultTPText = (
  tpNumber: number,
  topicTitle: string = '',
  subjectName: string = ''
): string => {
  const cleanTopic =
    topicTitle?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() ||
    subjectName ||
    'materi pokok';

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
        return `Peserta didik mampu mengidentifikasi kosakata, melafalkan ujaran (Aussprache), dan memahami ungkapan komunikatif lisan (Hören) terkait materi ${cleanTopic} dalam situasi kehidupan sehari-hari secara percaya diri.`;
      case 2:
        return `Peserta didik mampu memahami ide pokok, informasi tersurat maupun tersirat, serta kaidah tata bahasa (Grammatik) dalam teks deskriptif/interaksional (Lesen) materi ${cleanTopic} secara teliti dan kritis.`;
      case 3:
        return `Peserta didik mampu berinteraksi secara lisan (Sprechen) dalam percakapan terstruktur dan menyampaikan informasi pribadi/faktual terkait materi ${cleanTopic} secara runtut dan santun.`;
      case 4:
        return `Peserta didik mampu memproduksi teks tertulis (Schreiben), formulir, atau pesan sederhana dengan menerapkan ejaan dan tata bahasa Jerman yang tepat terkait ${cleanTopic}.`;
      case 5:
        return `Peserta didik mampu mengevaluasi dan membandingkan wawasan lintas budaya (Interkulturelle Kompetenz) masyarakat penutur bahasa Jerman terkait materi ${cleanTopic} secara bijak dan inklusif.`;
      case 6:
        return `Peserta didik mampu mengkreasikan karya komunikasi kolaboratif (proyek role play / media digital sederhana berbahasa Jerman) seputar materi ${cleanTopic} berbasis pendekatan Deep Learning.`;
      default:
        return `Peserta didik mampu mengembangkan kemahiran literasi berbahasa Jerman yang komunikatif, bermakna, dan aplikatif terkait materi ${cleanTopic}.`;
    }
  }

  // Specialized Arabic Language (Bahasa Arab) Objectives
  if (isArabic) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu menyimak (Istima'), mengidentifikasi mufrodat baru, dan memahami pesan tuturan lisan seputar materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu membaca (Qira'ah) dan menganalisis teks bacaan sederhana dengan kaidah tarkib/tata bahasa yang tepat pada materi ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu berbicara (Kalam) mempraktikkan hiwar/dialog komunikatif harian terkait materi ${cleanTopic} secara fasih.`;
      case 4:
        return `Peserta didik mampu menulis (Kitabah) susunan kalimat dan paragraf sederhana bahasa Arab terkait materi ${cleanTopic} secara rapi dan tepat.`;
      default:
        return `Peserta didik mampu mengintegrasikan kemahiran berbahasa Arab komunikatif dan berwawasan keilmuan pada materi ${cleanTopic}.`;
    }
  }

  // General Foreign Language Objectives (Jepang, Mandarin, Perancis, dll)
  if (isForeignLanguage) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi ujaran, lafal kata, dan ungkapan komunikatif menyimak (listening) terkait materi ${cleanTopic} secara responsif.`;
      case 2:
        return `Peserta didik mampu menganalisis struktur kalimat, pola tata bahasa, dan makna teks bacaan (reading) materi ${cleanTopic} secara kritis.`;
      case 3:
        return `Peserta didik mampu melakukan interaksi lisan aktif dan berbicara (speaking) menyampaikan gagasan seputar materi ${cleanTopic} secara komunikatif dan percaya diri.`;
      case 4:
        return `Peserta didik mampu menyusun dan mempublikasikan teks/karangan tertulis (writing) terkait materi ${cleanTopic} dengan tata bahasa yang akurat.`;
      default:
        return `Peserta didik mampu menerapkan wawasan interkultural dan literasi komunikasi bermakna seputar materi ${cleanTopic}.`;
    }
  }

  if (isMath) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu memahami konsep fundamental, sifat-sifat matematis, dan notasi representasi simbolik pada materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu memodelkan, memanipulasi aljabar/numerik, dan memecahkan permasalahan kontekstual matematis terkait ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu bernalar kritis, membuktikan kebenaran hubungan matematis, dan mengomunikasikan argumen logis penyelesaian ${cleanTopic}.`;
      case 4:
        return `Peserta didik mampu menggeneralisasi pola, merancang algoritma matematis, dan menyajikan solusi komprehensif terkait ${cleanTopic}.`;
      default:
        return `Peserta didik mampu mengintegrasikan konsep ${cleanTopic} dalam pemecahan masalah multidisiplin dan pemodelan dunia nyata.`;
    }
  }

  if (isLanguage) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu menganalisis struktur, gagasan pokok, konteks komunikasi, dan kaidah kebahasaan dalam teks materi ${cleanTopic} secara kritis.`;
      case 2:
        return `Peserta didik mampu memproduksi, menyunting, dan menyajikan karya/teks lisan maupun tulis terkait ${cleanTopic} secara kreatif, runtut, dan santun.`;
      case 3:
        return `Peserta didik mampu mengevaluasi akurasi fakta, menyikapi bias informasi, dan merefleksikan nilai-nilai moral/sosial dalam materi ${cleanTopic}.`;
      case 4:
        return `Peserta didik mampu mempublikasikan dan mempresentasikan hasil karya atau apresiasi sastra/kebahasaan materi ${cleanTopic} secara kolaboratif.`;
      default:
        return `Peserta didik mampu mengembangkan kompetensi literasi mendalam dan daya cipta komunikasi bermakna terkait ${cleanTopic}.`;
    }
  }

  if (isScience) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengidentifikasi fakta, mendeskripsikan hukum alam, dan menjelaskan konsep ilmiah fundamental pada materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu merancang dan melaksanakan penyelidikan ilmiah, menguji hipotesis, serta mengukur variabel fenomena ${cleanTopic} secara objektif.`;
      case 3:
        return `Peserta didik mampu menganalisis data empiris hasil pengamatan, menginterpretasikan grafik/tabel, dan menarik simpulan logis terkait ${cleanTopic}.`;
      case 4:
        return `Peserta didik mampu menciptakan solusi inovatif berbasis sains dan teknologi ramah lingkungan untuk memecahkan persoalan nyata terkait ${cleanTopic}.`;
      case 5:
        return `Peserta didik mampu merefleksikan dampak sosio-saintifik dan etika sains dalam pemanfaatan konsep ${cleanTopic} bagi kehidupan masyarakat.`;
      default:
        return `Peserta didik mampu mengaplikasikan prinsip metode saintifik dan literasi sains tingkat tinggi pada materi ${cleanTopic}.`;
    }
  }

  if (isSocial) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mendeskripsikan latar belakang, fakta perkembangan, dan konsep spasial/temporal terkait fenomena materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu menganalisis hubungan sebab-akibat, dinamika sosial-ekonomi/kultural, dan berbagai perspektif terkait ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu mengevaluasi isu sosial kontekstual, menarik benang merah sejarah/ruang, dan merumuskan sikap solutif atas masalah ${cleanTopic}.`;
      case 4:
        return `Peserta didik mampu menyusun laporan kajian ilmiah sederhana dan mempresentasikan gagasan advokasi publik terkait ${cleanTopic} secara bertanggung jawab.`;
      default:
        return `Peserta didik mampu merefleksikan kesadaran sejarah dan kepedulian sosial-kebangsaan dalam materi ${cleanTopic}.`;
    }
  }

  if (isTech) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu memahami logika komputasional, arsitektur sistem, dan konsep dasar teknologi pada materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu merancang, menyusun algoritma/kode, dan menguji implementasi solusi komputasi untuk materi ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu menganalisis efisiensi solusi, memecahkan persoalan digitalisasi, dan menyajikan hasil produk teknologi ${cleanTopic}.`;
      case 4:
        return `Peserta didik mampu mengevaluasi dampak etis, keamanan data, dan peran transformasi digital terkait inovasi materi ${cleanTopic}.`;
      default:
        return `Peserta didik mampu mengembangkan artefak komputasional solutif dan kolaboratif pada materi ${cleanTopic}.`;
    }
  }

  if (isArt) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu mengamati, mengenali elemen dasar estetika, dan mendeskripsikan makna karya seni pada materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu mengeksplorasi teknik berkarya, media kreatif, dan mengekspresikan gagasan orisinal terkait ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu menciptakan karya seni bernilai estetis dan mempresentasikannya dalam pameran/apresiasi seputar materi ${cleanTopic}.`;
      default:
        return `Peserta didik mampu mengapresiasi keragaman seni budaya dan membangun kepekaan rasa melalui materi ${cleanTopic}.`;
    }
  }

  if (isReligion) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu memahami dalil, pesan moral, dan nilai-nilai keimanan yang terkandung dalam materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu menerapkan perilaku terpuji, toleransi, dan keteladanan akhlak mulia dalam konteks materi ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu merefleksikan nilai-nilai ibadah dan memperkuat integritas diri melalui pengamalan materi ${cleanTopic}.`;
      default:
        return `Peserta didik mampu menginternalisasi nilai religius dan budi pekerti luhur dalam materi ${cleanTopic}.`;
    }
  }

  if (isSport) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu memahami pola gerak dasar, taktik/strategi, dan prinsip kebugaran fisik pada aktivitas materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu mempraktikkan keterampilan gerak, sportivitas, dan disiplin dalam melakukan materi ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu mengevaluasi kebugaran jasmani dan membiasakan gaya hidup sehat aktif melalui materi ${cleanTopic}.`;
      default:
        return `Peserta didik mampu membudayakan gaya hidup sehat jasmani-rohani melalui aktivitas materi ${cleanTopic}.`;
    }
  }

  if (isVocational) {
    switch (tpNumber) {
      case 1:
        return `Peserta didik mampu menganalisis potensi sumber daya lokal, ide peluang usaha, dan desain produk pada materi ${cleanTopic}.`;
      case 2:
        return `Peserta didik mampu merencanakan, membuat prototipe karya, dan menghitung biaya produksi terkait materi ${cleanTopic}.`;
      case 3:
        return `Peserta didik mampu memasarkan, mengevaluasi mutu produk, dan merefleksikan jiwa kewirausahaan mandiri dalam materi ${cleanTopic}.`;
      default:
        return `Peserta didik mampu menumbuhkan daya kreasi wirausaha dan kemandirian produktif terkait materi ${cleanTopic}.`;
    }
  }

  switch (tpNumber) {
    case 1:
      return `Peserta didik mampu mengidentifikasi, memahami, dan menjelaskan konsep esensial ${cleanTopic} secara komprehensif dan kritis.`;
    case 2:
      return `Peserta didik mampu menerapkan prinsip, mengidentifikasi hubungan variabel, dan memecahkan permasalahan kontekstual terkait ${cleanTopic}.`;
    case 3:
      return `Peserta didik mampu merancang dan melakukan penyelidikan ilmiah, menganalisis data pengamatan, serta menarik simpulan valid terkait ${cleanTopic}.`;
    case 4:
      return `Peserta didik mampu mengkreasikan gagasan, menghasilkan karya/solusi inovatif, dan menyajikan laporan hasil penyelidikan terkait ${cleanTopic} secara bergotong royong.`;
    case 5:
      return `Peserta didik mampu mengevaluasi bukti ilmiah, merefleksikan proses penyelidikan, dan memecahkan studi kasus kompleks terkait ${cleanTopic}.`;
    default:
      return `Peserta didik mampu mengembangkan dan menggeneralisasi pemahaman bermakna terkait ${cleanTopic} (Tujuan Pembelajaran ke-${tpNumber}) dalam kehidupan nyata.`;
  }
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
  subjectName: string = ''
): string[] => {
  const desiredCount = Math.max(1, targetCount || 1);
  if (!tpName || !tpName.trim()) {
    const list: string[] = [];
    for (let i = 1; i <= desiredCount; i++) {
      list.push(getDefaultTPText(i, topicTitle, subjectName));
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
      extracted.push(getDefaultTPText(i, topicTitle, subjectName));
    }
    return extracted;
  }

  const result = [...extracted];
  while (result.length < desiredCount) {
    result.push(getDefaultTPText(result.length + 1, topicTitle, subjectName));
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
  count: number = 1
): string => {
  const cleanTopic = materialTitle?.replace(/^Bab\s*\d+\s*[:\-]\s*/i, '').trim() || subjectName || 'materi pokok';
  const targetCount = Math.max(1, count);
  const tps: string[] = [];
  for (let i = 1; i <= targetCount; i++) {
    tps.push(getDefaultTPText(i, cleanTopic, subjectName));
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

