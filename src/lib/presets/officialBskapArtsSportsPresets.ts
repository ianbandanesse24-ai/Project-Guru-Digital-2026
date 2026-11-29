import { SchoolLevel } from '../../types';
import { SubjectPreset } from './smaPresets';
import { resolvePhaseByLevelAndGrade } from '../curriculumLevels';

interface ChapterSpec {
  babTitle: string;
  lingkupMateri: string;
  elementName: string;
  tpName: string;
}

interface GradeSpec {
  level: SchoolLevel;
  grade: number;
  jpPerWeek: number;
  cpSummary: string;
  elements: Array<{ name: string; description: string; essentialMaterials: string[] }>;
  sem1: ChapterSpec[];
  sem2: ChapterSpec[];
}

function buildPresets(subject: string, specs: GradeSpec[]): SubjectPreset[] {
  return specs.map((s) => {
    const phase = resolvePhaseByLevelAndGrade(s.level, s.grade);
    const totalHoursPerYear = s.jpPerWeek * 36;
    const totalItems = s.sem1.length + s.sem2.length;
    const hoursPerItem = Math.round(totalHoursPerYear / Math.max(1, totalItems));
    return {
      subject,
      level: s.level,
      grade: s.grade,
      phase,
      totalHoursPerYear,
      jpPerWeek: s.jpPerWeek,
      cpSummary: s.cpSummary,
      elements: s.elements.map((el) => ({
        name: el.name,
        description: el.description,
        competencies: ['Menganalisis dan mempraktikkan keterampilan inti', 'Merefleksikan capaian dan dampak'],
        essentialMaterials: el.essentialMaterials,
      })),
      materialsSem1: s.sem1.map((c, idx) => ({
        semester: 1,
        orderNumber: idx + 1,
        tpCode: `TP.${s.grade}.1.${idx + 1}`,
        tpName: c.tpName,
        babTitle: c.babTitle,
        essentialMaterial: c.lingkupMateri,
        elementName: c.elementName,
        allocatedHours: hoursPerItem,
        assessmentStrategy: 'Asesmen Formatif, Observasi Praktik & Unjuk Kerja',
        deepLearningMethod: `Mindful & Meaningful: Menghayati ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} secara reflektif dan kontekstual.`,
      })),
      materialsSem2: s.sem2.map((c, idx) => ({
        semester: 2,
        orderNumber: s.sem1.length + idx + 1,
        tpCode: `TP.${s.grade}.2.${idx + 1}`,
        tpName: c.tpName,
        babTitle: c.babTitle,
        essentialMaterial: c.lingkupMateri,
        elementName: c.elementName,
        allocatedHours: hoursPerItem,
        assessmentStrategy: 'Asesmen Sumatif Praktik, Karya/Kinerja & Portofolio',
        deepLearningMethod: `Meaningful & Joyful: Mengembangkan ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} dalam praktik kolaboratif.`,
      })),
    };
  });
}

// =========================================================
// PJOK (BSKAP 046/2025: Terampil Bergerak, Belajar Melalui Gerak, Bergaya Hidup Aktif, Memilih Hidup yang Menyehatkan)
// =========================================================
const pjokEl = (a: string, b: string, c: string, d: string, m1: string[], m2: string[]) => [
  { name: 'Terampil Bergerak', description: a, essentialMaterials: m1.slice(0, 2) },
  { name: 'Belajar Melalui Gerak', description: b, essentialMaterials: [m1[2] || m1[0], m2[0]] },
  { name: 'Bergaya Hidup Aktif', description: c, essentialMaterials: [m2[1] || m2[0]] },
  { name: 'Memilih Hidup yang Menyehatkan', description: d, essentialMaterials: [m2[2] || m2[1] || m2[0]] },
];

const PJOK_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 1): Mempraktikkan keterampilan gerak fundamental lokomotor, nonlokomotor, manipulatif, sikap tubuh, aktivitas jasmani riang, serta mengenal bagian tubuh dan kebersihan diri.',
    elements: pjokEl(
      'Mempraktikkan gerak dasar lokomotor, nonlokomotor, dan manipulatif sesuai irama dan potensi tubuh.',
      'Menaati peraturan permainan sederhana dan bekerja sama dengan teman secara jujur.',
      'Berpartisipasi aktif dalam permainan jasmani yang menyenangkan secara rutin.',
      'Mengenal bagian tubuh yang boleh dan tidak boleh disentuh serta menjaga kebersihan diri.',
      ['Gerak Lokomotor (Jalan, Lari, Lompat)', 'Gerak Nonlokomotor & Keseimbangan', 'Gerak Manipulatif Bola Kecil'],
      ['Gerak Berirama Sederhana & Senam Lantai Dasar', 'Permainan Aktif Tanpa Alat & Pengenalan Air', 'Kebersihan Diri, Pakaian & Bagian Tubuh']
    ),
    sem1: [
      { babTitle: 'Bab 1: Gerak Dasar Lokomotor dalam Permainan Sederhana', lingkupMateri: 'Berjalan, Berlari, Melompat, dan Meloncat Berbagai Arah', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan pola gerak dasar lokomotor melalui permainan tradisional yang aman.' },
      { babTitle: 'Bab 2: Gerak Dasar Nonlokomotor & Sikap Tubuh', lingkupMateri: 'Memutar, Mengayun, Menekuk, dan Keseimbangan Tubuh Statis-Dinamis', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan variasi gerak nonlokomotor dan menjaga sikap duduk serta berdiri tegak.' },
      { babTitle: 'Bab 3: Gerak Manipulatif Melempar & Menangkap', lingkupMateri: 'Melempar, Menangkap, dan Menggelindingkan Bola Besar maupun Bola Kecil', elementName: 'Belajar Melalui Gerak', tpName: 'Mempraktikkan keterampilan melempar dan menangkap bola bersama teman dengan sportif.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Aktivitas Gerak Berirama & Senam Dasar', lingkupMateri: 'Gerak Berirama Mengikuti Ketukan Lagu Anak serta Berjalan di Atas Garis', elementName: 'Terampil Bergerak', tpName: 'Menyesuaikan pola gerak berirama dengan ketukan sederhana secara gembira.' },
      { babTitle: 'Bab 5: Permainan Kebugaran & Pengenalan Aktivitas Air', lingkupMateri: 'Permainan Aktif Ringan, Berjalan di Air Dangkal, dan Keselamatan Kolam', elementName: 'Bergaya Hidup Aktif', tpName: 'Berpartisipasi aktif dalam permainan kebugaran jasmani dan pengenalan keselamatan di air.' },
      { babTitle: 'Bab 6: Kebersihan Diri & Perlindungan Bagian Tubuh', lingkupMateri: 'Menjaga Kebersihan Gigi, Tangan, Kuku, serta Mengenal Bagian Tubuh Pribadi', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menjelaskan cara merawat kebersihan diri dan menjaga keselamatan bagian tubuh pribadi.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 2): Mengembangkan kombinasi gerak dasar lokomotor, nonlokomotor, manipulatif, gerak berirama, pengenalan kebugaran dan renang, serta gizi seimbang dan istirahat.',
    elements: pjokEl(
      'Mempraktikkan variasi dan kombinasi gerak dasar fundamental serta gerak dominan senam dan berirama.',
      'Menerapkan aturan bermain adil, berbagi peran, dan peduli keselamatan teman.',
      'Mengenali manfaat bergerak aktif dan mengekspresikan kesenangan dalam olahraga.',
      'Mengenali makanan dan minuman sehat bergizi seimbang serta pentingnya istirahat.',
      ['Variasi Gerak Lokomotor & Nonlokomotor', 'Gerak Manipulatif Menggiring & Menendang', 'Keseimbangan & Berguling Senam Lantai'],
      ['Gerak Berirama Beregu & Lompat Tali', 'Kebugaran Jasmani Ringan & Aktivitas Air', 'Makanan Bergizi Seimbang, Air Putih & Tidur Cukup']
    ),
    sem1: [
      { babTitle: 'Bab 1: Variasi Pola Gerak Dasar Lokomotor & Nonlokomotor', lingkupMateri: 'Kombinasi Lari Zig-Zag, Lompat Rintangan Rendah, Mengayun dan Membungkuk', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan variasi gerak lokomotor dan nonlokomotor dalam lintasan permainan.' },
      { babTitle: 'Bab 2: Variasi Gerak Manipulatif dalam Permainan Bola', lingkupMateri: 'Melempar Sasaran, Menggiring Bola dengan Tangan/Kaki, dan Menendang Bola', elementName: 'Belajar Melalui Gerak', tpName: 'Menerapkan aturan main adil saat mempraktikkan variasi gerak manipulatif beregu.' },
      { babTitle: 'Bab 3: Gerak Dominan Senam & Keseimbangan Tubuh', lingkupMateri: 'Bertumpu, Bergantung Singkat, Keseimbangan Satu Kaki, dan Berguling Depan Aman', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan gerak bertumpu dan keseimbangan senam dasar dengan memperhatikan keselamatan.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Aktivitas Gerak Berirama Tanpa & Dengan Simpai/Tali', lingkupMateri: 'Langkah Kaki dan Ayunan Lengan Berirama Mengikuti Lagu Daerah/Nasional', elementName: 'Bergaya Hidup Aktif', tpName: 'Memperagakan rangkaian gerak berirama secara serasi dan bersemangat bersama kelompok.' },
      { babTitle: 'Bab 5: Aktivitas Kebugaran Jasmani & Keterampilan Air Dasar', lingkupMateri: 'Kelincahan Ringan, Meluncur di Air, dan Latihan Pernapasan di Kolam Dangkal', elementName: 'Bergaya Hidup Aktif', tpName: 'Melakukan latihan kelincahan ringan dan keterampilan dasar bernapas di air dengan aman.' },
      { babTitle: 'Bab 6: Makanan Bergizi Seimbang, Kebersihan Lingkungan & Istirahat', lingkupMateri: 'Memilih Jajanan Sehat, Manfaat Tidur Teratur, dan Kebersihan Lingkungan Kelas', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Memilih makanan serta minuman sehat dan membiasakan pola istirahat serta lingkungan bersih.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Menghaluskan keterampilan gerak fundamental ke dalam permainan invasi, net, lapangan sederhana, kebugaran, senam, aktivitas air, dan pencegahan penyakit menular.',
    elements: pjokEl(
      'Menghaluskan keterampilan gerak dasar dan memodifikasi pola gerak dalam berbagai situasi permainan.',
      'Menerapkan strategi kerja sama tim sederhana dan sportivitas fair play.',
      'Mengukur denyut nadi sederhana dan menjaga kebiasaan aktif 60 menit sehari.',
      'Memahami pentingnya aktivitas fisik, istirahat, serta pencegahan penyakit dan cedera ringan.',
      ['Kombinasi Gerak Permainan Invasi & Net', 'Atletik Dasar (Jalan Cepat, Lari, Lempar)', 'Gerak Dominan Senam & Gerak Berirama'],
      ['Kebugaran Jasmani (Daya Tahan & Kelentukan)', 'Keterampilan Dasar Renang Gaya Dada', 'Istirahat, Waktu Luang & P3K Cedera Ringan']
    ),
    sem1: [
      { babTitle: 'Bab 1: Kombinasi Gerak dalam Permainan Invasi & Net Sederhana', lingkupMateri: 'Mengoper, Menangkap, dan Memukul Bola dalam Permainan Modifikasi', elementName: 'Terampil Bergerak', tpName: 'Menghaluskan kombinasi gerak manipulatif dan posisi ruang dalam permainan tim sederhana.' },
      { babTitle: 'Bab 2: Gerak Dasar Atletik (Lari Jarak Pendek & Lempar Turbo)', lingkupMateri: 'Teknik Start Berdiri, Ayunan Lengan Lari Cepat, dan Lempar Sasaran', elementName: 'Belajar Melalui Gerak', tpName: 'Menerapkan teknik lari dan lempar dengan koordinasi yang benar serta menghargai lawan.' },
      { babTitle: 'Bab 3: Senam Lantai & Rangkaian Gerak Berirama', lingkupMateri: 'Sikap Lilin Sederhana, Guling Depan, dan Rangkaian Langkah Senam Kebugaran', elementName: 'Terampil Bergerak', tpName: 'Memperagakan kombinasi gerak bertumpu, tolakan, dan putaran senam serta gerak berirama.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Latihan Kebugaran Jasmani (Kekuatan, Daya Tahan & Kelentukan)', lingkupMateri: 'Sirkuit Latihan Kelentukan, Push-Up Lutut, Lari Joging, dan Penghitungan Nadi', elementName: 'Bergaya Hidup Aktif', tpName: 'Mempraktikkan latihan kebugaran jasmani dan memantau peningkatan denyut nadi setelah bergerak.' },
      { babTitle: 'Bab 5: Aktivitas Air & Pengenalan Gaya Dada', lingkupMateri: 'Gerakan Tungkai, Lengan, dan Pengambilan Napas Renang Gaya Dada', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan koordinasi kaki dan napas pada aktivitas air gaya dada secara aman.' },
      { babTitle: 'Bab 6: Pemanfaatan Waktu Luang & Pertolongan Pertama Cedera Ringan', lingkupMateri: 'Mengisi Waktu Luang dengan Aktivitas Sehat, Penanganan Luka Lecet, dan Memar', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menjelaskan langkah penanganan cedera ringan dan kebiasaan mengisi waktu luang dengan aktif.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Menguasai strategi dasar permainan invasi, net, dan lapangan, bela diri pencak silat dasar, kebugaran, renang, serta pemeliharaan kebersihan alat reproduksi dan lingkungan.',
    elements: pjokEl(
      'Menerapkan keterampilan gerak spesifik modifikasi pada permainan bola, atletik, pencak silat, dan senam.',
      'Mengembangkan komunikasi tim, pembagian peran, dan penyelesaian konflik sportif.',
      'Merancang aktivitas fisik harian dan merasakan manfaat jasmani serta mentalnya.',
      'Memahami kebersihan alat reproduksi dasar, jajanan bergizi, dan bahaya rokok.',
      ['Permainan Bola Besar & Bola Kecil Modifikasi', 'Pencak Silat (Kuda-Kuda & Pola Langkah)', 'Senam Irama & Kebugaran Jasmani'],
      ['Atletik Lompat Jauh & Lari Estafet', 'Keselamatan Air & Renang Dasar', 'Kebersihan Alat Reproduksi & Gizi Anak']
    ),
    sem1: [
      { babTitle: 'Bab 1: Strategi Gerak Permainan Bola Besar & Lapangan', lingkupMateri: 'Passing, Dribbling, Memukul, dan Menangkap pada Permainan Kasti/Rounders dan Sepak Bola Mini', elementName: 'Terampil Bergerak', tpName: 'Menerapkan kombinasi gerak melempar, memukul, dan menggiring dengan strategi kerja sama tim.' },
      { babTitle: 'Bab 2: Pencak Silat Dasar (Kuda-Kuda, Pola Langkah & Tangkisan)', lingkupMateri: 'Sikap Hormat, Kuda-Kuda Depan/Samping, Pola Langkah Segitiga, Pukulan dan Tangkisan', elementName: 'Belajar Melalui Gerak', tpName: 'Mempraktikkan gerak dasar pencak silat dengan pengendalian diri dan saling menghormati.' },
      { babTitle: 'Bab 3: Senam Lantai & Rangkaian Gerak Berirama Berkelompok', lingkupMateri: 'Guling Depan, Guling Belakang dengan Bantuan, dan Koreografi Senam Irama Anak', elementName: 'Terampil Bergerak', tpName: 'Merangkai variasi gerak senam lantai dan senam berirama secara serasi.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Atletik Lompat Jauh Gaya Jongkok & Lari Estafet', lingkupMateri: 'Awalan, Tolakan Satu Kaki, Melayang, Mendarat Dua Kaki, dan Oper Tongkat Estafet', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan gerak atletik lompat jauh dan lari sambung sesuai prosedur keselamatan.' },
      { babTitle: 'Bab 5: Pengembangan Kebugaran Jasmani & Keselamatan di Air', lingkupMateri: 'Latihan Kekuatan Otot, Daya Tahan Jantung Paru, dan Renang Gaya Dada Jarak Pendek', elementName: 'Bergaya Hidup Aktif', tpName: 'Melaksanakan program latihan kebugaran jasmani sederhana dan keselamatan diri di air.' },
      { babTitle: 'Bab 6: Kebersihan Alat Reproduksi, Kesehatan Diri & Pencegahan Cedera', lingkupMateri: 'Merawat Kebersihan Alat Reproduksi, Mencegah Penyakit Menular, dan Etika Pertemanan Sehat', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menjelaskan cara menjaga kebersihan alat reproduksi dan memilih perilaku hidup bersih serta sehat.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Menyesuaikan keterampilan gerak pada permainan net, invasi, lapangan, bela diri, senam, kebugaran, renang gaya bebas dasar, serta pencegahan bahaya rokok dan miras.',
    elements: pjokEl(
      'Menyesuaikan dan mentransfer keterampilan gerak lintas konteks olahraga dan permainan.',
      'Mengambil keputusan taktik sederhana, memimpin pemanasan, dan menjunjung sportivitas.',
      'Mengidentifikasi komponen kebugaran terkait kesehatan dan menjaga rutinitas aktivitas fisik.',
      'Menganalisis bahaya rokok, vape, dan minuman keras serta menjaga kesehatan reproduksi.',
      ['Permainan Bola Basket/Voli Mini & Bulu Tangkis', 'Bela Diri Pencak Silat Rangkaian Jurus', 'Senam Ketangkasan Menggunakan Alat'],
      ['Gerak Berirama Berpola & Kebugaran Jantung Paru', 'Renang Gaya Bebas Dasar & Keselamatan Air', 'Pencegahan Bahaya Rokok, Vape & Minuman Keras']
    ),
    sem1: [
      { babTitle: 'Bab 1: Permainan Invasi & Net (Bola Basket Mini & Bola Voli Mini)', lingkupMateri: 'Chest Pass, Bounce Pass, Dribble, Passing Bawah, dan Passing Atas Bola Voli Mini', elementName: 'Terampil Bergerak', tpName: 'Menerapkan variasi gerak passing dan posisi menyerang-bertahan dalam permainan bola besar modifikasi.' },
      { babTitle: 'Bab 2: Permainan Lapangan & Pencak Silat Lanjut', lingkupMateri: 'Strategi Menyerang-Bertahan Kasti/Softball Mini serta Rangkaian Elakan dan Tendangan Pencak Silat', elementName: 'Belajar Melalui Gerak', tpName: 'Merancang strategi permainan lapangan dan rangkaian gerak bela diri secara disiplin.' },
      { babTitle: 'Bab 3: Senam Ketangkasan Menggunakan Alat & Peti Lompat Rendah', lingkupMateri: 'Lompat Kangkang Rendah, Berjalan di Balok Titian, dan Rangkaian Guling', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan gerak dominan senam ketangkasan dengan memperhatikan prosedur keselamatan alat.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Gerak Berirama & Pengembangan Kebugaran Terkait Kesehatan', lingkupMateri: 'Variasi Langkah Silang/Ganti, Daya Tahan Kardiorespirasi, Kekuatan, dan Kelentukan', elementName: 'Bergaya Hidup Aktif', tpName: 'Mengevaluasi tingkat kebugaran jasmani pribadi melalui tes daya tahan dan senam berirama.' },
      { babTitle: 'Bab 5: Aktivitas Air (Renang Gaya Bebas & Penyelamatan Diri)', lingkupMateri: 'Gerakan Kaki Flutter Kick, Kayuhan Lengan, Pernapasan Samping Gaya Bebas, dan Mengapung', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan koordinasi gerakan renang gaya bebas dan teknik mengapung untuk keselamatan.' },
      { babTitle: 'Bab 6: Pencegahan Bahaya Merokok, Vape, dan Minuman Keras', lingkupMateri: 'Kandungan Berbahaya Rokok/Vape, Dampak Alkohol bagi Organ Tubuh, dan Keterampilan Menolak Ajakan Negatif', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menganalisis bahaya rokok, vape, dan miras serta mempraktikkan sikap asertif menolak ajakan negatif.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengintegrasikan taktik permainan invasi, net, lapangan, atletik lanjutan, senam, kebugaran jasmani, renang, serta pencegahan NAPZA dan menjaga kesehatan masa pubertas.',
    elements: pjokEl(
      'Mengintegrasikan pola gerak spesifik secara efektif dalam situasi permainan dan olahraga yang dinamis.',
      'Menunjukkan kepemimpinan, pengambilan keputusan adil, dan etika berkompetisi.',
      'Merancang aktivitas fisik mandiri mingguan sesuai target kebugaran pribadi.',
      'Memahami perubahan pubertas, pencegahan penyalahgunaan NAPZA, serta konsumsi makanan bergizi seimbang.',
      ['Taktik Permainan Invasi, Net & Lapangan', 'Atletik (Lari Gawang Rendah & Tolak Peluru Modifikasi)', 'Senam Lantai & Senam Irama Kreasi'],
      ['Pengukuran Kebugaran Jasmani (TKJI/Bleep Ringan)', 'Renang Gaya Punggung/Dada & Keselamatan Air', 'Kesehatan Pubertas & Pencegahan Penyalahgunaan NAPZA']
    ),
    sem1: [
      { babTitle: 'Bab 1: Taktik Permainan Invasi & Net (Sepak Bola, Basket & Bulu Tangkis)', lingkupMateri: 'Transisi Menyerang-Bertahan, Passing Akurat, Servis Pendek/Panjang, dan Pukulan Lob', elementName: 'Terampil Bergerak', tpName: 'Menerapkan taktik menyerang dan bertahan sederhana dalam permainan invasi dan net beregu.' },
      { babTitle: 'Bab 2: Atletik (Lari Halang Rintang, Lompat Jauh & Tolak Peluru Modifikasi)', lingkupMateri: 'Ritme Langkah Lari Rintangan, Koordinasi Lompat Jauh, dan Menolak Bola Tolak Modifikasi', elementName: 'Belajar Melalui Gerak', tpName: 'Menyesuaikan teknik gerak atletik serta menjalankan peran sebagai atlet dan juri yang jujur.' },
      { babTitle: 'Bab 3: Rangkaian Senam Lantai & Kreasi Gerak Berirama', lingkupMateri: 'Kombinasi Guling Depan-Meroda Sederhana dan Penyusunan Rangkaian Gerak Berirama Musik Nusantara', elementName: 'Terampil Bergerak', tpName: 'Merancang dan menampilkan rangkaian senam lantai serta gerak berirama secara kompak.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Pengukuran & Rencana Kebugaran Jasmani Mandiri', lingkupMateri: 'Daya Tahan Jantung-Paru, Kelincahan, Kecepatan, Kekuatan Otot, dan Jurnal Aktivitas Fisik', elementName: 'Bergaya Hidup Aktif', tpName: 'Mengukur kebugaran jasmani diri dan menyusun jadwal aktivitas fisik mingguan yang seimbang.' },
      { babTitle: 'Bab 5: Keterampilan Renang & Penanganan Keadaan Darurat di Air', lingkupMateri: 'Renang Gaya Dada/Bebas Berjarak, Teknik Mengambil Napas Stabil, dan Pertolongan Dari Tepian', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan keterampilan renang yang konsisten dan pertolongan darurat tanpa membahayakan diri.' },
      { babTitle: 'Bab 6: Kesehatan Masa Pubertas & Pencegahan Penyalahgunaan NAPZA', lingkupMateri: 'Perubahan Fisik-Psikis Pubertas, Kebersihan Diri, dan Risiko Penyalahgunaan NAPZA bagi Generasi Muda', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menganalisis cara menjaga kesehatan masa pubertas dan bahaya penyalahgunaan NAPZA.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menerapkan keterampilan gerak spesifik permainan invasi, net, lapangan, atletik, pencak silat, senam lantai, gerak berirama, kebugaran jasmani, serta pola makan sehat dan gizi seimbang remaja.',
    elements: pjokEl(
      'Menerapkan keterampilan gerak spesifik dalam berbagai cabang olahraga permainan, atletik, senam, dan bela diri.',
      'Menerapkan prinsip kerja sama, strategi tim dasar, dan resolusi konflik saat bertanding.',
      'Berpartisipasi aktif dalam program kebugaran jasmani terkait kesehatan dan memantau intensitas latihan.',
      'Menganalisis pola makan sehat bergizi seimbang dan pengaruhnya terhadap pertumbuhan remaja.',
      ['Permainan Bola Besar & Bola Kecil Spesifik', 'Atletik (Lari Jarak Pendek & Lompat Jauh)', 'Pencak Silat & Senam Lantai'],
      ['Aktivitas Gerak Berirama & Kebugaran Jasmani', 'Renang Gaya Dada & Keselamatan Air', 'Pola Makan Sehat, Gizi Seimbang & Pencegahan Stunting/Anemia']
    ),
    sem1: [
      { babTitle: 'Bab 1: Gerak Spesifik Permainan Invasi (Sepak Bola & Bola Basket)', lingkupMateri: 'Menendang, Menghentikan, Menggiring, Dribbling, Passing, dan Lay-Up Dasar', elementName: 'Terampil Bergerak', tpName: 'Menerapkan variasi gerak spesifik mengumpan, menggiring, dan menembak dalam permainan tim.' },
      { babTitle: 'Bab 2: Gerak Spesifik Permainan Net & Lapangan (Bola Voli & Tenis Meja/Kasti)', lingkupMateri: 'Servis Bawah, Passing Bawah-Atas, Pukulan Forehand-Backhand, dan Menangkap Bola', elementName: 'Belajar Melalui Gerak', tpName: 'Menerapkan keterampilan permainan net dan lapangan dengan menjunjung tinggi peraturan dan fair play.' },
      { babTitle: 'Bab 3: Atletik (Lari Sprint & Lompat Jauh) serta Pencak Silat Dasar', lingkupMateri: 'Start Jongkok, Fase Akselerasi Sprint, Lompat Jauh Gaya Jongkok, Kuda-Kuda dan Tangkisan Pencak Silat', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan gerak spesifik atletik dan rangkaian jurus dasar pencak silat secara terkontrol.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Senam Lantai & Rangkaian Gerak Berirama', lingkupMateri: 'Guling Depan, Guling Belakang, Sikap Lilin, serta Variasi Langkah dan Ayunan Berirama', elementName: 'Terampil Bergerak', tpName: 'Merangkai variasi gerak senam lantai dan gerak berirama sesuai tempo musik.' },
      { babTitle: 'Bab 5: Kebugaran Jasmani Terkait Kesehatan & Renang Gaya Dada', lingkupMateri: 'Latihan Kekuatan, Kelentukan, Daya Tahan Aerobik, serta Koordinasi Renang Gaya Dada', elementName: 'Bergaya Hidup Aktif', tpName: 'Melaksanakan latihan kebugaran jasmani terukur dan koordinasi teknik renang gaya dada.' },
      { babTitle: 'Bab 6: Pola Makan Sehat, Bergizi Seimbang, dan Kesehatan Remaja', lingkupMateri: 'Isi Piringku, Kebutuhan Makronutrien-Mikronutrien Remaja, serta Pencegahan Anemia dan Obesitas', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menganalisis kebutuhan gizi seimbang remaja dan menyusun menu harian sehat.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Menganalisis dan memodifikasi kombinasi gerak spesifik, merancang strategi permainan, kebugaran terkait keterampilan, senam lantai lanjutan, serta pencegahan pergaulan bebas dan keselamatan jalan raya.',
    elements: pjokEl(
      'Menganalisis dan mempraktikkan variasi-kombinasi gerak spesifik dalam situasi permainan yang menantang.',
      'Merancang strategi taktik kelompok serta menunjukkan kepemimpinan dan empati.',
      'Mengukur dan mengevaluasi kebugaran jasmani terkait keterampilan serta partisipasi aktif.',
      'Menganalisis bahaya pergaulan bebas serta menerapkan aturan keselamatan di jalan raya.',
      ['Kombinasi Permainan Invasi & Net Lanjutan', 'Atletik (Lari Jarak Menengah & Tolak Peluru)', 'Pencak Silat Serangan-Belaan & Senam Lantai'],
      ['Kebugaran Jasmani Terkait Keterampilan', 'Renang Gaya Bebas & Penyelamatan Air', 'Pencegahan Pergaulan Bebas & Keselamatan Jalan Raya']
    ),
    sem1: [
      { babTitle: 'Bab 1: Variasi & Kombinasi Permainan Invasi (Sepak Bola, Basket & Handball)', lingkupMateri: 'Kombinasi Oper-Gerak Tanpa Bola, Transisi Bertahan ke Menyerang, dan Shooting Bervariasi', elementName: 'Terampil Bergerak', tpName: 'Menerapkan variasi dan kombinasi teknik serta strategi serangan dalam permainan invasi.' },
      { babTitle: 'Bab 2: Variasi Permainan Net (Bola Voli & Bulu Tangkis) dan Lapangan', lingkupMateri: 'Servis Atas, Smash Dasar, Footwork Bulu Tangkis, Clear, Dropshot, dan Taktik Lapangan', elementName: 'Belajar Melalui Gerak', tpName: 'Mengevaluasi keberhasilan taktik permainan net dan memimpin pemanasan kelompok.' },
      { babTitle: 'Bab 3: Atletik Lanjutan & Seni Bela Diri Pencak Silat', lingkupMateri: 'Lari Jarak Menengah, Tolak Peluru Gaya Menyamping, serta Kombinasi Serangan-Elakan Pencak Silat', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan teknik tolak peluru dan kombinasi teknik pencak silat dengan pengendalian emosi.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Senam Lantai (Meroda & Guling Lenting) serta Kreasi Senam Irama', lingkupMateri: 'Teknik Meroda, Persiapan Guling Lenting dengan Penolong, dan Kreasi Senam Aerobik Remaja', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan rangkaian gerak senam lantai dan menyusun koreografi senam berirama.' },
      { babTitle: 'Bab 5: Kebugaran Jasmani Terkait Keterampilan & Renang Gaya Bebas', lingkupMateri: 'Latihan Kecepatan, Kelincahan, Keseimbangan, Koordinasi, Power, serta Renang Gaya Bebas', elementName: 'Bergaya Hidup Aktif', tpName: 'Mengevaluasi profil kebugaran terkait keterampilan dan kelancaran teknik renang gaya bebas.' },
      { babTitle: 'Bab 6: Pencegahan Pergaulan Bebas & Keselamatan Berkendara di Jalan Raya', lingkupMateri: 'Dampak Pergaulan Berisiko pada Remaja, Rambu Lalu Lintas, dan Etika Keselamatan Jalan Raya', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menganalisis cara mencegah pergaulan bebas dan mematuhi etika keselamatan lalu lintas.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Mengevaluasi efektivitas keterampilan gerak dalam kompetisi modifikasi, memimpin penyelenggaraan turnamen kelas, menyusun program kebugaran pribadi, serta P3K dan penanggulangan NAPZA.',
    elements: pjokEl(
      'Mengevaluasi dan menyempurnakan keterampilan gerak spesifik dalam permainan kompetitif maupun rekreatif.',
      'Menunjukkan tanggung jawab kepemimpinan, pengelolaan pertandingan, dan inklusivitas.',
      'Merancang dan memantau program peningkatan kebugaran jasmani mandiri secara berkelanjutan.',
      'Menerapkan prinsip P3K kondisi darurat serta strategi pencegahan penyalahgunaan NAPZA dan HIV/AIDS.',
      ['Strategi Kompetitif Permainan Invasi & Net', 'Atletik (Lari Estafet, Lempar Cakram/Lembing Modifikasi)', 'Pencak Silat Pertandingan & Senam Lantai'],
      ['Perancangan Program Kebugaran & Manajemen Turnamen', 'Renang Gaya Punggung & Pertolongan Kecelakaan Air', 'P3K Darurat, Pencegahan NAPZA & Penyakit Menular']
    ),
    sem1: [
      { babTitle: 'Bab 1: Sistem Pertandingan & Taktik Permainan Invasi dan Net', lingkupMateri: 'Formasi Menyerang-Bertahan Sepak Bola, Zone Defense Basket, Pola Serangan Voli dan Bulu Tangkis', elementName: 'Terampil Bergerak', tpName: 'Menerapkan pola formasi dan mengevaluasi efektivitas taktik dalam pertandingan modifikasi.' },
      { babTitle: 'Bab 2: Atletik Lanjutan (Estafet & Lempar Cakram/Lembing) dan Pencak Silat', lingkupMateri: 'Visual & Non-Visual Passing Estafet, Teknik Dasar Lempar Cakram/Lembing Modifikasi, dan Taktik Silat', elementName: 'Belajar Melalui Gerak', tpName: 'Mengelola pelaksanaan lomba atletik dan mempraktikkan taktik bela diri secara sportif.' },
      { babTitle: 'Bab 3: Rangkaian Senam Lantai & Senam Ritmik Kompleks', lingkupMateri: 'Rangkaian Guling Depan-Meroda-Sikap Kapal Terbang dan Koreografi Senam Ritmik dengan Alat', elementName: 'Terampil Bergerak', tpName: 'Menampilkan rangkaian senam lantai dan senam ritmik dengan transisi gerak yang luwes.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Program Latihan Kebugaran Pribadi & Manajemen Turnamen Sekolah', lingkupMateri: 'Prinsip FITT (Frequency, Intensity, Time, Type), Tes TKJI, dan Sistem Gugur/Setengah Kompetisi', elementName: 'Bergaya Hidup Aktif', tpName: 'Merancang program kebugaran pribadi berprinsip FITT dan mengelola turnamen olahraga antar kelas.' },
      { babTitle: 'Bab 5: Renang Gaya Punggung & Prosedur Keselamatan Air', lingkupMateri: 'Posisi Tubuh Terlentang, Kayuhan Gaya Punggung, dan Teknik Penyelamatan Resusitasi Dasar Tepian', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan renang gaya punggung dengan koordinasi pernapasan serta simulasi pertolongan air.' },
      { babTitle: 'Bab 6: P3K Keadaan Darurat, Pencegahan NAPZA & Kesehatan Reproduksi', lingkupMateri: 'Pertolongan Pertama Patah Tulang/Pingsan (RICE), Pencegahan NAPZA, dan Edukasi Pencegahan PMS/HIV', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Mendemonstrasikan tindakan P3K darurat dan menyusun aksi kampanye antinarkoba di sekolah.' },
    ],
  },
  // SMA Fase E (Kelas 10; 11 & 12 already exist in smaArtsSportsPresets.ts)
  {
    level: 'SMA', grade: 10, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Menerapkan dan mengevaluasi keterampilan gerak dalam permainan invasi, net, lapangan, atletik, pencak silat, senam, aktivitas air, merancang program kebugaran FITT, dan kesehatan reproduksi serta HIV/AIDS.',
    elements: pjokEl(
      'Mengevaluasi dan mengadaptasi keterampilan gerak dalam situasi permainan dan olahraga yang kompleks.',
      'Menerapkan prinsip kepemimpinan, strategi permainan, kerja sama inklusif, dan keadilan.',
      'Merancang dan melaksanakan program aktivitas jasmani berprinsip FITT untuk kebugaran jangka panjang.',
      'Menganalisis peran aktivitas fisik, manajemen stres, pencegahan pergaulan berisiko, dan HIV/AIDS.',
      ['Evaluasi Taktik Permainan Invasi, Net & Lapangan', 'Atletik & Bela Diri Pencak Silat', 'Senam Lantai & Senam Irama'],
      ['Program Kebugaran Jasmani Prinsip FITT', 'Renang Multigaya & Penyelamatan Air', 'Manajemen Stres, Pergaulan Sehat & Pencegahan HIV/AIDS']
    ),
    sem1: [
      { babTitle: 'Bab 1: Analisis Keterampilan & Taktik Permainan Invasi (Sepak Bola & Basket)', lingkupMateri: 'Taktik Transisi Cepat, Screening Basket, Pressing Pertahanan, dan Evaluasi Efektivitas Permainan', elementName: 'Terampil Bergerak', tpName: 'Mengevaluasi dan mengadaptasi keterampilan gerak serta taktik permainan invasi dalam pertandingan.' },
      { babTitle: 'Bab 2: Permainan Net & Lapangan (Bola Voli, Bulu Tangkis & Softball)', lingkupMateri: 'Kombinasi Servis-Blok-Smash Voli, Strategi Ganda Bulu Tangkis, dan Taktik Menyerang-Bertahan Softball', elementName: 'Belajar Melalui Gerak', tpName: 'Menunjukkan peran kepemimpinan dan kolaborasi strategis dalam permainan net serta lapangan.' },
      { babTitle: 'Bab 3: Atletik & Pencak Silat (Efisiensi Gerak & Pengendalian Diri)', lingkupMateri: 'Evaluasi Biomekanika Lari Sprint, Lompat Tinggi/Jauh, dan Rangkaian Teknik Serang-Bela Pencak Silat', elementName: 'Terampil Bergerak', tpName: 'Menganalisis efisiensi gerak atletik dan menerapkan teknik pencak silat dengan pengendalian diri.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Senam Lantai, Gerak Berirama & Perancangan Program Kebugaran FITT', lingkupMateri: 'Rangkaian Senam Ketangkasan, Koreografi Aerobik, dan Desain Program Latihan Berprinsip FITT', elementName: 'Bergaya Hidup Aktif', tpName: 'Merancang dan memantau program kebugaran jasmani pribadi selama semester menggunakan prinsip FITT.' },
      { babTitle: 'Bab 5: Renang Lanjutan & Teknik Pertolongan Kecelakaan di Air', lingkupMateri: 'Kombinasi Gaya Bebas-Dada-Punggung Jarak Menengah dan Penyelamatan Korban Tenggelam Aman', elementName: 'Terampil Bergerak', tpName: 'Mempraktikkan renang efisiensi napas jarak menengah dan prosedur penyelamatan air.' },
      { babTitle: 'Bab 6: Pergaulan Sehat, Manajemen Stres & Pencegahan HIV/AIDS', lingkupMateri: 'Strategi Menjaga Kesehatan Mental dan Fisik Remaja, Kesehatan Reproduksi, serta Pencegahan Penularan HIV/AIDS', elementName: 'Memilih Hidup yang Menyehatkan', tpName: 'Menganalisis dampak pergaulan sehat terhadap pencegahan HIV/AIDS dan kesehatan mental.' },
    ],
  },
];

// =========================================================
// SENI MUSIK (BSKAP 046/2025: Mengalami, Merefleksikan, Berpikir & Bekerja Artistik, Menciptakan, Berdampak)
// =========================================================
const seniEl = (subj: string, m1: string[], m2: string[]) => [
  { name: 'Mengalami (Experiencing)', description: `Mengamati, mendengar/menyaksikan, dan mengenali unsur dasar ${subj} di lingkungan sekitar.`, essentialMaterials: [m1[0]] },
  { name: 'Merefleksikan (Reflecting)', description: `Memberi tanggapan lisan/tulisan atas karya ${subj} pribadi maupun teman secara santun.`, essentialMaterials: [m1[1] || m1[0]] },
  { name: 'Berpikir dan Bekerja Artistik', description: `Mengeksplorasi teknik, medium, dan prosedur berkarya ${subj} secara disiplin.`, essentialMaterials: [m1[2] || m2[0]] },
  { name: 'Menciptakan (Making/Creating)', description: `Menghasilkan karya ${subj} sederhana hingga kompleks sesuai tingkat perkembangan.`, essentialMaterials: [m2[1] || m2[0]] },
  { name: 'Berdampak (Impacting)', description: `Menampilkan dan memaknai karya ${subj} yang menumbuhkan empati serta kebanggaan budaya.`, essentialMaterials: [m2[2] || m2[1] || m2[0]] },
];

const SENI_MUSIK_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 1): Mengenali bunyi alam dan buatan, membedakan ketukan cepat-lambat, tinggi-rendah nada, bernyanyi lagu anak dengan artikulasi jelas, dan memainkan alat musik ritmis sederhana.',
    elements: seniEl('Seni Musik', ['Bunyi Alam & Buatan', 'Irama & Ketukan Tepuk Tangan', 'Bernyanyi Lagu Anak'], ['Tinggi-Rendah Nada Dasar', 'Alat Musik Ritmis Sederhana', 'Penampilan Musik Ceria']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Bunyi Alam, Bunyi Buatan & Warna Suara', lingkupMateri: 'Membedakan Sumber Bunyi Lingkungan, Suara Manusia, dan Suara Benda Sekitar', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi aneka bunyi alam dan buatan serta membedakan warna bunyi sekitar.' },
      { babTitle: 'Bab 2: Mengenal Ketukan & Pola Irama Sederhana', lingkupMateri: 'Ketukan Stabil, Tempo Cepat-Lambat, dan Tepuk Tangan Berirama', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mempraktikkan pola irama sederhana menggunakan tepuk tangan dan anggota tubuh.' },
      { babTitle: 'Bab 3: Bernyanyi Lagu Anak & Lagu Nasional Sederhana', lingkupMateri: 'Sikap Bernyanyi, Pernapasan Alami, Artikulasi Jelas, dan Menyanyi Bersama', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyanyikan lagu anak-anak dengan artikulasi jelas dan ekspresi wajah gembira.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Tinggi-Rendah Nada & Dinamika Lembut-Keras', lingkupMateri: 'Membedakan Nada Tinggi dan Rendah serta Menyanyi dengan Dinamika Keras-Lembut', elementName: 'Mengalami (Experiencing)', tpName: 'Membedakan tinggi-rendah nada dan dinamika bunyi melalui permainan suara.' },
      { babTitle: 'Bab 5: Eksplorasi Alat Musik Ritmis Sederhana', lingkupMateri: 'Memainkan Marakas, Tamborin, Kastanyet, atau Alat Ritmis Daur Ulang Mengiringi Lagu', elementName: 'Menciptakan (Making/Creating)', tpName: 'Memainkan pola irama sederhana menggunakan alat musik ritmis pengiring lagu anak.' },
      { babTitle: 'Bab 6: Pementasan Mini Bernyanyi & Bermusik Bersama', lingkupMateri: 'Kolaborasi Bernyanyi dan Bermain Alat Ritmis di Depan Kelas dengan Percaya Diri', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan lagu anak diiringi musik ritmis sederhana bersama teman secara percaya diri.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 2): Mengelompokkan birama 2/4 dan 3/4, membaca simbol nada sederhana (do-re-mi-fa-sol), memainkan pola melodi pendek dengan pianika/metalofon, dan bernyanyi lagu daerah sederhana.',
    elements: seniEl('Seni Musik', ['Warna Bunyi & Birama 2/4, 3/4', 'Solmisasi Dasar Do-Sol', 'Lagu Daerah Anak Nusantara'], ['Notasi Balok/Angka Sederhana', 'Permainan Alat Melodis Ringan', 'Apresiasi & Konser Kelas']),
    sem1: [
      { babTitle: 'Bab 1: Ragam Bunyi Alat Musik & Birama 2/4 dan 3/4', lingkupMateri: 'Membedakan Alat Musik Pukul, Tiup, Petik serta Merasakan Ketukan Birama 2/4 dan 3/4', elementName: 'Mengalami (Experiencing)', tpName: 'Mengelompokkan bunyi alat musik sederhana dan mengidentifikasi birama 2/4 serta 3/4.' },
      { babTitle: 'Bab 2: Membaca Nada & Solmisasi Dasar (Do–Re–Mi–Fa–Sol)', lingkupMateri: 'Pengenalan Tangga Nada Angka 1-5, Gerak Tangan Curwen, dan Latihan Intonasi', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membaca dan membidik tangga nada dasar do sampai sol dengan intonasi tepat.' },
      { babTitle: 'Bab 3: Bernyanyi Lagu Wajib & Lagu Daerah Anak-Anak', lingkupMateri: 'Pengaturan Napas Frase Lagu, Intonasi, dan Penghayatan Isi Lagu Daerah Anak', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyanyikan lagu daerah anak dan menceritakan pesan moral lagunya dengan bahasa sendiri.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Pola Irama Bervariasi & Nilai Not Penuh-Setengah-Seperempat', lingkupMateri: 'Pengenalan Ketukan 4, 2, dan 1 Ketuk Menggunakan Tepuk Irama dan Benda Sekitar', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membaca dan memainkan kombinasi nilai ketukan not penuh, setengah, dan seperempat.' },
      { babTitle: 'Bab 5: Eksplorasi Alat Musik Melodis Sederhana (Pianika/Glockenspiel)', lingkupMateri: 'Penjarian Dasar Lagu 5 Nada dan Iringan Akord Sederhana Lagu Anak', elementName: 'Menciptakan (Making/Creating)', tpName: 'Memainkan melodi lagu pendek secara tepat pada pianika atau glockenspiel.' },
      { babTitle: 'Bab 6: Pertunjukan Ansambel Kecil Kelas', lingkupMateri: 'Paduan Suara Unisono Kecil Diiringi Pianika dan Perkusi Ritmis Daur Ulang', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan ansambel musik mini bersama teman sebagai wujud apresiasi budaya.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Memahami notasi angka dan balok dasar (birama 4/4), teknik vokal unisono, memainkan alat musik ritmis-melodis, serta mencipta pola irama dua bar.',
    elements: seniEl('Seni Musik', ['Notasi Angka & Balok Dasar', 'Teknik Vokal Unisono', 'Alat Musik Ritmis-Melodis'], ['Mencipta Pola Irama 2 Birama', 'Lagu Daerah & Wajib Nasional', 'Ansambel Musik Sekolah']),
    sem1: [
      { babTitle: 'Bab 1: Unsur Musik (Irama, Melodi, Tempo, Dinamika) & Birama 4/4', lingkupMateri: 'Membaca Tanda Birama 4/4, Tanda Tempo (Largo, Moderato, Allegro), dan Dinamika (p, mf, f)', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi unsur irama, melodi, tempo, dan dinamika pada lagu anak dan nasional.' },
      { babTitle: 'Bab 2: Teknik Vokal Dasar & Bernyanyi Unisono', lingkupMateri: 'Pernapasan Diafragma Sederhana, Phrasering, Artikulasi, dan Kekompakan Unisono', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mempraktikkan pernapasan dan artikulasi bernyanyi unisono lagu wajib nasional.' },
      { babTitle: 'Bab 3: Mengenal Alat Musik Tradisional Nusantara & Cara Memainkannya', lingkupMateri: 'Angklung, Kolintang, Sasando, Gendang, dan Klasifikasi Sumber Bunyi (Idiofon, Membranofon, Kordofon, Aerofon)', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengklasifikasikan alat musik daerah Indonesia berdasarkan sumber bunyi dan cara memainkannya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Bermain Alat Musik Melodis (Pianika/Rekorder Dasar)', lingkupMateri: 'Skala Nada Mayor C=Do, Penjarian Lagu Daerah Sederhana dengan Rekorder/Pianika', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memainkan melodi lagu daerah bertangga nada C mayor dengan teknik penjarian tepat.' },
      { babTitle: 'Bab 5: Kreasi Pola Irama & Melodi Pendek Dua Birama', lingkupMateri: 'Menyusun Pola Ritmis 2 Birama 4/4 dan Melodi 4 Nada dari Pengalaman Sehari-hari', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan motif irama dan melodi pendek dua birama secara mandiri atau berpasangan.' },
      { babTitle: 'Bab 6: Gelar Musik Tradisi & Kreasi Sederhana', lingkupMateri: 'Pagelaran Lagu Daerah Diiringi Ansambel Ritmis dan Melodis Kelas', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan pagelaran musik sederhana yang menumbuhkan rasa cinta budaya daerah.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Mengidentifikasi tangga nada diatonis dan pentatonis (slendro/pelog), menyanyikan lagu dua suara/kanon sederhana, memainkan ansambel gabungan, dan mengkomunikasikan makna lagu.',
    elements: seniEl('Seni Musik', ['Tangga Nada Diatonis & Pentatonis', 'Teknik Bernyanyi Kanon & Dua Suara', 'Ansambel Campuran'], ['Aransemen Pola Irama Nusantara', 'Rekorder & Pianika Lanjut', 'Pentas Apresiasi Musik Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Tangga Nada Diatonis Mayor-Minor & Pentatonis', lingkupMateri: 'Karakter Nuansa Riang Diatonis Mayor, Syahdu Minor, dan Tangga Nada Pentatonis Daerah', elementName: 'Mengalami (Experiencing)', tpName: 'Membedakan karakter suara tangga nada diatonis mayor, minor, dan pentatonis nusantara.' },
      { babTitle: 'Bab 2: Membaca Partitur Notasi Angka & Balok di Kunci G', lingkupMateri: 'Letak Nada pada Paranada Kunci G, Tanda Istirahat, dan Nilai Not Seperdelapan', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membaca melodi lagu sederhana dalam notasi balok kunci G beserta nilai tanda diamnya.' },
      { babTitle: 'Bab 3: Teknik Bernyanyi Kanon & Paduan Suara Dua Suara Sederhana', lingkupMateri: 'Keseimbangan Suara, Menjaga Ketepatan Masuk Kanon, dan Harmoni Dua Suara', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyanyikan lagu kanon dan dua suara sederhana dengan keseimbangan suara yang harmonis.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Permainan Ansambel Campuran (Melodis & Ritmis)', lingkupMateri: 'Pembagian Peran Melodi Utama, Pengiring Akord Pianika/Angklung, dan Ritmis Rebana/Ketipung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memainkan ansambel musik campuran dengan mengikuti aba-aba dirigen dan tempo stabil.' },
      { babTitle: 'Bab 5: Menggubah Lirik & Pola Irama Lagu Bertema Lingkungan', lingkupMateri: 'Menulis Lirik Sederhana Bertema Kebersihan dan Alam di Atas Melodi Baru/Adaptasi', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan lagu sederhana bertema kepedulian lingkungan lengkap dengan iringan ritmis.' },
      { babTitle: 'Bab 6: Konser Mini Pesan Ekologi & Budaya Nusantara', lingkupMateri: 'Penampilan Lagu Ciptaan Siswa dan Lagu Daerah serta Refleksi Umpan Balik Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Mempertunjukkan karya lagu bertema lingkungan dan mendokumentasikan tanggapan apresiatif.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Mengembangkan kepekaan musikal terhadap tempo, irama sinkopasi, akord primer (I-IV-V), bernyanyi lagu daerah/wajib dua suara dengan ekspresi, dan mengaransemen lagu sederhana.',
    elements: seniEl('Seni Musik', ['Interval Nada & Akord Primer (I-IV-V)', 'Paduan Suara Dua Suara Ekspresif', 'Ansambel Lagu Daerah/Nasional'], ['Aransemen Ritmis-Melodis', 'Eksplorasi Musik Nusantara', 'Pertunjukan Musik Kreatif']),
    sem1: [
      { babTitle: 'Bab 1: Interval Nada, Tangga Nada Diatonis & Akord Primer', lingkupMateri: 'Mengenal Jarak Nada (Prim hingga Oktaf) dan Pengenalan Akord C-F-G sebagai Pengiring Lagu', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi interval nada dan penggunaan akord primer sebagai pengiring lagu diatonis.' },
      { babTitle: 'Bab 2: Teknik Bernyanyi Ekspresif Lagu Wajib & Daerah Dua Suara', lingkupMateri: 'Interpretasi Dinamika, Intonasi Harmonisasi Suara 1-2, dan Penguasaan Panggung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyanyikan lagu wajib nasional dan daerah dalam dua suara secara ekspresif dan tepat nada.' },
      { babTitle: 'Bab 3: Apresiasi Ragam Musik Tradisional & Modern Indonesia', lingkupMateri: 'Gamelan, Gondang, Tifa-Totobuang, Sasando, Keroncong, dan Campursari', elementName: 'Merefleksikan (Reflecting)', tpName: 'Membandingkan keunikan instrumen, fungsi sosial, dan karakter musik daerah Nusantara.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Aransemen Sederhana Lagu Daerah untuk Ansambel Kelas', lingkupMateri: 'Menyusun Intro, Pola Pengiring Ritmis, dan Pembagian Melodi pada Lagu Daerah Pilihan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Mengaransemen lagu daerah sederhana untuk dimainkan secara ansambel di kelas.' },
      { babTitle: 'Bab 5: Pembuatan Instrumen Perkusi Kreasi dari Benda Sekitar', lingkupMateri: 'Eksplorasi Resonansi Bahan Daur Ulang untuk Membuat Pengiring Irama Unik', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang instrumen perkusi sederhana dari bahan sekitar dengan warna suara harmonis.' },
      { babTitle: 'Bab 6: Pagelaran Musik Nusantara Berkelanjutan', lingkupMateri: 'Pementasan Ansambel Aransemen Lagu Daerah Menggunakan Instrumen Konvensional & Kreasi', elementName: 'Berdampak (Impacting)', tpName: 'Menggelar pertunjukan musik ansambel Nusantara yang menginspirasi kepedulian budaya dan alam.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengintegrasikan pengetahuan musikalitas (harmoni, bentuk lagu, tanda ekspresi), memainkan ansambel harmonis-melodis-ritmis, dan mencipta komposisi lagu perpisahan atau pesan kebaikan.',
    elements: seniEl('Seni Musik', ['Bentuk & Struktur Lagu (A-B-A)', 'Ansambel Harmonis-Melodis-Ritmis', 'Komposisi Lagu Anak/Remaja'], ['Produksi Karya Musik Sederhana', 'Apresiasi Musik Lintas Budaya', 'Resital Akhir Jenjang SD']),
    sem1: [
      { babTitle: 'Bab 1: Struktur Lagu, Tanda Ekspresi & Harmoni Dasar', lingkupMateri: 'Mengenali Intro, Bait, Refrain, Koda, serta Akord Mayor-Minor dalam Mengiringi Lagu', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis bentuk dan struktur lagu serta harmoni akord pengiring secara akurat.' },
      { babTitle: 'Bab 2: Paduan Suara Ekspresif & Bernyanyi Lagu Multikultural', lingkupMateri: 'Teknik Vokal Paduan Suara Tiga/Dua Suara, Dirigen Dasar (2/4, 3/4, 4/4), dan Ekspresi', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyanyikan lagu multikultural dalam format paduan suara dan mempraktikkan pola dirigen dasar.' },
      { babTitle: 'Bab 3: Ansambel Musik Terpadu (Pianika/Gitar/Rekorder/Perkusi)', lingkupMateri: 'Koordinasi Pembagian Suara Melodi, Bas/Akord, dan Perkusi dalam Repertoar Lengkap', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menilai kekompakan permainan ansambel terpadu serta melakukan perbaikan intonasi dan tempo.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Mencipta Komposisi Lagu Orisinal Bertema Persahabatan', lingkupMateri: 'Menentukan Tema, Membuat Lirik Berima, Menggubah Melodi 8-16 Birama, dan Menuliskan Notasi', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan komposisi lagu pendek bertema persahabatan dan kelulusan secara mandiri/kelompok.' },
      { babTitle: 'Bab 5: Perekaman & Dokumentasi Karya Musik Sederhana', lingkupMateri: 'Teknik Latihan Terstruktur, Tata Letak Panggung, dan Perekaman Audio Karya Siswa', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mendokumentasikan karya musik kelompok secara rapi melalui rekaman audio atau partitur.' },
      { babTitle: 'Bab 6: Resital Musik Akhir Jenjang SD/MI', lingkupMateri: 'Pementasan Karya Orisinal dan Repertoar Daerah di Hadapan Komunitas Sekolah & Orang Tua', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan resital musik kelas yang menyampaikan pesan positif dan kebanggaan budaya.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Memahami teknik vokal unisono dan vokal grup, menganalisis alat musik tradisional dan melodis-harmonis, memainkan ansambel sejenis/campuran, serta bereksperimen ritme dan melodi.',
    elements: seniEl('Seni Musik', ['Teknik Vokal Unisono & Vokal Grup', 'Alat Musik Tradisional & Modern', 'Ansambel Musik Sederhana'], ['Notasi Musik & Tangga Nada', 'Kreasi Aransemen Ritmis Lagu Daerah', 'Apresiasi & Konser Sekolah']),
    sem1: [
      { babTitle: 'Bab 1: Bernyanyi Solo & Unisono dengan Teknik Pernapasan Diafragma', lingkupMateri: 'Teknik Pernapasan Diafragma, Resonansi, Frase, Intonasi, dan Lagu Daerah Nusantara', elementName: 'Mengalami (Experiencing)', tpName: 'Mempraktikkan teknik bernyanyi unisono dengan pernapasan diafragma, artikulasi, dan intonasi tepat.' },
      { babTitle: 'Bab 2: Ragam Alat Musik Tradisional & Ansambel Sejenis', lingkupMateri: 'Klasifikasi Instrumen Nusantara, Memainkan Ansambel Sejenis (Angklung/Rekorder/Suling)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memainkan alat musik tradisional atau melodis sejenis dalam formasi ansambel yang kompak.' },
      { babTitle: 'Bab 3: Membaca Partitur Dasar & Analisis Unsur Estetika Musik', lingkupMateri: 'Tanda Kunci, Garis Paranada, Nilai Not, Dinamika, serta Mengulas Makna Lirik Lagu Daerah', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis unsur musikal dan pesan sosial-budaya pada karya lagu tradisional Nusantara.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Bermain Ansambel Campuran (Melodis, Harmonis & Ritmis)', lingkupMateri: 'Kolaborasi Gitar/Keyboard/Pianika, Rekorder/Vokal, dan Kendang/Kajon dalam Lagu Populer/Daerah', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memainkan ansambel musik campuran dengan keseimbangan bunyi antarperan instrumen.' },
      { babTitle: 'Bab 5: Eksplorasi Ritme & Modifikasi Aransemen Lagu Daerah', lingkupMateri: 'Menggubah Pola Irama Pengiring dan Variasi Tempo pada Lagu Rakyat Daerah Setempat', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan aransemen pola irama dan pengiring harmonis sederhana untuk lagu daerah.' },
      { babTitle: 'Bab 6: Pergelaran Musik Ansambel Kelas VII', lingkupMateri: 'Manajemen Persiapan Pergelaran Sederhana, Tata Panggung, dan Evaluasi Penampilan', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan hasil karya ansambel di sekolah serta merefleksikan dampaknya terhadap apresiasi penonton.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Memahami gaya bernyanyi lagu daerah dan populer Nusantara, menguasai teknik vokal grup dua-tiga suara, memainkan musik tradisional-modern, dan menggubah lagu sederhana.',
    elements: seniEl('Seni Musik', ['Gaya Bernyanyi Lagu Daerah Nusantara', 'Vokal Grup Tiga Suara & Akapela', 'Musik Tradisional Nusantara'], ['Aransemen Vokal & Instrumen', 'Komposisi Lirik & Melodi Remaja', 'Pagelaran Musik Kolaboratif']),
    sem1: [
      { babTitle: 'Bab 1: Gaya & Teknik Bernyanyi Lagu Daerah Nusantara', lingkupMateri: 'Ornamentasi Vokal Daerah (Cengkok, Grenek, Luk), Gaya Unisono Daerah, dan Fungsi Lagu Adat', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi dan mempraktikkan gaya serta ornamentasi bernyanyi lagu daerah Nusantara.' },
      { babTitle: 'Bab 2: Teknik Vokal Grup & Paduan Suara Tiga Suara', lingkupMateri: 'Pembagian Suara Sopran-Alto-Bas/Bariton, Harmonisasi Akord, dan Aransemen Intro-Coda Vokal Grup', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menampilkan aransemen vokal grup multi-suara dengan harmonisasi dan dinamika seimbang.' },
      { babTitle: 'Bab 3: Ansambel Musik Tradisional Nusantara (Gamelan/Talempong/Tifa)', lingkupMateri: 'Pola Permainan Bertingkat (Interlocking), Tangga Nada Pelog-Slendro, dan Etika Bermusik Adat', elementName: 'Merefleksikan (Reflecting)', tpName: 'Memainkan repertoar musik tradisional daerah dan merefleksikan nilai filosofis budayanya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Menggubah Lagu Populer/Nusantara ke Format Ansambel Sekolah', lingkupMateri: 'Progresi Akord Dasar Mayor-Minor, Transposisi Nada Dasar, dan Notasi Partitur Sederhana', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menggubah dan menuliskan partitur aransemen sederhana dari lagu populer atau lagu daerah.' },
      { babTitle: 'Bab 5: Eksplorasi Musik Digital Sederhana & Rekaman Latihan', lingkupMateri: 'Pengenalan DAW/Aplikasi Penulisan Notasi Musik dan Pengaturan Keseimbangan Suara', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memanfaatkan perangkat lunak penulisan notasi atau perekam audio untuk mendokumentasikan aransemen.' },
      { babTitle: 'Bab 6: Pergelaran Vokal Grup & Musik Tradisional-Modern', lingkupMateri: 'Kolaborasi Musik Tradisi dan Modern dalam Tema Bhinneka Tunggal Ika di Panggung Sekolah', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pertunjukan kolaborasi vokal grup dan ansambel dengan pesan kebinekaan.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Memahami ragam genre musik modern Indonesia dan dunia, merancang aransemen lagu lintas gaya, menghasilkan komposisi lagu orisinal, dan memproduksi pergelaran musik kelas.',
    elements: seniEl('Seni Musik', ['Ragam Genre Musik Modern & Nusantara', 'Improvisasi & Aransemen Lintas Gaya', 'Komposisi Lagu Orisinal'], ['Produksi Audio & Partitur', 'Kritik & Apresiasi Karya Musik', 'Pergelaran Musik Akhir SMP']),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Genre Musik Pop, Jazz, Rock, Keroncong & Dangdut Kontemporer', lingkupMateri: 'Karakter Ritme, Instrumen Khas, Progresi Akord, dan Tokoh Musik Indonesia', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis karakteristik ritme, harmoni, dan instrumentasi ragam genre musik modern dan Nusantara.' },
      { babTitle: 'Bab 2: Teknik Improvisasi Melodi & Vokal Solo Berkarakter', lingkupMateri: 'Teknik Phrasering, Improvisasi Pentatonis dan Diatonis, serta Ekspresi Panggung Solo', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyajikan pertunjukan vokal solo atau instrumen dengan improvisasi yang selaras.' },
      { babTitle: 'Bab 3: Penulisan Kritik & Apresiasi Musik Berbasis Unsur Musikal', lingkupMateri: 'Struktur Ulasan Karya Musik (Deskripsi, Analisis Formal, Interpretasi, Evaluasi)', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyusun ulasan kritis dan objektif terhadap karya pertunjukan musik secara tertulis.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Lagu Orisinal & Aransemen Ensemble Penuh', lingkupMateri: 'Komposisi Melodi, Lirik Bermakna Sosial, Progresi Harmoni, dan Aransemen Instrumen', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya lagu orisinal berstruktur utuh lengkap dengan aransemen ansambelnya.' },
      { babTitle: 'Bab 5: Manajemen Produksi Pertunjukan & Tata Suara Dasar', lingkupMateri: 'Penyusunan Rundown, Penempatan Mikrofon/Sound System Sederhana, dan Publikasi Acara', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merencanakan tata suara, tata panggung, dan organisasi produksi konser sekolah.' },
      { babTitle: 'Bab 6: Konser Apresiasi & Gelar Karya Akhir Jenjang SMP', lingkupMateri: 'Pagelaran Karya Ciptaan Kelas IX dan Refleksi Perjalanan Musikal Selama Tiga Tahun', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pergelaran musik akhir jenjang SMP secara kolaboratif dan bermakna.' },
    ],
  },
  // SMA Fase E & F (10, 11, 12)
  {
    level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengeksplorasi unsur dan konteks budaya musik tradisi maupun modern, menguasai kepekaan bunyi dan musikalisasi, serta menciptakan karya musik kolaboratif yang berdampak positif.',
    elements: seniEl('Seni Musik', ['Eksplorasi Bunyi Tradisi & Modern', 'Apresiasi Estetis Karya Musik', 'Musikalisasi Puisi & Aransemen'], ['Produksi Karya Musik Kolaboratif', 'Teknologi Audio Dasar', 'Pergelaran Musik Fase E']),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Musik Tradisional Nusantara & Fungsi Ritual-Sosialnya', lingkupMateri: 'Fungsi Sakral, Hiburan, Komunikasi, dan Sistem Tangga Nada Pelog-Slendro/Lokal', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis unsur musikal serta fungsi sosial-budaya musik tradisional Nusantara dan mancanegara.' },
      { babTitle: 'Bab 2: Musik Non-Tradisi (Modern/Kontemporer) & Eksplorasi Bunyi Baru', lingkupMateri: 'Karakter Harmoni Modern, Eksplorasi Bunyi Non-Konvensional (Found Objects), dan Teknik Kolaborasi', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengeksplorasi sumber bunyi konvensional dan non-konvensional dalam karya musik bersama.' },
      { babTitle: 'Bab 3: Kritik Musik & Musikalisasi Puisi', lingkupMateri: 'Menerjemahkan Suasana Puisi ke dalam Akord, Tempo, Dinamika, dan Melodi Musikalisasi', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengapresiasi karya musik lintas zaman dan merancang aransemen musikalisasi puisi bermakna.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Kreasi Aransemen Kolaborasi Musik Tradisi dan Modern', lingkupMateri: 'Fusi Instrumen Tradisional Daerah dengan Instrumen Band/Kamar Modern', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan aransemen musik fusi antara instrumen tradisional dan modern secara harmonis.' },
      { babTitle: 'Bab 5: Dasar Produksi Audio Digital & Partitur Komposisi', lingkupMateri: 'Penulisan Skor Digital (MuseScore/Noteflight) dan Perekaman Multitrack Sederhana', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menghasilkan rekaman audio dan partitur digital sebagai dokumentasi karya cipta musik.' },
      { babTitle: 'Bab 6: Pergelaran Musik Kolaboratif & Kampanye Budaya Sekolah', lingkupMateri: 'Pelaksanaan Konser Karya Fusi Tradisi-Modern di Sekolah beserta Evaluasi Dampak Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan konser musik kolaboratif yang menggugah kesadaran apresiasi budaya generasi muda.' },
    ],
  },
  {
    level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Memperdalam analisis musik pertunjukan dan musik populer global, mengembangkan komposisi atau aransemen orisinal lintas disiplin, serta mengelola proyek pertunjukan musik.',
    elements: seniEl('Seni Musik', ['Analisis Harmoni & Kontrapung Dasar', 'Musik Pertunjukan & Lintas Budaya', 'Komposisi Musik Kontemporer'], ['Manajemen Produksi Pertunjukan', 'Musik Film/Teater/Multimedia', 'Resital Karya Fase F']),
    sem1: [
      { babTitle: 'Bab 1: Analisis Musik Barat, Asia & Nusantara dalam Konteks Sejarah', lingkupMateri: 'Perkembangan Musik Barok-Klasik-Romantik-Modern serta Komparasi Tradisi Musik Asia', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis perkembangan gaya musik lintas zaman dan budaya berdasarkan struktur harmoninya.' },
      { babTitle: 'Bab 2: Harmoni Lanjut, Modulasi & Teknik Aransemen Ansambel Besar', lingkupMateri: 'Akord Tujuh (7th), Modulasi Sederhana, Penataan Tekstur Polifoni-Homofoni dalam Aransemen', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan teknik harmoni lanjut dan tekstur musik dalam mengaransemen repertoar kelompok.' },
      { babTitle: 'Bab 3: Musik sebagai Media Ekspresi Sosial & Psikologi Pendengar', lingkupMateri: 'Kajian Dampak Musik bagi Regulasi Emosi, Kampanye Sosial, dan Kesehatan Mental', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi peran karya musik sebagai medium pesan sosial dan kesejahteraan psikologis.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Komposisi Musik Ilustrasi (Film Pendek / Teater)', lingkupMateri: 'Leitmotif, Foley, Pengaturan Atmosfer Ketegangan-Haru, dan Sinkronisasi Audio-Visual', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan komposisi musik ilustrasi orisinal untuk mendukung karya film pendek atau teater.' },
      { babTitle: 'Bab 5: Manajemen Proyek Pertunjukan & Kurasi Repertoar', lingkupMateri: 'Proposal Event Musik, Penjadwalan Latihan, Tata Cahaya-Suara, dan Promosi Digital', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyusun proposal dan tata kelola produksi pergelaran seni musik di sekolah/komunitas.' },
      { babTitle: 'Bab 6: Pagelaran Musik Tematik & Refleksi Artistik', lingkupMateri: 'Konser Karya Aransemen dan Ilustrasi Musik Lintas Disiplin dengan Diskusi Pascapertunjukan', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pertunjukan musik tematik yang berdampak positif bagi komunitas sekolah.' },
    ],
  },
  {
    level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menguasai penciptaan dan penyajian karya musik mandiri berkarakter orisinal, mengkritisi fenomena industri dan etika hak cipta musik, serta menggelar resital akhir jenjang SMA.',
    elements: seniEl('Seni Musik', ['Estetika & Etika Hak Cipta Musik', 'Industri Kreatif & Musik Digital', 'Penyajian Musik Virtuoso/Orisinal'], ['Produksi Rekaman & Mastering Dasar', 'Kuratela & Kritik Musik Lanjut', 'Resital Akhir Jenjang SMA']),
    sem1: [
      { babTitle: 'Bab 1: Ekosistem Industri Musik, Hak Cipta (HAKI) & Etika AI Musik', lingkupMateri: 'Lisensi Royalti Karya Cipta, Distribusi Musik Digital, dan Etika Penggunaan AI dalam Musik', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis perlindungan hak kekayaan intelektual serta tantangan etika dalam industri musik modern.' },
      { babTitle: 'Bab 2: Interpretasi Mendalam & Teknik Penampilan Repertoar Pilihan', lingkupMateri: 'Penguasaan Teknis Vokal/Instrumen Tingkat Lanjut, Artikulasi Gaya, dan Komunikasi Panggung', elementName: 'Mengalami (Experiencing)', tpName: 'Menampilkan repertoar musik pilihan dengan interpretasi artistik yang matang dan komunikatif.' },
      { babTitle: 'Bab 3: Penulisan Kritik Musik Ilmiah & Kurasi Program Resital', lingkupMateri: 'Penulisan Esai Estetika Musik, Program Notes Resital, dan Konsep Kuratorial', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyusun naskah kuratorial dan ulasan kritis sebagai landasan konsep karya tugas akhir.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Produksi Karya Tugas Akhir Komposisi / Aransemen Mandiri', lingkupMateri: 'Penyusunan Lagu/Komposisi Orisinal Beridentitas Pribadi atau Aransemen Khusus Resital', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menghasilkan karya musik orisinal atau aransemen matang beserta partitur dan rekaman master.' },
      { babTitle: 'Bab 5: Finalisasi Produksi Panggung, Tata Akustik & Dokumentasi', lingkupMateri: 'Gladi Resik Terpadu, Soundcheck Akustik, dan Produksi Konten Dokumentasi Karya', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengelola persiapan teknis panggung dan dokumentasi audio-visual berstandar pertunjukan.' },
      { babTitle: 'Bab 6: Resital Karya Akhir Seni Musik Jenjang SMA/MA', lingkupMateri: 'Penyelenggaraan Resital Musik Terbuka, Pameran Portofolio Audio, dan Refleksi Karier Seni', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan resital karya akhir musik yang menginspirasi masyarakat dan ekosistem budaya.' },
    ],
  },
];

// =========================================================
// SENI RUPA (SD 1-6, SMP 7-9, SMA 10 — SMA 11-12 exists in smaArtsSportsPresets.ts)
// =========================================================
const SENI_RUPA_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 1): Mengenali unsur rupa (garis, bentuk geometris-organik, warna primer), menggambar ekspresif, menggunting-menempel kolase, serta mengenal tekstur benda sekitar.',
    elements: seniEl('Seni Rupa', ['Titik, Garis & Bentuk Dasar', 'Warna Primer & Sekunder', 'Kolase & Bentuk Tiga Dimensi'], ['Tekstur Permukaan Benda', 'Menggambar Ekspresif Lingkungan', 'Pameran Karya Kelas']),
    sem1: [
      { babTitle: 'Bab 1: Garis, Bentuk Geometris & Bentuk Organik di Sekitar Kita', lingkupMateri: 'Mengenal Garis Lurus, Lengkung, Zig-Zag serta Bentuk Lingkaran, Segitiga, dan Bentuk Alam', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi aneka garis dan bentuk dasar pada benda-benda di sekitar sekolah dan rumah.' },
      { babTitle: 'Bab 2: Eksplorasi Warna Primer (Merah, Kuning, Biru) & Campurannya', lingkupMateri: 'Mencampur Cat Air/Krayon Warna Primer Menjadi Warna Sekunder Secara Gembira', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengeksplorasi pencampuran warna primer dan sekunder pada gambar ekspresif.' },
      { babTitle: 'Bab 3: Menggunting, Merobek & Menempel Kolase Sederhana', lingkupMateri: 'Kolase Kertas Warna, Daun Kering, dan Biji-Bijian dengan Aman', elementName: 'Menciptakan (Making/Creating)', tpName: 'Membuat karya kolase dari kertas atau bahan alam sekitar secara rapi dan aman.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Mengenal Tekstur Kasar dan Halus (Teknik Gosok/Frottage)', lingkupMateri: 'Meraba Tekstur Kulit Kayu, Koin, Daun, dan Merekam Jejak Tekstur di Atas Kertas', elementName: 'Mengalami (Experiencing)', tpName: 'Membedakan tekstur kasar dan halus melalui teknik gosok (frottage) pada permukaan kertas.' },
      { babTitle: 'Bab 5: Membentuk Karya 3D Sederhana dari Plastisin / Tanah Liat', lingkupMateri: 'Memilin, Memijit, dan Membentuk Hewan atau Buah 3 Dimensi Sederhana', elementName: 'Menciptakan (Making/Creating)', tpName: 'Membentuk karya tiga dimensi sederhana dari plastisin atau bahan lunak alami.' },
      { babTitle: 'Bab 6: Bercerita Tentang Karyaku & Pameran Dinding Kelas', lingkupMateri: 'Memajang Karya Seni di Kelas dan Menceritakan Alasan Pemilihan Warna serta Bentuk', elementName: 'Berdampak (Impacting)', tpName: 'Menceritakan isi karya pribadi dan menghargai hasil karya teman dengan santun.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 2): Menggunakan kombinasi garis, bentuk, warna panas-dingin, teknik cetak cap (stempel alam), membuat topeng/boneka kertas, dan mengekspresikan ide lingkungan sekitar.',
    elements: seniEl('Seni Rupa', ['Warna Panas-Dingin & Pola Garis', 'Cetak Tinggi/Stempel Bahan Alam', 'Bentuk Organik 2D & 3D'], ['Rancangan Pola Ulang (Pattern)', 'Karya Kerajinan Topeng Kertas', 'Apresiasi Karya Bersama']),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Warna Panas-Dingin & Pola Pengulangan (Pattern)', lingkupMateri: 'Membedakan Nuansa Warna Panas dan Dingin serta Membuat Pola Berulang pada Gambar', elementName: 'Mengalami (Experiencing)', tpName: 'Menggunakan warna panas dan dingin serta pola bentuk berulang dalam gambar dekoratif.' },
      { babTitle: 'Bab 2: Teknik Cetak Stempel Sederhana dari Bahan Alam', lingkupMateri: 'Mencetak Pola Menggunakan Pelepah Pisang, Kentang, atau Daun Berurat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membuat karya cetak cap sederhana menggunakan bahan alam di lingkungan sekitar.' },
      { babTitle: 'Bab 3: Menggambar Pengalaman Bersama Keluarga & Alam', lingkupMateri: 'Komposisi Tokoh Sederhana, Latar Alam, dan Pewarnaan Merata dengan Krayon/Pensil Warna', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menggambar pengalaman bersama keluarga dengan komposisi yang jelas dan penuh warna.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Mengenal Keseimbangan Simetris melalui Karya Gunting-Lipat', lingkupMateri: 'Membuat Ornamen Simetris dan Mengenal Sumbu Lipat pada Kertas Hias', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menciptakan hiasan kertas bercorak simetris melalui teknik melipat dan menggunting.' },
      { babTitle: 'Bab 5: Membuat Topeng Karakter / Boneka Kardus Bekas', lingkupMateri: 'Mengubah Kardus atau Kertas Tebal Menjadi Topeng Ekspresi Lucu untuk Bercerita', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merakit karya topeng atau boneka 3D sederhana memanfaatkan kardus dan bahan bekas bersih.' },
      { babTitle: 'Bab 6: Pameran Mini "Indahnya Lingkunganku"', lingkupMateri: 'Menata Hasil Karya Satu Tahun dan Memberikan Apresiasi Bintang kepada Karya Teman', elementName: 'Berdampak (Impacting)', tpName: 'Menyajikan karya seni rupa bertema keindahan lingkungan dan memberikan pujian membangun.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Memahami prinsip keseimbangan, ritme visual, dan tekstur nyata-semu, teknik gambar perspektif sederhana (jauh-dekat), seni dekoratif daerah, serta patung lunak atau keramik sederhana.',
    elements: seniEl('Seni Rupa', ['Keseimbangan & Ritme Visual', 'Gambar Perspektif Sederhana', 'Seni Dekoratif Nusantara'], ['Tekstur Nyata & Semu', 'Konstruksi Karya 3D Daur Ulang', 'Pameran Karya Tematik']),
    sem1: [
      { babTitle: 'Bab 1: Prinsip Keseimbangan & Ritme dalam Gambar Dekoratif', lingkupMateri: 'Motif Tumbuhan, Hewan, dan Pola Geometris Nusantara dalam Komposisi Seimbang', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi keseimbangan dan irama pengulangan motif pada ragam hias Nusantara.' },
      { babTitle: 'Bab 2: Kesan Ruang (Jauh-Dekat) & Gradasi Warna', lingkupMateri: 'Teknik Menggambar Benda Besar di Depan dan Kecil di Belakang serta Gradasi Krayon/Cat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan kesan ruang jauh-dekat dan gradasi warna pada lukisan pemandangan.' },
      { babTitle: 'Bab 3: Mengenal Seni Cetak Grafis Dasar (Stensil & Monoprint)', lingkupMateri: 'Membuat Cetakan Stensil Kertas dan Cetakan Tunggal Menggunakan Kaca/Mika Aman', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menghasilkan karya grafis sederhana menggunakan teknik stensil atau monoprint.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Eksplorasi Tekstur Nyata & Tekstur Semu pada Lukisan', lingkupMateri: 'Membuat Tekstur Nyata dari Pasir/Serbuk Kayu dan Efek Garis Tekstur Semu', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membedakan dan memadukan tekstur nyata serta semu dalam karya dua dimensi.' },
      { babTitle: 'Bab 5: Membangun Miniatur Benda 3D dari Bahan Daur Ulang', lingkupMateri: 'Merancang Bangunan/Kendaraan Sederhana Menggunakan Botol, Kardus, dan Lem Aman', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan konstruksi karya tiga dimensi fungsional dari bahan daur ulang lingkungan.' },
      { babTitle: 'Bab 6: Apresiasi Karya & Pameran Bertema Budaya Lokal', lingkupMateri: 'Menulis Kartu Deskripsi Karya Singkat dan Mengapresiasi Karya Seni Daerah', elementName: 'Berdampak (Impacting)', tpName: 'Menyajikan karya seni rupa bertema budaya lokal lengkap dengan deskripsi maknanya.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Menguasai proporsi gambar bentuk, teknik mozaik dan montase, konstruksi karya daur ulang (plastik/kertas bubur), dasar seni kriya anyaman atau batik jumputan, serta komik pendek.',
    elements: seniEl('Seni Rupa', ['Sketsa Proporsi & Gambar Bentuk', 'Mozaik, Montase & Komik Edukasi', 'Kriya Batik Ikat Celup (Jumputan)'], ['Konstruksi Bubur Kertas 3D', 'Desain Poster Lingkungan', 'Pameran & Ulasan Karya']),
    sem1: [
      { babTitle: 'Bab 1: Menggambar Sketsa Bentuk & Proporsi Benda Rumah Tangga', lingkupMateri: 'Mengamati Proporsi Tinggi-Lebar Benda Kubistis dan Silindris serta Bayangan Dasar', elementName: 'Mengalami (Experiencing)', tpName: 'Menggambar sketsa bentuk benda kubistis dan silindris dengan memperhatikan proporsi.' },
      { babTitle: 'Bab 2: Mengolah Sampah Plastik & Bubur Kertas Menjadi Karya 3D', lingkupMateri: 'Teknik Papier-Mâché (Bubur Kertas) Membentuk Wadah, Topeng, atau Hiasan Meja', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengolah limbah kertas menjadi karya kriya tiga dimensi yang kokoh dan estetis.' },
      { babTitle: 'Bab 3: Mengenal Seni Kriya Ikat Celup (Batik Jumputan)', lingkupMateri: 'Teknik Melipat, Mengikat Karet/Tali, dan Pewarnaan Kain dengan Motif Kontras', elementName: 'Menciptakan (Making/Creating)', tpName: 'Membuat kain motif ikat celup (jumputan) dengan pola simetris atau radial yang menarik.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Membuat Komik Strip Edukatif 4 Panel', lingkupMateri: 'Perancangan Tokoh Sederhana, Balon Kata, Alur Cerita Kebersihan/Persahabatan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang komik strip empat panel yang menyampaikan pesan kebaikan secara visual.' },
      { babTitle: 'Bab 5: Desain Mozaik & Montase dari Kertas Majalah/Alam', lingkupMateri: 'Menyusun Kepingan Kecil Seragam (Mozaik) dan Merangkai Potongan Gambar Baru (Montase)', elementName: 'Merefleksikan (Reflecting)', tpName: 'Membandingkan teknik kolase, mozaik, dan montase dalam menyampaikan gagasan visual.' },
      { babTitle: 'Bab 6: Pameran Karya Kriya Ramah Lingkungan', lingkupMateri: 'Penataan Stan Pameran Kelas dan Presentasi Proses Pengolahan Bahan Daur Ulang', elementName: 'Berdampak (Impacting)', tpName: 'Menggelar pameran karya kriya ramah lingkungan untuk menginspirasi pengurangan sampah plastik.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Menerapkan prinsip seni rupa (kesatuan, kontras, penekanan/focal point), teknik menggambar ragam hias Nusantara, seni kriya anyaman, dan makrame sederhana.',
    elements: seniEl('Seni Rupa', ['Prinsip Seni: Kontras & Penekanan', 'Ragam Hias Flora, Fauna & Figuratif', 'Seni Kriya Makrame & Anyaman'], ['Gambar Ilustrasi Cerita Rakyat', 'Cetak Relief Karet/Spon', 'Pameran Seni Budaya Sekolah']),
    sem1: [
      { babTitle: 'Bab 1: Prinsip Kesatuan, Kontras & Penekanan dalam Komposisi', lingkupMateri: 'Menentukan Pusat Perhatian (Focal Point), Kontras Warna Komplementer, dan Keseimbangan Asimetris', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis prinsip kesatuan, kontras, dan penekanan pada karya seni rupa dua dimensi.' },
      { babTitle: 'Bab 2: Menggambar Ragam Hias Tradisional Nusantara', lingkupMateri: 'Stilasi Motif Flora, Fauna, dan Geometris Daerah Setempat untuk Media Kertas/Kayu', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menggambar ragam hias Nusantara dengan teknik stilasi motif secara teliti dan kreatif.' },
      { babTitle: 'Bab 3: Seni Kriya Simpul Makrame & Anyaman Dua/Tiga Sumbu', lingkupMateri: 'Simpul Kepala, Simpul Pipih Ganda, Anyaman Sasag dan Anyaman Bintang Bambu/Kertas', elementName: 'Menciptakan (Making/Creating)', tpName: 'Membuat karya kriya fungsional menggunakan teknik simpul makrame atau anyaman dasar.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Menggambar Ilustrasi Cerita Rakyat Nusantara', lingkupMateri: 'Visualisasi Adegan Tokoh, Kostum Adat, Ekspresi, dan Latar Cerita Nusantara', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan gambar ilustrasi cerita rakyat dengan ketepatan ekspresi tokoh dan latar budaya.' },
      { babTitle: 'Bab 5: Eksplorasi Cetak Relief (Spon Eva / Karet Lino Aman)', lingkupMateri: 'Membuat Acuan Cetak Sederhana, Pemberian Tinta Merata, dan Edisi Cetak Kertas', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menghasilkan karya cetak tinggi (relief print) bertema ragam hias daerah.' },
      { babTitle: 'Bab 6: Pameran Karya Ragam Hias & Kriya Tradisi', lingkupMateri: 'Kurasi Karya Terbaik Kelas, Label Karya, dan Dialog Apresiasi dengan Tamu Sekolah', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pameran kriya dan ilustrasi Nusantara serta mengomunikasikan nilai budayanya.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengintegrasikan unsur dan prinsip rupa dalam seni lukis ekspresif, patung konstruktif/relief, desain poster kampanye sosial, dan penyelenggaraan pameran akhir jenjang.',
    elements: seniEl('Seni Rupa', ['Komposisi Seni Lukis Ekspresif', 'Desain Poster & Tipografi Dasar', 'Seni Patung Konstruksi / Relief'], ['Anyaman Nusantara Lanjut', 'Kurasi & Tata Pamer Sederhana', 'Pameran Karya Akhir SD']),
    sem1: [
      { babTitle: 'Bab 1: Seni Lukis Ekspresif & Pemaknaan Tema Lingkungan/Sosial', lingkupMateri: 'Teknik Kuas Basah-Kering Cat Akrilik/Poster, Pencampuran Nuansa Warna, dan Komposisi Dinamis', elementName: 'Mengalami (Experiencing)', tpName: 'Melukis karya dua dimensi bertema sosial atau lingkungan dengan penguasaan warna dan komposisi.' },
      { babTitle: 'Bab 2: Desain Poster Kampanye Sosial & Tipografi Dasar', lingkupMateri: 'Keterbacaan Huruf Judul, Hierarki Visual, Ilustrasi Pesan, dan Prinsip Poster Efektif', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang poster kampanye positif dengan perpaduan tipografi dan ilustrasi yang komunikatif.' },
      { babTitle: 'Bab 3: Seni Kriya Anyaman Fungsional & Pola Nusantara', lingkupMateri: 'Merancang Benda Pakai Sederhana (Tempat Pensil/Tatakan) dari Bahan Alam/Kertas Bekas', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membuat karya kriya anyaman fungsional dengan kerapian struktur dan penyelesaian akhir.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Mengenal Seni Patung & Relief Figuratif/Abstrak', lingkupMateri: 'Teknik Memahat Sabun/Gips Lunak atau Membentuk Konstruksi Kawat-Kertas Tiga Dimensi', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya patung atau relief sederhana dengan memperhatikan proporsi ruang 3D.' },
      { babTitle: 'Bab 5: Penulisan Apresiasi Karya & Perencanaan Tata Pamer', lingkupMateri: 'Menilai Unsur Estetika Karya Teman secara Objektif, Pembuatan Katalog Pameran Mini', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyusun katalog pameran dan memberikan ulasan apresiatif terhadap karya rupa teman.' },
      { babTitle: 'Bab 6: Pameran Karya Akhir Jenjang SD/MI', lingkupMateri: 'Penataan Galeri Kelas, Presentasi Portofolio Siswa, dan Penggalangan Kesadaran Sosial-Ekologi', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pameran karya akhir jenjang SD secara mandiri dan kolaboratif.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menguasai gambar alam benda (still life) dengan arsiran gelap-terang, ragam hias Nusantara di berbagai media, desain tipografi/logo, serta berkarya dari bahan alam sekitar.',
    elements: seniEl('Seni Rupa', ['Menggambar Flora, Fauna & Alam Benda', 'Desain Ragam Hias pada Tekstil/Kayu', 'Tipografi & Desain Logo Sekolah'], ['Berkarya dari Bahan Alam Sekitar', 'Ulasan Unsur & Prinsip Rupa', 'Pameran Kelas VII']),
    sem1: [
      { babTitle: 'Bab 1: Menggambar Alam Benda, Flora & Fauna (Perspektif & Arsiran)', lingkupMateri: 'Komposisi Asimetris, Proporsi, Teknik Arsiran (Hatching, Cross-Hatching, Dusel), dan Gelap Terang', elementName: 'Mengalami (Experiencing)', tpName: 'Menggambar alam benda, flora, dan fauna dengan teknik arsir pencahayaan yang proporsional.' },
      { babTitle: 'Bab 2: Menggambar Ragam Hias pada Media Tekstil & Kayu', lingkupMateri: 'Penerapan Motif Ragam Hias Daerah pada Tas Kain/Kaus (Cat Tekstil) atau Talenan Kayu', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan motif ragam hias Nusantara pada media tekstil atau kayu dengan teknik pewarnaan tepat.' },
      { babTitle: 'Bab 3: Mengamati & Mengulas Unsur-Prinsip Rupa Karya Daerah', lingkupMateri: 'Identifikasi Garis, Warna, Ruang, Irama, dan Harmoni pada Karya Kriya Tradisional Daerah', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis unsur dan prinsip desain yang terkandung dalam karya seni rupa daerah setempat.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Tipografi Ekspresif & Perancangan Logo Sederhana', lingkupMateri: 'Anatomi Huruf Serif-Sans Serif-Dekoratif, Simplifikasi Bentuk, dan Logo Kegiatan Sekolah', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang tipografi dan logo sederhana berkarakter komunikatif untuk kegiatan kelas/ekstrakurikuler.' },
      { babTitle: 'Bab 5: Eksplorasi Karya Kriya/Rupa Berbasis Bahan Alam Lokal', lingkupMateri: 'Pemanfaatan Serat Alam, Bambu, Tanah Liat, atau Pewarna Alami Menjadi Karya Seni Bernilai', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menghasilkan karya rupa terapan dari material alam atau limbah organik daerah setempat.' },
      { babTitle: 'Bab 6: Pameran Mini & Jurnal Refleksi Visual Kelas VII', lingkupMateri: 'Tata Pamer Kelas, Display Karya 2D-3D, dan Presentasi Makna Karya kepada Pengunjung', elementName: 'Berdampak (Impacting)', tpName: 'Menyajikan pameran karya seni rupa kelas VII yang menumbuhkan rasa cinta budaya lokal.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Menggambar model/perspektif 1-2 titik hilang, menggambar ilustrasi/komik, membuat desain poster manual & digital, serta mengolah ragam hias kriya tradisi (batik/ukir dasar).',
    elements: seniEl('Seni Rupa', ['Gambar Perspektif 1-2 Titik Hilang', 'Ilustrasi & Komik Karakter Remaja', 'Poster Manual & Desain Digital'], ['Kriya Ragam Hias (Batik/Stensil)', 'Apresiasi Seni Rupa Nusantara', 'Pameran Tematik Kelas VIII']),
    sem1: [
      { babTitle: 'Bab 1: Gambar Model & Perspektif Satu-Dua Titik Hilang', lingkupMateri: 'Garis Horison, Titik Hilang (Vanishing Point), Sudut Pandang Mata Burung/Normal/Katak', elementName: 'Mengalami (Experiencing)', tpName: 'Menggambar ruang arsitektur sederhana dan model menggunakan prinsip perspektif 1–2 titik hilang.' },
      { babTitle: 'Bab 2: Menggambar Ilustrasi Buku & Komik Edukatif', lingkupMateri: 'Proporsi Tubuh Manusia Dasar, Anatomi Ekspresi Wajah, Komik Strip/Halaman Bertema Sosial', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya ilustrasi dan komik bertema keseharian remaja dengan alur visual jelas.' },
      { babTitle: 'Bab 3: Mengenal Teknik Batik Tulis/Cap Sederhana & Kriya Daerah', lingkupMateri: 'Alat Canting/Cap Kertas, Lilin Malam/Alternatif Dingin, Pewarnaan Colet/Celup, dan Filosopi Motif', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mempraktikkan dasar membatik atau kriya ragam hias dengan memperhatikan filosofi motifnya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Desain Poster Layanan Masyarakat (Manual & Digital)', lingkupMateri: 'Grid Layout, Kontras Warna, Semboyan Persuasif, dan Pengolahan Grafis Digital Sederhana', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menghasilkan desain poster layanan masyarakat tentang isu lingkungan atau anti-perundungan.' },
      { babTitle: 'Bab 5: Apresiasi Seni Rupa Tradisi & Modern Indonesia', lingkupMateri: 'Mengenal Aliran Seni Lukis Indonesia (Raden Saleh, Affandi, Sudjojono) dan Kontemporer', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis pesan, gaya, dan latar sejarah maestro seni rupa Indonesia secara kritis.' },
      { babTitle: 'Bab 6: Pameran Poster & Ilustrasi Kampanye Positif Sekolah', lingkupMateri: 'Kurasi Karya Kampanye Visual, Pengaturan Sirkulasi Galeri Sekolah, dan Penilaian Pengunjung', elementName: 'Berdampak (Impacting)', tpName: 'Menggelar pameran kampanye visual di lingkungan sekolah untuk mendorong perubahan perilaku positif.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Menguasai teknik seni lukis berbagai aliran, seni patung figuratif/abstrak, seni grafis cetak tinggi/saring (sablon sederhana), serta manajemen kuratorial pameran akhir jenjang.',
    elements: seniEl('Seni Rupa', ['Seni Lukis (Realis, Ekspresionis, Abstrak)', 'Seni Patung Konstruksi & Pahat Lunak', 'Seni Grafis (Cetak Tinggi & Cetak Saring)'], ['Kritik Seni Rupa Terstruktur', 'Desain Produk Kemasan Kreatif', 'Pameran Akhir Jenjang SMP']),
    sem1: [
      { babTitle: 'Bab 1: Seni Lukis (Gaya, Media Kanvas & Eksplorasi Teknik)', lingkupMateri: 'Aliran Naturalis, Impresionis, Ekspresionis, Kubisme; Teknik Plakat, Aquarel, dan Pointilis', elementName: 'Mengalami (Experiencing)', tpName: 'Membandingkan aliran seni lukis dan melukis di atas kanvas atau media alternatif sesuai gaya pilihan.' },
      { babTitle: 'Bab 2: Seni Patung (Teknik Butsir, Pahat Lunak & Konstruksi)', lingkupMateri: 'Patung Figuratif, Dekoratif, Non-Figuratif; Pematungan Tanah Liat, Sabun/Gips, dan Bahan Daur Ulang', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya seni patung tiga dimensi berkarakter unik dengan keseimbangan massa yang baik.' },
      { babTitle: 'Bab 3: Kritik Karya Seni Rupa Empat Tahap Feldman', lingkupMateri: 'Menulis Apresiasi Deskripsi, Analisis Formal, Interpretasi Makna, dan Evaluasi Nilai Karya', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyusun teks kritik seni rupa terhadap karya teman maupun pameran secara objektif.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Seni Grafis (Cetak Tinggi Lino/Karet & Cetak Saring Sederhana)', lingkupMateri: 'Membuat Acuan Cetak Tinggi dan Praktik Sablon Sederhana (Cetak Saring) pada Media Kertas/Kain', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memproduksi edisi karya seni grafis cetak tinggi atau cetak saring dengan hasil cetakan tajam.' },
      { babTitle: 'Bab 5: Desain Produk Kreatif & Kemasan Ramah Lingkungan', lingkupMateri: 'Desain Fungsional berbasis Design Thinking, Jaring-Jaring Kemasan, dan Identitas Visual Produk', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang desain produk atau kemasan ramah lingkungan yang estetis dan solutif.' },
      { babTitle: 'Bab 6: Pameran Karya Akhir Jenjang SMP/MTs', lingkupMateri: 'Pembentukan Panitia Kurator, Penyusunan Katalog, Tata Cahaya-Display, dan Evaluasi Publik', elementName: 'Berdampak (Impacting)', tpName: 'Mengorganisir dan melaksanakan pameran seni rupa akhir jenjang SMP secara profesional.' },
    ],
  },
  // SMA Fase E (Kelas 10; Kelas 11 & 12 already exist in smaArtsSportsPresets.ts)
  {
    level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengobservasi fenomena seni rupa dalam kehidupan nyata, bereksperimen lintas media konvensional-digital, memahami dasar Design Thinking, dan mempresentasikan karya solutif.',
    elements: seniEl('Seni Rupa', ['Dokumentasi & Sketsa Lingkungan Sosial', 'Eksperimen Media Konvensional & Digital', 'Design Thinking Masalah Sehari-hari'], ['Karya 2D/3D Solusi Sosial-Ekologi', 'Kurasi & Refleksi Artistik', 'Pameran Seni Rupa Fase E']),
    sem1: [
      { babTitle: 'Bab 1: Observasi Visual & Pengenalan Seni Rupa di Lingkungan Sekitar', lingkupMateri: 'Dokumentasi Sketsa Lapangan, Seni Publik, Desain Produk Harian, dan Fungsi Budaya Karya Lokal', elementName: 'Mengalami (Experiencing)', tpName: 'Mengamati, mendokumentasikan, dan menganalisis fungsi estetis serta sosial karya rupa di lingkungan.' },
      { babTitle: 'Bab 2: Eksplorasi Material Alam, Limbah & Media Campuran (Mixed Media)', lingkupMateri: 'Pengujian Karakter Media Pigmen Alami, Tekstil, Kolase Fotografi, dan Asemblase Daur Ulang', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Bereksperimen menggabungkan media konvensional, bahan alam, dan limbah menjadi karya mixed media.' },
      { babTitle: 'Bab 3: Pendekatan Design Thinking untuk Solusi Visual Lingkungan', lingkupMateri: 'Tahap Empathize, Define, Ideate, Prototype, dan Test pada Perancangan Media Visual Sekolah', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menerapkan alur Design Thinking untuk merancang purwarupa desain yang menjawab masalah sekitar.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Karya Seni Rupa Berbasis Isu Lingkungan & Kearifan Lokal', lingkupMateri: 'Pengembangan Konsep Artistik Karya 2D (Lukis/Grafis) atau 3D (Instalasi Mini) Bermakna Ekologis', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya seni rupa 2D atau 3D yang menyuarakan isu keberlanjutan dan kearifan lokal.' },
      { babTitle: 'Bab 5: Penulisan Artist Statement & Kritik Estetika Lintas Media', lingkupMateri: 'Menyusun Narasi Konsep Penciptaan (Artist Statement) dan Tanggapan Kritis Terhadap Karya Publik', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengomunikasikan konsep artistik karya melalui artist statement dan ulasan kritis yang terstruktur.' },
      { babTitle: 'Bab 6: Pameran Terbuka & Publikasi Karya Digital Fase E', lingkupMateri: 'Tata Kelola Ruang Pamer Fisik dan Galeri Virtual Sekolah serta Evaluasi Dampak Publik', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pameran karya seni rupa fisik maupun digital yang memicu dialog positif.' },
    ],
  },
];

// =========================================================
// SENI TARI & SENI TEATER & MUATAN LOKAL (SD 1-6, SMP 7-9, SMA 10-12)
// =========================================================
const SENI_TARI_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 1): Mengamati gerak makhluk hidup dan alam sekitar, mengeksplorasi unsur tenaga-ruang-waktu sederhana, menirukan tari anak, dan tampil bergerak ceria.',
    elements: seniEl('Seni Tari', ['Gerak Makhluk Hidup & Alam', 'Unsur Ruang & Tempo Sederhana', 'Tari Dolanan Anak'], ['Ekspresi Wajah & Gestur', 'Kolaborasi Menari Bersama', 'Pentas Tari Kelas I']),
    sem1: [
      { babTitle: 'Bab 1: Mengamati & Menirukan Gerak Alam dan Hewan', lingkupMateri: 'Meniru Gerak Pohon Tertiup Angin, Kupu-Kupu, Kelinci, dan Ombak dengan Koordinasi Kepala-Tangan-Kaki', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi dan menirukan ragam gerak alam serta hewan secara ekspresif.' },
      { babTitle: 'Bab 2: Mengenal Gerak Cepat-Lambat & Ruang Besar-Kecil', lingkupMateri: 'Membedakan Gerak Luas dan Sempit, Tinggi dan Rendah, serta Ketukan Cepat dan Lambat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mempraktikkan gerak tari sederhana dengan variasi tenaga, ruang sempit-luas, dan tempo.' },
      { babTitle: 'Bab 3: Menghayati Ekspresi Gembira & Rapi dalam Bergerak', lingkupMateri: 'Mengenal Ekspresi Senang, Terkejut, dan Tenang serta Sikap Tubuh Menari', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menceritakan perasaan saat bergerak menirukan tema alam bersama teman.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Menyusun Rangkaian Gerak Tari Dolanan Anak', lingkupMateri: 'Merangkai 3–4 Motif Gerak Bermain Menjadi Tari Pendek Berkelompok', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merangkai beberapa motif gerak sederhana menjadi tarian anak pendek berpasangan.' },
      { babTitle: 'Bab 5: Menari Mengikuti Iringan Lagu Anak Daerah', lingkupMateri: 'Menyelaraskan Langkah Kaki dan Ayunan Tangan dengan Ketukan Nyanyian Anak', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memperagakan tarian pendek sesuai iringan lagu anak daerah secara kompak.' },
      { babTitle: 'Bab 6: Pementasan Mini Tari Ceria di Kelas', lingkupMateri: 'Menampilkan Tari Berkelompok di Depan Kelas dengan Properti Sederhana (Selendang/Topi)', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan karya tari sederhana dengan percaya diri dan saling memberi tepuk tangan apresiasi.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 2): Mengeksplorasi koordinasi gerak berirama, pola lantai garis lurus dan lengkung, gerak keseharian bermakna, serta merangkai tari kreasi anak.',
    elements: seniEl('Seni Tari', ['Koordinasi Gerak Keseharian', 'Pola Lantai Lurus & Lengkung', 'Unsur Tenaga Kuat-Lembut'], ['Merangkai Gerak Tari Bertema', 'Properti Tari Sederhana', 'Apresiasi Pentas Kelas II']),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Gerak Keseharian di Rumah & Sekolah', lingkupMateri: 'Mengubah Gerak Menyapu, Memetik Bunga, dan Menyapa Menjadi Gerak Tari Estetis', elementName: 'Mengalami (Experiencing)', tpName: 'Mengamati gerak keseharian manusia dan mengubahnya menjadi motif gerak tari.' },
      { babTitle: 'Bab 2: Variasi Tenaga Kuat-Lemah & Level Gerak Tari', lingkupMateri: 'Membedakan Gerak Melompat Kuat, Mengalir Lembut, serta Level Tinggi, Sedang, dan Rendah', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan variasi tenaga kuat-lemah dan level tinggi-rendah saat memperagakan gerak tari.' },
      { babTitle: 'Bab 3: Mengenal Pola Lantai Garis Lurus & Lengkung', lingkupMateri: 'Berbaris Lurus Horizontal/Vertikal, Lingkaran, dan Setengah Lingkaran Saat Menari', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menjelaskan perbedaan kesan gerak pada pola lantai garis lurus dan lingkaran.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Merangkai Tari Kreasi Bertema Pekerjaan/Alam', lingkupMateri: 'Tari Nelayan/Petani Anak dengan Tambahan Properti Topi Caping atau Dayung Kertas', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan rangkaian gerak tari kreasi anak bertema profesi sekitar dengan properti sederhana.' },
      { babTitle: 'Bab 5: Menjaga Kekompakan Ruang & Tempo Kelompok', lingkupMateri: 'Berpindah Pola Lantai dengan Halus Sesuai Ketukan Musik Daerah', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memperagakan perpindahan pola lantai secara serempak mengikuti tempo musik pengiring.' },
      { babTitle: 'Bab 6: Gelar Tari Kreasi Nusantara Anak', lingkupMateri: 'Pementasan Tari Kreasi Daerah dan Penilaian Sikap Santun Sebagai Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan tarian kreasi kelompok dan mengapresiasi keberanian teman tampil di kelas.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Mengidentifikasi ragam tari tradisi daerah beserta busana dan propertinya, mengembangkan komposisi arah hadap dan pola lantai, serta menciptakan tari berpola cerita pendek.',
    elements: seniEl('Seni Tari', ['Ragam Tari Tradisi Daerah', 'Arah Hadap & Pola Lantai', 'Tata Rias & Busana Sederhana'], ['Komposisi Tari Berkelompok', 'Iringan Internal & Eksternal', 'Pentas Tari Budaya']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Ragam Tari Tradisional Daerah di Indonesia', lingkupMateri: 'Karakter Tari Sumatera, Jawa, Kalimantan, Sulawesi, dan Papua beserta Nilai Kebersamaan', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi ciri khas gerak, musik pengiring, dan asal daerah tari tradisional Indonesia.' },
      { babTitle: 'Bab 2: Penguasaan Ruang, Level & Arah Hadap dalam Tari Kelompok', lingkupMateri: 'Gerak Serempak (Unison), Selang-Seling (Alternate), dan Berurutan (Canon Sederhana)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mempraktikkan gerak serempak dan berurutan dengan memanfaatkan arah hadap yang variatif.' },
      { babTitle: 'Bab 3: Mengenal Properti & Makna Busana Tari Daerah', lingkupMateri: 'Fungsi Kipas, Piring, Payung, Selendang, dan Penyesuaian Gerak dengan Properti', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menjelaskan fungsi properti dan tata busana dalam memperkuat karakter tari daerah.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Eksplorasi Iringan Musik Internal (Tepuk, Hentakan, Nyanyian)', lingkupMateri: 'Membuat Iringan Ritmis dari Tubuh Penari Seperti Tari Saman/Kecak Sederhana', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memadukan gerak tari dengan bunyi iringan internal tubuh secara sinkron.' },
      { babTitle: 'Bab 5: Menyusun Tari Kreasi Pendek Berbasis Cerita Fabel/Rakyat', lingkupMateri: 'Struktur Pembuka, Inti Konflik Cerita, dan Penutup dalam Rangkaian Gerak Kelompok', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya tari kelompok pendek yang menggambarkan kisah fabel atau cerita rakyat.' },
      { babTitle: 'Bab 6: Pementasan Tari Bertema Kearifan Lokal', lingkupMateri: 'Pentas Kelas dengan Kostum Sederhana dan Pengalaman Reflektif Kerja Sama Tim', elementName: 'Berdampak (Impacting)', tpName: 'Mempertunjukkan karya tari kelompok bertema kearifan lokal dan merefleksikan nilai kerja sama.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Mengamati dan memperagakan tari daerah setempat, menerapkan unsur desain lantai-atas-gerak, menyusun tarian bertema gotong royong atau lingkungan dengan properti.',
    elements: seniEl('Seni Tari', ['Tari Tradisi Daerah Setempat', 'Desain Atas & Pola Lantai Kelompok', 'Tari Bertema Gotong Royong'], ['Kreasi Properti Tari Ramah Lingkungan', 'Harmoni Gerak dan Musik', 'Apresiasi Pentas Sekolah']),
    sem1: [
      { babTitle: 'Bab 1: Mempelajari Tari Tradisional Khas Daerah Setempat', lingkupMateri: 'Motif Dasar Kepala (Toleh/Pacak Gulu), Tangan (Ukel/Ngrayung), dan Kaki (Tanjak/Kuda-Kuda)', elementName: 'Mengalami (Experiencing)', tpName: 'Memperagakan motif gerak dasar tari tradisional daerah setempat dengan sikap tubuh tepat.' },
      { babTitle: 'Bab 2: Desain Pola Lantai Kompleks (Diagonal, Zig-Zag, Lingkaran Berlapis)', lingkupMateri: 'Merancang Peta Pola Lantai di Kertas dan Mempraktikkan Transisi Formasi', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang dan mempraktikkan variasi pola lantai diagonal, zig-zag, serta formasi kelompok.' },
      { babTitle: 'Bab 3: Mengapresiasi Nilai Budaya pada Tari Rakyat & Tari Pergaulan', lingkupMateri: 'Perbedaan Tari Upacara, Tari Pergaulan, dan Tari Pertunjukan Rakyat', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menguraikan nilai gotong royong dan kegembiraan dalam tari rakyat Indonesia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Pembuatan Properti Tari Kreatif & Ramah Lingkungan', lingkupMateri: 'Membuat Properti Kipas/Tameng/Bakul Hias dari Karton dan Bahan Alam Setempat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang properti tari ringan dan aman yang menunjang gerak karakter tarian.' },
      { babTitle: 'Bab 5: Penciptaan Tari Kreasi Bertema Alam & Gotong Royong', lingkupMateri: 'Stilasi Gerak Menanam Padi/Menjaga Sungai dengan Struktur Adegan Teratur', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan tarian kreasi berkelompok bertema pelestarian alam dan gotong royong.' },
      { babTitle: 'Bab 6: Gelar Karya Tari Pelestarian Lingkungan', lingkupMateri: 'Pagelaran Kelas dengan Evaluasi Wiraga, Wirama, dan Wirasa Sederhana', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan tarian bertema pelestarian alam yang menggugah kesadaran penonton.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Mengembangkan kepekaan unsur wiraga, wirama, dan wirasa pada tari daerah Indonesia, merancang komposisi kelompok dengan konsep dinamika berimbang, dan mengkreasikan tata rias-busana.',
    elements: seniEl('Seni Tari', ['Unsur Wiraga, Wirama & Wirasa', 'Pola Gerak Berimbang & Kontras', 'Tata Rias-Busana Tari Anak'], ['Komposisi Tari Berkelompok', 'Dokumentasi Peta Gerak', 'Pagelaran Tari Nusantara']),
    sem1: [
      { babTitle: 'Bab 1: Pemahaman Wiraga, Wirama & Wirasa dalam Tari Nusantara', lingkupMateri: 'Ketepatan Bentuk Gerak (Wiraga), Keselarasan Irama (Wirama), dan Penghayatan Jiwa (Wirasa)', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis kesatuan unsur wiraga, wirama, dan wirasa pada pertunjukan tari Nusantara.' },
      { babTitle: 'Bab 2: Teknik Pengolahan Gerak (Stilasi dan Distorsi)', lingkupMateri: 'Mengubah Gerak Realis Menjadi Gerak Tari Berkarakter Lembut maupun Gagah', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengolah gerak keseharian melalui teknik stilasi dan distorsi menjadi motif tari orisinal.' },
      { babTitle: 'Bab 3: Mengenal Tata Rias & Busana Tari Tradisional Indonesia', lingkupMateri: 'Rias Cantik, Gagah, Karakter Hewan, serta Makna Simbolis Warna Busana Adat', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menjelaskan kesesuaian tata rias, busana, dan aksesoris dengan karakter tokoh tarian.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Komposisi Tari Kelompok (Desain Serempak, Berimbang & Terpecah)', lingkupMateri: 'Pengaturan Dinamika Klimaks Pertunjukan dan Pembagian Kelompok Penari', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang komposisi tari berkelompok yang memadukan gerak serempak, terpecah, dan klimaks.' },
      { babTitle: 'Bab 5: Penyelarasan Tari dengan Musik Pengiring Daerah/Kreasi', lingkupMateri: 'Memilih Pengiring Musik Live/Rekaman, Transisi Hitungan 1x8, dan Aksentuasi Gerak', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyelaraskan dinamika tarian dengan aksen dan perubahan tempo musik pengiring.' },
      { babTitle: 'Bab 6: Pagelaran Tari Budaya "Nusantara Harmoni"', lingkupMateri: 'Penampilan Tari Tradisi dan Kreasi di Sekolah beserta Evaluasi Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan pagelaran tari Nusantara yang menumbuhkan toleransi dan kebanggaan budaya.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengintegrasikan konsep ruang, waktu, tenaga, dan pendukung tari untuk mencipta karya tari kreasi berpesan sosial/lingkungan dan menampilkannya pada pentas perpisahan.',
    elements: seniEl('Seni Tari', ['Eksplorasi & Improvisasi Tari Kreatif', 'Tata Pentas & Pendukung Tari', 'Komposisi Tari Tematik'], ['Penulisan Sinopsis & Pola Lantai', 'Apresiasi Kritis Tari Daerah', 'Pagelaran Akhir Jenjang SD']),
    sem1: [
      { babTitle: 'Bab 1: Tari Kreasi Nusantara (Perpaduan Tradisi dan Inovasi)', lingkupMateri: 'Studi Karya Koreografer Nusantara dan Cara Mengembangkan Motif Tradisi Menjadi Kreasi Baru', elementName: 'Mengalami (Experiencing)', tpName: 'Membandingkan tari tradisional murni dan tari kreasi baru berdasarkan bentuk geraknya.' },
      { babTitle: 'Bab 2: Desain Lantai, Desain Musik & Desain Dramatik Tari', lingkupMateri: 'Alur Eksposisi, Pengenalan Masalah, Klimaks, dan Resolusi dalam Tari Kelompok', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang alur dramatik dan peta pola lantai karya tari kreasi secara tertulis.' },
      { babTitle: 'Bab 3: Pendalaman Karakter, Tata Rias & Properti Terpadu', lingkupMateri: 'Simulasi Desain Busana, Properti Efektif, dan Ekspresi Penguasaan Panggung', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi kesiapan tata rias, busana, dan properti terhadap kenyamanan gerak penari.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Tari Kreasi Berpesan Persahabatan / Ekologi', lingkupMateri: 'Proses Eksplorasi, Improvisasi, Evaluasi, dan Pembentukan (Forming) Tarian Utuh', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya tari kreasi orisinal berdurasi 3–5 menit dengan sinopsis yang jelas.' },
      { babTitle: 'Bab 5: Tata Panggung Sederhana & Gladi Bersih Terpadu', lingkupMateri: 'Bloking Panggung, Arah Keluar-Masuk (Entrance/Exit), dan Kekompakan Tim Produksi', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menata bloking panggung dan melaksanakan latihan gladi bersih secara disiplin.' },
      { babTitle: 'Bab 6: Gelar Karya Tari Akhir Jenjang SD/MI', lingkupMateri: 'Pementasan Tari Kreasi Siswa di Pentas Sekolah dengan Diskusi Apresiasi Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Mempertunjukkan karya tari kreasi akhir jenjang SD secara memukau dan penuh makna.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menganalisis elemen dasar ruang, waktu, dan tenaga dalam gerak tari tradisi serta merangkai gerak tari berdasarkan pola lantai dan iringan.',
    elements: seniEl('Seni Tari', ['Elemen Ruang, Waktu & Tenaga', 'Pola Lantai Tari Tradisi', 'Tari Rakyat & Tari Klasik Dasar'], ['Komposisi Gerak Sesuai Iringan', 'Apresiasi Fungsi Tari Tradisi', 'Pentas Tari Kelas VII']),
    sem1: [
      { babTitle: 'Bab 1: Ruang, Waktu & Tenaga dalam Gerak Tari Dasar', lingkupMateri: 'Analisis Volume Ruang, Tempo Irama, dan Intensitas Tenaga Kuat-Sedang-Lembut pada Gerak', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis dan mempraktikkan gerak tari berdasarkan variasi unsur ruang, waktu, dan tenaga.' },
      { babTitle: 'Bab 2: Pengolahan Gerak Tari dengan Pola Lantai Tradisional', lingkupMateri: 'Formasi Garis Lurus (Horizontal, Vertikal, Diagonal, Zig-Zag) dan Garis Lengkung (Lingkaran, Angka 8)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan variasi pola lantai garis lurus dan lengkung dalam penyajian tari tradisi.' },
      { babTitle: 'Bab 3: Makna & Nilai Filosofis Tari Tradisional Daerah', lingkupMateri: 'Latar Sejarah, Fungsi Upacara/Pergaulan/Pertunjukan, dan Keunikan Gerak Tari Nusantara', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menjelaskan fungsi sosial dan nilai luhur pada ragam tari tradisional Nusantara.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penyelarasan Gerak Tari dengan Level & Iringan Musik', lingkupMateri: 'Kombinasi Level Rendah-Sedang-Tinggi serta Harmoni Gerak terhadap Iringan Ritmis Daerah', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memperagakan gerak tari berlevel variatif secara harmonis mengikuti iringan musik daerah.' },
      { babTitle: 'Bab 5: Penciptaan Rangkaian Gerak Tari Kreasi Daerah Sederhana', lingkupMateri: 'Mengembangkan Motif Tari Daerah Menjadi Rangkaian Baru untuk Duet atau Trio', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan rangkaian gerak tari kreasi berpasangan/trio berakar dari motif tari daerah.' },
      { babTitle: 'Bab 6: Pergelaran Tari Daerah & Apresiasi Antar-Kelompok', lingkupMateri: 'Presentasi Karya Tari Kelas VII dan Penulisan Tanggapan Apresiatif Berbasis Wiraga-Wirama', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan karya tari tradisi dan kreasi daerah di sekolah dengan penuh tanggung jawab.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Memahami keunikan gerak, properti, tata rias, dan musik pengiring tari tradisional Nusantara serta menyusun tari kreasi berbasis pola lantai dan iringan tari daerah.',
    elements: seniEl('Seni Tari', ['Keunikan Tari Tradisi Nusantara', 'Pendukung Tari (Rias, Busana, Properti)', 'Pola Lantai Tari Tradisional'], ['Pengembangan Tari Kreasi Beriringan', 'Analisis Nilai Estetika Tari', 'Pergelaran Tari Kelas VIII']),
    sem1: [
      { babTitle: 'Bab 1: Keunikan Gerak & Iringan Tari Tradisional Nusantara', lingkupMateri: 'Komparasi Tari Daerah Sumatera, Jawa-Bali, Kalimantan, Sulawesi, dan Maluku-Papua', elementName: 'Mengalami (Experiencing)', tpName: 'Membandingkan keunikan motif gerak, aksen musik, dan ragam teknik tari tradisional Nusantara.' },
      { babTitle: 'Bab 2: Unsur Pendukung Tari (Tata Rias, Busana & Properti)', lingkupMateri: 'Fungsi Simbolis Tata Rias Karakter, Kain Adat, dan Teknik Penguasaan Properti (Piring, Payung, Keris, Tombak)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan tata rias, busana, dan properti yang selaras dengan karakter tarian daerah.' },
      { babTitle: 'Bab 3: Kritik & Apresiasi Nilai Estetika Tari Nusantara', lingkupMateri: 'Pengamatan Video/Pementasan Langsung dan Analisis Kesatuan Desain Gerak, Musik, dan Rupa', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi keselarasan gerak, musik, dan tata rupa dalam sebuah pertunjukan tari tradisional.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Merangkai Gerak Tari Tradisional dengan Variasi Pola Lantai', lingkupMateri: 'Penyusunan Pola Lantai Simetris-Asimetris dan Transisi Ruang Kelompok 4–6 Penari', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyusun koreografi tari kelompok dengan variasi pola lantai dan transisi yang dinamis.' },
      { babTitle: 'Bab 5: Eksplorasi Musik Iringan Eksternal & Internal Tari Kreasi', lingkupMateri: 'Editing Potongan Musik Tradisi/Nusantara dan Penggabungan Bunyi Tepukan/Nyanyian Penari', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memadukan iringan musik eksternal dan internal secara ritmis pada karya tari kreasi.' },
      { babTitle: 'Bab 6: Pagelaran Tari Nusantara & Promosi Budaya Daerah', lingkupMateri: 'Pementasan Tari Tradisi Nusantara Berkelompok di Sekolah Lengkap dengan Tata Rias & Properti', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pagelaran tari Nusantara yang menumbuhkan rasa bangga terhadap keragaman bangsa.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Menguasai konsep penciptaan tari kreasi dan tari kontemporer sederhana, merancang tata panggung dan artistik tari, serta mengelola pertunjukan tari akhir jenjang SMP.',
    elements: seniEl('Seni Tari', ['Tari Kreasi Baru & Kontemporer', 'Komposisi & Desain Dramatik Tari', 'Tata Artistik & Panggung Tari'], ['Koreografi Isu Sosial Remaja', 'Kritik Pertunjukan Tari', 'Pagelaran Akhir Jenjang SMP']),
    sem1: [
      { babTitle: 'Bab 1: Tari Kreasi Baru & Pengenalan Tari Kontemporer Indonesia', lingkupMateri: 'Ciri Tari Kreasi Non-Tradisi dan Kontemporer serta Tokoh Koreografer Nusantara (Bagong Kussudiardja, Sardono W. Kusumo)', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis karakteristik tari kreasi baru dan kontemporer dari karya koreografer Indonesia.' },
      { babTitle: 'Bab 2: Metode Konstruksi Tari (Eksplorasi, Improvisasi, Evaluasi & Komposisi)', lingkupMateri: 'Proses Kreatif Penciptaan Gerak dari Rangsang Visual, Auditif, Kinestetik, dan Gagasan', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengembangkan motif gerak orisinal melalui tahapan eksplorasi hingga komposisi tari.' },
      { babTitle: 'Bab 3: Evaluasi Estetis & Makna Simbolis Karya Tari Kontemporer', lingkupMateri: 'Membaca Simbol Tubuh, Penggunaan Ruang Bebas, dan Kritik Pertunjukan Tari', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menulis ulasan kritis mengenai simbol gerak dan pesan sosial dalam karya tari kreasi.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Tari Kreasi Berbasis Isu Lingkungan / Remaja', lingkupMateri: 'Koreografi Berkelompok Bertema Persahabatan, Perdamaian, atau Kelestarian Alam (3–5 Menit)', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya tari kreasi lengkap dengan konsep garap, naskah pola lantai, dan iringan.' },
      { babTitle: 'Bab 5: Tata Teknik Pentas, Pencahayaan & Manajemen Pergelaran Tari', lingkupMateri: 'Jenis Panggung (Proscenium, Arena), Tata Lampu Dasar, dan Tata Kelola Panitia Pentas', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang tata panggung, tata lampu sederhana, dan alur manajemen pertunjukan tari.' },
      { babTitle: 'Bab 6: Pergelaran Tari Akhir Jenjang SMP/MTs', lingkupMateri: 'Pementasan Tari Kreasi Karya Siswa Kelas IX dengan Publikasi Sinopsis dan Refleksi Publik', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pergelaran tari akhir jenjang SMP yang berdampak positif bagi warga sekolah.' },
    ],
  },
  // SMA Fase E & F (10, 11, 12)
  {
    level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Menganalisis nilai dan fungsi tari dalam konteks masyarakat, mengeksplorasi unsur komposisi tari berbasis tradisi lokal, dan menciptakan karya tari kelompok yang komunikatif.',
    elements: seniEl('Seni Tari', ['Makna, Simbol & Fungsi Tari Tradisi', 'Eksplorasi Gerak Berbasis Tradisi Lokal', 'Konsep Garap & Desain Dramatik'], ['Koreografi Tari Kreasi Kelompok', 'Refleksi Estetis & Nilai Sosial', 'Pergelaran Tari Fase E']),
    sem1: [
      { babTitle: 'Bab 1: Makna, Simbol & Nilai Estetis Tari dalam Masyarakat', lingkupMateri: 'Analisis Simbol Gerak, Busana, dan Fungsi Tari di Upacara Adat serta Pergelaran Modern', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis makna simbolik, fungsi budaya, dan nilai estetis tari tradisional masyarakat.' },
      { babTitle: 'Bab 2: Teknik Pengolahan Rangsang Kreatif & Eksplorasi Tubuh', lingkupMateri: 'Pengolahan Gerak Berdasarkan Rangsang Ide, Suara, dan Benda untuk Menemukan Karakter Tubuh', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengeksplorasi potensi gerak tubuh melalui rangsang gagasan dan benda untuk komposisi tari.' },
      { babTitle: 'Bab 3: Apresiasi Kritis Pertunjukan Tari Tradisional & Kreasi', lingkupMateri: 'Kajian Wiraga-Wirama-Wirasa dan Hubungannya dengan Konteks Budaya Penonton', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi pertunjukan tari berdasarkan aspek artistik dan relevansi budayanya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penyusunan Konsep Garap & Desain Koreografi Kelompok', lingkupMateri: 'Penentuan Tema, Tipe Tari (Dramatik/Non-Dramatik), Jumlah Penari, dan Konsep Iringan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyusun konsep garap dan menciptakan karya tari kelompok berakar budaya lokal.' },
      { babTitle: 'Bab 5: Tata Artistik, Properti & Perekaman Video Karya Tari', lingkupMateri: 'Sinkronisasi Kostum-Rias, Pengambilan Sudut Kamera Dokumentasi Tari, dan Evaluasi Latihan', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menata elemen artistik pertunjukan dan mendokumentasikan karya tari secara audio-visual.' },
      { babTitle: 'Bab 6: Pergelaran & Diskusi Karya Tari Kelas X', lingkupMateri: 'Pementasan Karya Tari Fase E dan Forum Dialog Koreografer Muda dengan Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan karya tari kelompok dan mengomunikasikan pesan sosial-budaya kepada publik.' },
    ],
  },
  {
    level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Mengkaji komparasi koreografi Nusantara dan mancanegara, menerapkan prinsip desain kelompok (balance, contrast, canon, unity), serta mencipta tari tematik berwawasan global.',
    elements: seniEl('Seni Tari', ['Studi Koreografi Nusantara & Mancanegara', 'Desain Kelompok & Struktur Dramatik', 'Inovasi Musik & Properti Kontemporer'], ['Penciptaan Koreografi Tematik', 'Penulisan Naskah Tari & Sinopsis', 'Pergelaran Tari Fase F']),
    sem1: [
      { babTitle: 'Bab 1: Studi Komparatif Tari Nusantara & Tari Mancanegara', lingkupMateri: 'Membandingkan Tari Tradisi Indonesia dengan Tari Klasik Asia/Barat dari Sisi Teknik dan Estetika', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis persamaan dan kekhasan estetika koreografi tari Nusantara serta mancanegara.' },
      { babTitle: 'Bab 2: Penerapan Desain Kelompok Lanjut (Canon, Counterpoint, Unison)', lingkupMateri: 'Pengolahan Dinamika Kontras, Keseimbangan Asimetris Ruang, dan Transisi Dramatik', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengaplikasikan desain komposisi kelompok lanjutan untuk membangun ketegangan dan harmoni.' },
      { babTitle: 'Bab 3: Kritik Tari Kontemporer & Wacana Tubuh di Ruang Publik', lingkupMateri: 'Kajian Karya Tari Site-Specific dan Tari Berbasis Isu Kemanusiaan/Ekologi Global', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyusun tinjauan kritis terhadap perkembangan tari kontemporer di ruang publik.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Karya Tari Tematik Lintas Disiplin', lingkupMateri: 'Kolaborasi Tari dengan Seni Rupa (Instalasi), Musik Eksperimental, atau Proyeksi Visual', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan karya koreografi tematik lintas disiplin dengan konsep estetis yang utuh.' },
      { babTitle: 'Bab 5: Perancangan Tata Artistik, Pencahayaan & Stage Management', lingkupMateri: 'Lighting Plot Sederhana, Cue Sheet Musik-Lampu, dan Kerja Sama Tim Produksi Artistik', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang cue sheet pencahayaan dan manajemen panggung untuk mendukung pertunjukan tari.' },
      { babTitle: 'Bab 6: Festival Tari Pelajar & Dialog Apresiasi Komunitas', lingkupMateri: 'Pementasan Karya Lintas Disiplin dan Publikasi Karya ke Komunitas Sekolah/Lokal', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan festival tari pelajar yang berdampak inspiratif bagi masyarakat sekitar.' },
    ],
  },
  {
    level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menguasai penciptaan koreografi orisinal mandiri atau kolaboratif tingkat lanjut, manajemen produksi pertunjukan profesional, dan penyelenggaraan pementasan tugas akhir SMA.',
    elements: seniEl('Seni Tari', ['Kurasi & Manajemen Produksi Tari', 'Koreografi Orisinal Berkarakter', 'Etika Panggung & Budaya Pertunjukan'], ['Produksi Karya Tugas Akhir Tari', 'Dokumentasi & Portofolio Digital', 'Resital Akhir Jenjang SMA']),
    sem1: [
      { babTitle: 'Bab 1: Riset Artistik & Pencarian Bahasa Gerak Orisinal (Idiom Pribadi)', lingkupMateri: 'Penggalian Sumber Gagasan Sejarah/Sosial/Budaya Lokal sebagai Dasar Idiom Gerak Koreografer', elementName: 'Mengalami (Experiencing)', tpName: 'Melakukan riset artistik untuk merumuskan konsep koreografi beridentitas orisinal.' },
      { babTitle: 'Bab 2: Penulisan Naskah Konsep Garap & Eksperimen Motif Lanjut', lingkupMateri: 'Penyusunan Proposal Karya Tari, Sketsa Kostum-Tata Rias, dan Eksperimen Desain Ruang-Waktu', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyusun naskah konsep garap lengkap dan menguji efektivitas motif gerak melalui lokakarya.' },
      { babTitle: 'Bab 3: Analisis Kritik Pertunjukan Tari dalam Ekosistem Seni Pertunjukan', lingkupMateri: 'Menilai Kualitas Koreografi, Keproduksian Event Tari, dan Pelestarian Seni Pertunjukan Berkelanjutan', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi perkembangan ekosistem seni tari dan menyusun ulasan pertunjukan bermutu tinggi.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penyempurnaan Koreografi Tugas Akhir & Integrasi Artistik', lingkupMateri: 'Latihan Intensif Penguasaan Teknik, Dinamika Ekspresi, Tata Lampu, dan Musik Pengiring', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menghasilkan karya koreografi tugas akhir yang matang secara teknis, musikal, dan dramatik.' },
      { babTitle: 'Bab 5: Manajemen Pergelaran, Pemasaran Acara & Publikasi Portofolio', lingkupMateri: 'Koordinasi Tim Produksi, Publikasi Poster-Trailer Acara, dan Arsip Portofolio Digital', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengelola produksi pertunjukan tari dan menyusun portofolio digital karya secara profesional.' },
      { babTitle: 'Bab 6: Resital Karya Tari Akhir Jenjang SMA/MA', lingkupMateri: 'Pergelaran Terbuka Karya Akhir Koreografer Muda dan Evaluasi Dampak Sosial-Budaya', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan resital karya tari akhir jenjang SMA yang bernilai seni dan edukasi tinggi.' },
    ],
  },
];

const SENI_TEATER_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 1): Mengeksplorasi ekspresi wajah, suara, dan gerak tubuh menirukan hewan atau benda sekitar dalam permainan peran sederhana.',
    elements: seniEl('Seni Teater', ['Olah Tubuh & Mimik Ekspresi', 'Olah Suara & Artikulasi Dasar', 'Permainan Peran Sederhana'], ['Menirukan Karakter Lingkungan', 'Bercerita dengan Boneka Tangan', 'Pentas Bermain Peran Kelas I']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Ekspresi Wajah & Gestur Tubuh Dasar', lingkupMateri: 'Menunjukkan Ekspresi Senang, Sedih, Marah, Takut, Terkejut dengan Wajah dan Bahasa Tubuh', elementName: 'Mengalami (Experiencing)', tpName: 'Mengidentifikasi dan memperagakan ekspresi emosi dasar melalui mimik wajah dan gerak tubuh.' },
      { babTitle: 'Bab 2: Olah Suara & Menirukan Suara Alam/Hewan', lingkupMateri: 'Permainan Suara Pelan-Nyaring, Tinggi-Rendah, dan Suara Berbagai Hewan serta Benda Sekitar', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memvariasikan volume dan intonasi suara saat menirukan tokoh atau hewan.' },
      { babTitle: 'Bab 3: Bermain Peran Situasi Sehari-hari di Rumah & Sekolah', lingkupMateri: 'Bermain Peran Bersalaman, Meminta Tolong, Berterima Kasih, dan Membantu Teman', elementName: 'Merefleksikan (Reflecting)', tpName: 'Memerankan situasi keseharian dengan dialog singkat dan sikap santun.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Pengenalan Pantomim Sederhana Tanpa Kata', lingkupMateri: 'Memeragakan Aktivitas Menggosok Gigi, Makan, dan Membawa Benda Berat Tanpa Suara', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memeragakan gerak pantomim sederhana untuk menggambarkan kegiatan sehari-hari.' },
      { babTitle: 'Bab 5: Bercerita Menggunakan Boneka Tangan / Wayang Kertas', lingkupMateri: 'Membuat Karakter Kertas Sederhana dan Memainkan Dialog Pendek Secara Berpasangan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menciptakan cerita pendek dan memainkannya menggunakan boneka tangan atau tokoh kertas.' },
      { babTitle: 'Bab 6: Panggung Ceria Bermain Peran Kelas I', lingkupMateri: 'Penampilan Cerita Pendek Bertema Persahabatan dan Apresiasi Tertib Sebagai Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan bermain peran sederhana di depan kelas dengan percaya diri.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase A (Kelas 2): Mengembangkan koordinasi suara dan tubuh dalam memerankan fabel/dongeng sederhana, menyusun dialog imajinatif, dan tampil berkolaborasi dalam tablo/drama pendek.',
    elements: seniEl('Seni Teater', ['Olah Suara & Artikulasi Dialog', 'Tablo & Pantomim Benda Imajiner', 'Pemeranan Tokoh Fabel'], ['Dialog Imajinatif Berpasangan', 'Properti Seting Sederhana', 'Pentas Fabel Kelas II']),
    sem1: [
      { babTitle: 'Bab 1: Teknik Konsentrasi, Pernapasan & Kejelasan Artikulasi', lingkupMateri: 'Permainan Konsentrasi Lingkaran, Latihan Vokal A-I-U-E-O Jelas, dan Pengucapan Kalimat Utuh', elementName: 'Mengalami (Experiencing)', tpName: 'Melatih konsentrasi serta kejelasan artikulasi dan intonasi suara dalam mengucapkan dialog.' },
      { babTitle: 'Bab 2: Permainan Tablo (Patung Hidup) & Ruang Imajiner', lingkupMateri: 'Membentuk Adegan Beku Berkelompok (Suasana Pasar, Kebun, Pantai) dengan Ekspresi Kompak', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menciptakan adegan tablo berkelompok untuk menggambarkan suasana cerita tertentu.' },
      { babTitle: 'Bab 3: Mengenal Sifat Baik-Buruk Tokoh dalam Dongeng & Fabel', lingkupMateri: 'Mengamati Tokoh Protagonis dan Antagonis Sederhana serta Pesan Moral Cerita', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menceritakan kembali karakter tokoh dan pesan kebaikan dari dongeng yang disaksikan.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Improvisasi Dialog Singkat Bersama Pasangan', lingkupMateri: 'Berlatih Merespons Lawan Main Secara Spontan dalam Skenario Sederhana', elementName: 'Menciptakan (Making/Creating)', tpName: 'Melakukan improvisasi dialog pendek bersama pasangan dengan tetap mendengarkan lawan main.' },
      { babTitle: 'Bab 5: Menyiapkan Latar & Kostum Sederhana dari Benda Kelas', lingkupMateri: 'Memanfaatkan Kain, Topi, dan Kardus sebagai Penanda Tokoh dan Latar Cerita', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memilih benda sekitar sebagai kostum dan properti sederhana yang memperjelas tokoh.' },
      { babTitle: 'Bab 6: Pementasan Mini Drama Fabel Nusantara', lingkupMateri: 'Memainkan Fragmen Fabel Berkelompok di Kelas dan Saling Memberi Pujian Spesifik', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan drama fabel pendek berkelompok dengan pembagian peran yang adil.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Menguasai dasar pemeranan (mimik, vokal, gestur, bloking panggung dasar), membaca naskah drama anak, mengenal teater boneka/wayang Nusantara, dan mementaskan cerita rakyat.',
    elements: seniEl('Seni Teater', ['Dasar Pemeranan & Bloking Panggung', 'Membaca Naskah Drama Anak', 'Teater Boneka/Wayang Nusantara'], ['Penulisan Adegan Dialog Pendek', 'Tata Pentas & Properti Dasar', 'Pentas Cerita Rakyat Kelas III']),
    sem1: [
      { babTitle: 'Bab 1: Dasar Pemeranan (Olah Tubuh, Olah Suara & Olah Rasa)', lingkupMateri: 'Penguasaan Gestur Tokoh Manusia/Hewan, Proyeksi Suara ke Penonton, dan Ekspresi Emosi', elementName: 'Mengalami (Experiencing)', tpName: 'Mempraktikkan dasar olah tubuh, proyeksi vokal, dan penghayatan emosi tokoh.' },
      { babTitle: 'Bab 2: Membaca Naskah Drama Anak & Pengenalan Bloking Panggung', lingkupMateri: 'Membedakan Dialog dan Petunjuk Laku (Kramagung), Posisi Panggung Tidak Membelakangi Penonton', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membaca naskah drama pendek dengan intonasi tepat dan bergerak tanpa membelakangi penonton.' },
      { babTitle: 'Bab 3: Mengenal Seni Teater Boneka & Wayang Daerah Indonesia', lingkupMateri: 'Wayang Kulit, Wayang Golek, Si Gale-Gale, dan Cara Memainkan Tokoh Cerita', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengenal keragaman teater boneka Nusantara dan nilai kebijaksanaan di dalamnya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Menyusun Naskah Adegan Pendek dari Cerita Rakyat', lingkupMateri: 'Mengubah Ringkasan Cerita Rakyat Menjadi Naskah 1 Babak dengan 3–5 Tokoh', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menulis naskah drama satu adegan berdasarkan cerita rakyat daerah setempat.' },
      { babTitle: 'Bab 5: Tata Panggung Sederhana & Efek Bunyi Manual', lingkupMateri: 'Membuat Efek Suara Angin, Petir, dan Langkah Kaki Menggunakan Benda Kelas', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menciptakan ilustrasi efek bunyi dan latar panggung sederhana untuk mendukung suasana adegan.' },
      { babTitle: 'Bab 6: Pementasan Cerita Rakyat Berkelompok', lingkupMateri: 'Pagelaran Drama Anak Satu Babak dan Refleksi Pengalaman Kerja Sama Panggung', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan pementasan cerita rakyat di kelas dengan kerja sama aktor dan penata bunyi.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Mengembangkan teknik improvisasi berkelompok, pantomim bercerita, penciptaan karakter beragam profesi/budaya, dan penyutradaraan sederhana dalam pementasan drama bertema sosial.',
    elements: seniEl('Seni Teater', ['Pantomim Bercerita Berpasangan', 'Pengembangan Karakter Tokoh', 'Improvisasi Konflik Positif'], ['Penulisan Skenario Dialog 2 Babak', 'Tata Artistik Kostum & Latar', 'Pentas Drama Edukasi Kelas IV']),
    sem1: [
      { babTitle: 'Bab 1: Pantomim Bercerita & Ekspresi Tubuh Tanpa Dialog', lingkupMateri: 'Teknik Isolasi Gerak Tubuh, Ilusi Dinding/Tali Kaca, dan Cerita Pantomim 2–3 Menit', elementName: 'Mengalami (Experiencing)', tpName: 'Memeragakan cerita pantomim berpasangan dengan kejelasan gerak ilusi dan ekspresi wajah.' },
      { babTitle: 'Bab 2: Observasi & Penciptaan Karakter Beragam Usia serta Profesi', lingkupMateri: 'Meniru Cara Berjalan, Berbicara, dan Kebiasaan Tokoh (Kakek, Pedagang, Petani, Ilmuwan)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Membangun karakter tokoh yang jelas perbedaan fisik, suara, dan sifatnya.' },
      { babTitle: 'Bab 3: Mengenal Teater Tradisional Daerah & Pesan Moralnya', lingkupMateri: 'Pengenalan Lenong, Ludruk, Ketoprak, Randai, atau Mamanda serta Interaksi Penonton', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis ciri khas interaksi dan pesan moral dalam pertunjukan teater rakyat Nusantara.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penulisan Skenario Drama Pendek Bertema Toleransi & Alam', lingkupMateri: 'Struktur Pengenalan, Konflik Sederhana, dan Penyelesaian Damai dalam Naskah 2 Babak', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyusun skenario drama pendek dua babak tentang kerukunan atau pelestarian lingkungan.' },
      { babTitle: 'Bab 5: Merancang Kostum, Rias Karakter & Tata Properti Kelas', lingkupMateri: 'Tata Busana Ramah Lingkungan dan Pengaturan Pergantian Seting Antara Babak 1 dan 2', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyiapkan kostum karakter dan pergantian latar adegan secara tertib dan cepat.' },
      { babTitle: 'Bab 6: Pergelaran Drama Edukasi Toleransi Kelas IV', lingkupMateri: 'Pementasan Karya Naskah Kelompok di Aula/Kelas dengan Diskusi Hikmah Cerita', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan drama edukasi toleransi dan mendiskusikan nilai moralnya bersama teman.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Menguasai teknik akting (konsentrasi, imajinasi, motivasi tokoh), penulisan naskah berstruktur konflik-resolusi, manajemen peran produksi sederhana, serta mementaskan teater bertema kebangsaan.',
    elements: seniEl('Seni Teater', ['Teknik Akting & Motivasi Tokoh', 'Dramaturgi Dasar & Konflik Cerita', 'Manajemen Tim Produksi Kecil'], ['Penulisan Naskah Drama Anak', 'Tata Rias & Tata Suara Dasar', 'Pentas Teater Kebangsaan Kelas V']),
    sem1: [
      { babTitle: 'Bab 1: Olah Rasa, Imajinasi & Pencarian Motivasi Tokoh', lingkupMateri: 'Menghayati Latar Belakang Tokoh (Siapa, Di Mana, Apa Tujuannya) Sebelum Mengucapkan Dialog', elementName: 'Mengalami (Experiencing)', tpName: 'Membangun motivasi dan emosi tokoh secara wajar sesuai situasi cerita dalam adegan.' },
      { babTitle: 'Bab 2: Struktur Lakon (Eksposisi, Komplikasi, Klimaks & Resolusi)', lingkupMateri: 'Menganalisis Unsur Intrinsik Naskah Drama (Tema, Tokoh, Alur, Latar, Amanat)', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengidentifikasi unsur intrinsik dan struktur alur dramatik pada naskah drama anak.' },
      { babTitle: 'Bab 3: Teknik Vokal Panggung & Pembacaan Naskah Ekspresif (Reading)', lingkupMateri: 'Pengaturan Jeda, Tekanan Kata (Stres), Tempo Bicara, dan Proyeksi Vokal Ruangan Luas', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Melaksanakan latihan membaca naskah (dramatic reading) dengan penghayatan tempo dan intonasi.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penulisan Naskah Drama Bertema Kepahlawanan / Gotong Royong', lingkupMateri: 'Menulis Naskah Lengkap 3 Adegan dengan Konflik Jelas dan Kramagung Terperinci', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menulis naskah drama bertema semangat gotong royong atau kepahlawanan lokal.' },
      { babTitle: 'Bab 5: Pembagian Tugas Produksi (Sutradara, Aktor, Penata Artistik)', lingkupMateri: 'Peran Sutradara Mengatur Bloking, Penata Panggung, Penata Kostum, dan Penata Musik/Suara', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Bekerja sama dalam tim produksi teater menjalankan peran aktor maupun penata artistik.' },
      { babTitle: 'Bab 6: Pementasan Teater Bertema Kebangsaan & Budaya Nusantara', lingkupMateri: 'Pagelaran Drama Sejarah/Budaya Anak dan Penulisan Refleksi Proses Kreatif', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan pementasan teater bertema kebangsaan yang menumbuhkan empati dan persatuan.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengintegrasikan seni pemeranan, penyutradaraan, penulisan naskah orisinal, dan tata artistik dalam memproduksi pertunjukan teater utuh sebagai proyek akhir jenjang SD.',
    elements: seniEl('Seni Teater', ['Pemeranan Matang & Improvisasi Spontan', 'Penyutradaraan & Konsep Garap Panggung', 'Penulisan Naskah Orisinal Siswa'], ['Tata Artistik, Cahaya & Musik Latar', 'Apresiasi Kritis Pertunjukan', 'Pergelaran Teater Akhir SD']),
    sem1: [
      { babTitle: 'Bab 1: Pendalaman Teknik Pemeranan & Improvisasi Mengatasi Kesalahan Panggung', lingkupMateri: 'Strategi Tetap dalam Karakter saat Rekan Lupa Dialog, Keseimbangan Panggung, dan Timing Komedi/Drama', elementName: 'Mengalami (Experiencing)', tpName: 'Menunjukkan penguasaan karakter dan kemampuan improvisasi tanggap di atas panggung.' },
      { babTitle: 'Bab 2: Merancang Konsep Penyutradaraan & Bloking Dinamis', lingkupMateri: 'Pengaturan Komposisi Visual Panggung (Level Duduk-Berdiri, Segitiga Fokus, Pusat Perhatian)', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang peta bloking dan komposisi visual panggung agar fokus cerita tersampaikan jelas.' },
      { babTitle: 'Bab 3: Menilai Mutu Pertunjukan Teater (Keaktoran & Tata Artistik)', lingkupMateri: 'Rubrik Pengamatan Kualitas Vokal, Keselarasan Kostum, Kelancaran Transisi, dan Pesan Karya', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi kelebihan dan hal yang perlu ditingkatkan dari sebuah tayangan atau latihan teater.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penciptaan Naskah Orisinal "Kisah Kami di Sekolah Dasar"', lingkupMateri: 'Menulis Lakon Orisinal Bertema Kenangan, Cita-Cita, atau Kepedulian Sosial untuk Pentas Akhir', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menghasilkan naskah drama orisinal berstruktur utuh yang siap dipentaskan secara kolaboratif.' },
      { babTitle: 'Bab 5: Integrasi Musik Ilustrasi, Tata Cahaya Sederhana & Properti', lingkupMateri: 'Gladi Kotor dan Gladi Bersih Terintegrasi dengan Penata Bunyi dan Penata Panggung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengintegrasikan ilustrasi musik, properti, dan tata letak panggung dalam latihan gladi bersih.' },
      { babTitle: 'Bab 6: Pergelaran Teater Akhir Jenjang SD/MI', lingkupMateri: 'Pementasan Drama Karya Kelas VI di Hadapan Orang Tua dan Warga Sekolah', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pergelaran teater akhir jenjang SD secara mandiri, kompak, dan berkesan.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menguasai teknik dasar akting (olah tubuh, olah suara, olah rasa/sukma), menyusun naskah fragmen pendek, dan mementaskan adegan fragmen dengan artistik sederhana.',
    elements: seniEl('Seni Teater', ['Olah Tubuh, Olah Suara & Olah Rasa', 'Teknik Dasar Akting Fragmen', 'Penulisan Naskah Fragmen'], ['Rancangan Pentas Fragmen Sederhana', 'Apresiasi Fragmen & Pantomim', 'Pementasan Fragmen Kelas VII']),
    sem1: [
      { babTitle: 'Bab 1: Teknik Dasar Akting (Olah Tubuh, Olah Suara & Olah Rasa)', lingkupMateri: 'Peregangan Tubuh Aktor, Artikulasi-Intonasi-Diksi-Proyeksi Suara, serta Latihan Konsentrasi dan Imajinasi', elementName: 'Mengalami (Experiencing)', tpName: 'Mempraktikkan teknik dasar olah tubuh, olah suara, dan olah rasa dalam latihan pemeranan.' },
      { babTitle: 'Bab 2: Mengenal Seni Peran Fragmen & Pementasan Adegan Pendek', lingkupMateri: 'Pengertian Fragmen, Pembacaan Naskah (Bedah Naskah Sederhana), dan Bloking Dasar Panggung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menerapkan bloking panggung dasar saat memerankan adegan fragmen secara berkelompok.' },
      { babTitle: 'Bab 3: Mengapresiasi Ragam Pertunjukan Fragmen & Teater Anak/Remaja', lingkupMateri: 'Mengamati Ekspresi Aktor, Penggunaan Properti Sederhana, dan Pesan Kemanusiaan dalam Lakon', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis unsur keaktoran dan amanat dalam sebuah pertunjukan fragmen drama.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penulisan Naskah Fragmen Bertema Kehidupan Remaja', lingkupMateri: 'Menentukan Premis, Profil Tokoh, Konflik Pendek, dan Penulisan Dialog Alami', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menulis naskah fragmen berdurasi 10–15 menit tentang dinamika kehidupan remaja sekolah.' },
      { babTitle: 'Bab 5: Tata Rias Karakter Sederhana, Kostum & Seting Panggung', lingkupMateri: 'Membuat Setting Minimalis Fungsional dan Rias Dasar Agar Wajah Tampak Jelas di Panggung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menata rias, busana, dan seting panggung minimalis sesuai tuntutan naskah fragmen.' },
      { babTitle: 'Bab 6: Pergelaran Fragmen Kelas VII', lingkupMateri: 'Pementasan Fragmen Karya Siswa dan Evaluasi Umpan Balik Teman Sejawat', elementName: 'Berdampak (Impacting)', tpName: 'Mementaskan fragmen drama secara berkelompok dengan komunikasi panggung yang efektif.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Memahami keunikan seni pantomim dan teater tradisional Nusantara, merancang naskah pantomim serta naskah lakon tradisi modernisasi, dan mementaskan karya bertema lokal.',
    elements: seniEl('Seni Teater', ['Teknik Pantomim Tunggal & Kelompok', 'Teater Tradisional Nusantara', 'Naskah Pantomim & Teater Tradisi'], ['Tata Rias Pantomim & Efek Bunyi', 'Kajian Budaya Teater Rakyat', 'Pagelaran Pantomim/Teater Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Konsep & Teknik Dasar Seni Pantomim', lingkupMateri: 'Gerak Imajinatif Benda Tak Kasat Mata, Teknik Staccato/Legato Tubuh, dan Ekspresi Wajah Kuat', elementName: 'Mengalami (Experiencing)', tpName: 'Mempraktikkan teknik dasar pantomim termasuk gerak ilusi ruang dan ekspresi wajah yang tajam.' },
      { babTitle: 'Bab 2: Merancang Naskah Pantomim & Tata Rias Putih-Hitam', lingkupMateri: 'Menyusun Skenario Adegan Pantomim Tanpa Kata, Rias Pantomim Klasik/Modern, dan Musik Iringan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyusun naskah adegan pantomim berpasangan/kelompok lengkap dengan tata rias dan musik iringan.' },
      { babTitle: 'Bab 3: Apresiasi Keunikan Teater Tradisional Daerah Nusantara', lingkupMateri: 'Mengenal Lenong Betawi, Randai Minangkabau, Mamanda Banjar, Ketoprak Jawa, dan Arja Bali', elementName: 'Merefleksikan (Reflecting)', tpName: 'Membandingkan struktur pertunjukan dan nilai kearifan lokal pada teater tradisional Indonesia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Teknik Pemeranan Teater Tradisional & Adaptasi Cerita Lokal', lingkupMateri: 'Interaksi Akrobatik/Tembang/Dialog Spontan dengan Penonton ala Teater Rakyat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Memerankan fragmen teater tradisional daerah atau adaptasinya dengan gaya komunikasi interaktif.' },
      { babTitle: 'Bab 5: Tata Artistik Panggung Terbuka / Arena Teater Rakyat', lingkupMateri: 'Penataan Seting Panggung Melingkar (Arena), Kostum Daerah, dan Efek Bunyi Tradisional', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang tata panggung arena dan pendukung artistik untuk pementasan teater tradisional.' },
      { babTitle: 'Bab 6: Festival Pantomim & Teater Tradisi Kelas VIII', lingkupMateri: 'Pementasan Bergiliran Pantomim dan Teater Tradisi Daerah dengan Diskusi Apresiasi', elementName: 'Berdampak (Impacting)', tpName: 'Mempertunjukkan karya pantomim dan teater daerah yang membangkitkan kebanggaan budaya.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Memahami konsep teater modern Indonesia dan penulisan naskah lakon utuh, manajemen penyutradaraan, perancangan artistik, serta produksi pementasan teater modern SMP.',
    elements: seniEl('Seni Teater', ['Teater Modern Indonesia & Alirannya', 'Penulisan Naskah Lakon Modern', 'Penyutradaraan & Manajemen Produksi'], ['Tata Lampu, Suara & Dekorasi Panggung', 'Kritik Pertunjukan Teater', 'Pergelaran Teater Akhir SMP']),
    sem1: [
      { babTitle: 'Bab 1: Dasar Pemeranan Teater Modern & Teknik Penguasaan Karakter', lingkupMateri: 'Pendekatan Akting Realis (Observasi Psikologis Tokoh), Konsistensi Emosi, dan Teknik Laku Panggung', elementName: 'Mengalami (Experiencing)', tpName: 'Menerapkan teknik pemeranan teater modern berdasar analisis psikologis dan fisik tokoh.' },
      { babTitle: 'Bab 2: Penulisan Naskah Lakon Teater Modern Bertema Sosial', lingkupMateri: 'Mengembangkan Ide Isu Lingkungan/Digital/Keluarga Menjadi Naskah Drama Utuh Berstruktur', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyusun naskah lakon teater modern utuh dengan konflik dramatik yang kuat dan dialog tajam.' },
      { babTitle: 'Bab 3: Kritik Seni Teater & Analisis Unsur Pertunjukan', lingkupMateri: 'Menilai Kesatuan Keaktoran, Penyutradaraan, Dramaturgi, dan Tata Artistik Pertunjukan', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menulis ulasan kritis yang terstruktur terhadap pertunjukan teater modern.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Perancangan Tata Artistik (Dekorasi, Pencahayaan & Tata Suara)', lingkupMateri: 'Blueprint Tata Panggung, Pemilihan Warna Cahaya Suasana, dan Playlist Musik-Efek Suara', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang tata panggung, tata lampu dasar, dan tata suara sesuai konsep penyutradaraan.' },
      { babTitle: 'Bab 5: Manajemen Produksi & Latihan Penyutradaraan Terpadu', lingkupMateri: 'Jadwal Produksi (Reading, Blocking, Running, Gladi), Publikasi, dan Koordinasi Kru Panggung', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengelola proses produksi teater secara sistematis dari pembacaan naskah hingga gladi bersih.' },
      { babTitle: 'Bab 6: Pergelaran Teater Modern Akhir Jenjang SMP/MTs', lingkupMateri: 'Pementasan Lakon Karya Kelas IX Lengkap dengan Buku Acara dan Refleksi Penonton', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan pergelaran teater modern akhir jenjang SMP secara kolaboratif dan bermutu.' },
    ],
  },
  // SMA Fase E & F (10, 11, 12)
  {
    level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Menganalisis seni peran dan konsep dramaturgi dasar, mengeksplorasi teater gerak/monolog/kolaboratif, menciptakan lakon pendek berakar realitas sosial, dan mempresentasikan pementasan kelas.',
    elements: seniEl('Seni Teater', ['Olah Tubuh-Vokal-Sukma Tingkat Lanjut', 'Dramaturgi & Monolog/Adegan Realis', 'Teater Kolaboratif Isu Remaja'], ['Penulisan Naskah Lakon Pendek', 'Tata Artistik Simbolik', 'Pementasan Teater Fase E']),
    sem1: [
      { babTitle: 'Bab 1: Seni Peran & Pembentukan Karakter Realis vs Non-Realis', lingkupMateri: 'Penggalian Emosi Jujur, Karakterisasi Sosio-Psikologis, dan Eksplorasi Teater Tubuh/Simbolik', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis dan mempraktikkan perbedaan pendekatan seni peran realis dan non-realis.' },
      { babTitle: 'Bab 2: Teknik Monolog & Penguasaan Ruang Panggung Tunggal', lingkupMateri: 'Struktur Dramatik Monolog, Perubahan Emosi Kontras, dan Interaksi dengan Objek Imajiner', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menampilkan petikan monolog dengan penguasaan vokal, transisi emosi, dan fokus ruang panggung.' },
      { babTitle: 'Bab 3: Apresiasi Sejarah Teater Tradisi hingga Kontemporer Indonesia', lingkupMateri: 'Transformasi Teater Rakyat Menuju Teater Modern Nusantara dan Kritik Sosial dalam Lakon', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menganalisis nilai sosial-budaya serta inovasi artistik dalam sejarah perkembangan teater Indonesia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penulisan Naskah Lakon Pendek Berbasis Riset Sosial', lingkupMateri: 'Wawancara/Observasi Isu Masyarakat Sekitar sebagai Bahan Penulisan Naskah Teater Docudrama/Realis', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menulis naskah lakon pendek berdasarkan riset isu sosial nyata di lingkungan sekitar.' },
      { babTitle: 'Bab 5: Perancangan Artistik & Ilustrasi Audio-Visual Panggung', lingkupMateri: 'Tata Panggung Simbolik, Musik Latar Live/Digital, dan Manajemen Gladi Pementasan', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang konsep artistik dan efek panggung untuk memperkuat makna naskah lakon.' },
      { babTitle: 'Bab 6: Pementasan Teater Sosial & Forum Diskusi Penonton', lingkupMateri: 'Pergelaran Lakon Karya Kelas X Disertai Diskusi Terbuka dengan Audiens', elementName: 'Berdampak (Impacting)', tpName: 'Mementaskan teater berbasis isu sosial dan memfasilitasi dialog empatik bersama penonton.' },
    ],
  },
  {
    level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Mendalami penyutradaraan, penulisan naskah adaptasi sastra/lokal ke format teater kontemporer, desain artistik terpadu (tata panggung, cahaya, rias, busana), dan festival teater.',
    elements: seniEl('Seni Teater', ['Teknik Penyutradaraan & Konsep Garap', 'Adaptasi Karya Sastra ke Lakon Teater', 'Desain Skenografi (Panggung & Cahaya)'], ['Pemeranan Ensemble & Dinamika', 'Kritik Dramaturgi Lanjut', 'Festival Teater Fase F']),
    sem1: [
      { babTitle: 'Bab 1: Ilmu Penyutradaraan & Penafsiran Naskah (Director’s Concept)', lingkupMateri: 'Konsep Penyutradaraan, Interpretasi Tema Utama, Pembentukan Ensemble Aktor, dan Peta Bloking', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merumuskan konsep penyutradaraan (director’s concept) yang terpadu atas sebuah naskah lakon.' },
      { babTitle: 'Bab 2: Teknik Adaptasi Cerpen / Puisi / Legenda Menjadi Naskah Teater', lingkupMateri: 'Transformasi Narasi Sastra Menjadi Aksi Panggung, Monolog Kolektif, dan Adegan Dramatik', elementName: 'Menciptakan (Making/Creating)', tpName: 'Mengadaptasi karya sastra atau cerita lisan lokal menjadi naskah pertunjukan teater kontemporer.' },
      { babTitle: 'Bab 3: Studi Estetika Teater Dunia & Teater Kontemporer Indonesia', lingkupMateri: 'Realisme Stanislavski, Teater Epik Brecht, hingga Karya Putu Wijaya, Rendra, dan Teater Koma', elementName: 'Mengalami (Experiencing)', tpName: 'Membandingkan gagasan dramaturgi dan metode pemeranan tokoh teater modern Indonesia serta dunia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Desain Skenografi (Tata Panggung, Cahaya, Bunyi & Multimedia)', lingkupMateri: 'Maket Panggung Skala Kecil, Desain Pencahayaan Psikologis, dan Integrasi Proyeksi Visual', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Merancang desain skenografi lengkap berupa maket panggung dan plot tata cahaya.' },
      { babTitle: 'Bab 5: Penulisan Kritik Pertunjukan & Evaluasi Artistik', lingkupMateri: 'Analisis Komprehensif Pertunjukan Teater dari Sudut Pandang Dramaturgi dan Resepsi Penonton', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menyusun esai kritik teater secara analitis, berimbang, dan argumentatif.' },
      { babTitle: 'Bab 6: Festival Teater Adaptasi Sastra Pelajar', lingkupMateri: 'Pelaksanaan Pementasan Naskah Adaptasi dalam Festival Kelas XI dengan Tata Artistik Penuh', elementName: 'Berdampak (Impacting)', tpName: 'Menyelenggarakan festival teater pelajar yang menghidupkan apresiasi sastra dan budaya.' },
    ],
  },
  {
    level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menciptakan karya pertunjukan teater orisinal penuh sebagai proyek akhir jenjang SMA, mengelola manajemen produksi mandiri secara profesional, dan mengkaji dampak sosial pertunjukan.',
    elements: seniEl('Seni Teater', ['Manajemen Produksi Seni Pertunjukan', 'Penulisan & Penyutradaraan Karya Orisinal', 'Pemeranan Matang & Improvisasi Lanjut'], ['Skenografi & Tata Teknik Pentas', 'Kajian Dampak Sosial Teater', 'Pergelaran Tugas Akhir SMA']),
    sem1: [
      { babTitle: 'Bab 1: Riset Lakon Orisinal & Pendalaman Dramaturgi Proyek Akhir', lingkupMateri: 'Penentuan Gagasan Besar Karya Akhir, Observasi Lapangan, dan Penyusunan Draf Naskah Orisinal', elementName: 'Mengalami (Experiencing)', tpName: 'Melakukan riset dramaturgi untuk melahirkan konsep dan draf naskah pertunjukan tugas akhir.' },
      { babTitle: 'Bab 2: Manajemen Produksi Pertunjukan Profesional (Pra-Produksi)', lingkupMateri: 'Struktur Pimpinan Produksi, Anggaran Kreatif, Sponsor/Kemitraan Sekolah, dan Pemasaran Seni', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Menyusun rencana anggaran, struktur panitia produksi, dan strategi publikasi pertunjukan teater.' },
      { babTitle: 'Bab 3: Eksplorasi Pemeranan Lanjut & Sinkronisasi Tim Artistik', lingkupMateri: 'Lokakarya Pendalaman Tokoh, Tempo Dramatik Kelompok, serta Uji Coba Kostum-Musik-Cahaya', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengevaluasi dan menyempurnakan keselarasan keaktoran dengan desain artistik selama proses latihan.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penyempurnaan Lakon Orisinal & Gladi Teknis (Technical Rehearsal)', lingkupMateri: 'Integrasi Cue Tata Cahaya, Tata Suara, Pergantian Dekorasi, dan Ketepatan Waktu Adegan', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menyelesaikan produksi naskah orisinal dan melaksanakan gladi teknis-bersih tanpa hambatan.' },
      { babTitle: 'Bab 5: Dokumentasi Pertunjukan, Arsip Program & Portofolio Karya', lingkupMateri: 'Pembuatan Video Dokumentasi Multikamera, Buku Program Artistik, dan Arsip Karya Siswa', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mendokumentasikan keseluruhan proses kreatif hingga pementasan menjadi portofolio pertunjukan.' },
      { babTitle: 'Bab 6: Pergelaran Teater Tugas Akhir Jenjang SMA/MA', lingkupMateri: 'Pementasan Teater Terbuka untuk Publik Sekolah-Masyarakat serta Diskusi Reflektif Pasca-Pentas', elementName: 'Berdampak (Impacting)', tpName: 'Mempersembahkan pergelaran teater akhir jenjang SMA yang menggugah kesadaran kemanusiaan.' },
    ],
  },
];

// =========================================================
// MUATAN LOKAL / BAHASA DAERAH (SD 1-6, SMP 7-9, SMA 10-12)
// =========================================================
const mulokEl = (m1: string[], m2: string[]) => [
  { name: 'Menyimak & Memahami Budaya Lokal', description: 'Menyimak tuturan lisan bahasa daerah dan memahami konteks adat, unggah-ungguh/etika berbahasa setempat.', essentialMaterials: [m1[0]] },
  { name: 'Membaca & Memirsa Teks/Aksara Daerah', description: 'Membaca teks narasi, tembang/pantun, atau aksara daerah dengan pelafalan dan pemahaman makna.', essentialMaterials: [m1[1] || m1[0]] },
  { name: 'Berbicara & Berkomunikasi Santun', description: 'Menggunakan kosakata dan ragam tingkatan bahasa daerah secara santun dalam pergaulan.', essentialMaterials: [m2[0]] },
  { name: 'Menulis & Melestarikan Kearifan Lokal', description: 'Menulis teks atau karya budaya daerah serta mengimplementasikan kearifan lokal sehari-hari.', essentialMaterials: [m2[1] || m2[0]] },
];

const MULOK_SPECS: GradeSpec[] = [
  {
    level: 'SD', grade: 1, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase A (Kelas 1): Mengenali kosakata bahasa daerah tentang diri, anggota tubuh, keluarga, salam santun, dan lagu permainan anak daerah.',
    elements: mulokEl(['Salam Santun & Kosakata Diri', 'Lagu Permainan Anak Daerah'], ['Ungkapan Sopan Keluarga', 'Cerita Pendek Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Salam Santun & Mengenal Diri dalam Bahasa Daerah', lingkupMateri: 'Kosakata Perkenalan Nama, Sapaan Kepada Orang Tua/Guru, dan Ungkapan Terima Kasih Daerah', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Mengucapkan salam, perkenalan diri, dan ungkapan terima kasih dalam bahasa daerah secara santun.' },
      { babTitle: 'Bab 2: Kosakata Anggota Tubuh, Keluarga & Lingkungan Rumah', lingkupMateri: 'Menyebutkan Nama Anggota Tubuh, Sebutan Keluarga Inti, dan Benda di Rumah dalam Bahasa Daerah', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Mengidentifikasi kosakata anggota tubuh dan keluarga serta mengucapkannya dengan lafal tepat.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Lagu Permainan Anak & Dongeng Hewan Daerah', lingkupMateri: 'Menyanyikan Lagu Dolanan Anak Daerah Setempat dan Menyimak Dongeng Pendek Daerah', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Menyanyikan lagu permainan anak daerah serta menceritakan kembali isi dongeng dengan kalimat sederhana.' },
      { babTitle: 'Bab 4: Mengenal Nama Tumbuhan, Hewan & Kebersihan Lingkungan', lingkupMateri: 'Kosakata Flora-Fauna Lokal dan Pembiasaan Kata Sopan saat Bermain Bersama Teman', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis kata-kata sederhana bahasa daerah tentang alam sekitar dan mempraktikkan sikap santun.' },
    ],
  },
  {
    level: 'SD', grade: 2, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase A (Kelas 2): Memahami kalimat ajakan-permintaan santun, membaca nyaring cerita rakyat pendek, mengenal ragam makanan dan permainan tradisional setempat.',
    elements: mulokEl(['Kalimat Sopan & Permainan Tradisional', 'Cerita Rakyat Pendek Daerah'], ['Makanan Khas & Adat Sekitar', 'Menulis Kalimat Sederhana Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Kalimat Permintaan Izin, Ajakan & Permintaan Maaf Santun', lingkupMateri: 'Praktik Percakapan Singkat Menggunakan Ragam Bahasa Sopan kepada Orang yang Lebih Tua', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Mempraktikkan dialog pendek permintaan izin dan maaf menggunakan ungkapan sopan bahasa daerah.' },
      { babTitle: 'Bab 2: Mengenal Permainan Tradisional & Lagu Daerah', lingkupMateri: 'Aturan Permainan Tradisional Setempat, Kosakata Alat Main, dan Nyanyian Pengiringnya', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Memahami aturan dan menyanyikan lagu permainan tradisional daerah setempat.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Membaca Teks Pendek Tentang Kuliner & Hasil Alam Daerah', lingkupMateri: 'Pengenalan Makanan Tradisional, Bahan Pangan Lokal, dan Makna Syukur Panen/Alam', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Membaca teks pendek tentang makanan khas daerah dan memahami kosakata barunya.' },
      { babTitle: 'Bab 4: Menulis Kalimat Sederhana & Menggambar Tradisi Lokal', lingkupMateri: 'Menyusun 3–5 Kalimat Sederhana Berbahasa Daerah Tentang Kegiatan Sehari-hari dan Budaya Rumah', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis kalimat sederhana dalam bahasa daerah dengan ejaan yang tepat.' },
    ],
  },
  {
    level: 'SD', grade: 3, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase B (Kelas 3): Memahami penggunaan tingkat tutur/ragam halus sederhana, membaca puisi/pantun atau tembang anak daerah, dan mengenal rumah serta pakaian adat setempat.',
    elements: mulokEl(['Ragam Bahasa Halus & Biasa', 'Puisi/Tembang Anak Daerah'], ['Budaya Rumah & Busana Adat', 'Menulis Paragraf Bahasa Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Ragam Bahasa Pergaulan & Ragam Hormat Daerah', lingkupMateri: 'Membedakan Penggunaan Kata Untuk Teman Sebaya dan Untuk Orang Tua/Guru dalam Dialog', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Membedakan dan menggunakan kata sapaan sebaya serta kata hormat bahasa daerah secara tepat.' },
      { babTitle: 'Bab 2: Mengapresiasi Pantun / Tembang Anak / Puisi Daerah', lingkupMateri: 'Membaca Indah Pantun/Tembang Nasihat Daerah dan Menjelaskan Pesan Keluhuran Budinya', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Melafalkan pantun atau tembang anak daerah serta menjelaskan nasihat yang terkandung di dalamnya.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Mengenal Rumah Adat, Pakaian Adat & Alat Musik Daerah', lingkupMateri: 'Kosakata Bagian Rumah Adat, Kelengkapan Pakaian Adat, dan Nilai Gotong Royong Masyarakat', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Mendeskripsikan rumah adat dan pakaian tradisional daerah menggunakan bahasa daerah.' },
      { babTitle: 'Bab 4: Menulis Paragraf Narasi Pengalaman Berbahasa Daerah', lingkupMateri: 'Menyusun Cerita Pengalaman Mengikuti Kerja Bakti atau Upacara Adat Lokal', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis paragraf narasi sederhana berbahasa daerah bertema kegiatan gotong royong.' },
    ],
  },
  {
    level: 'SD', grade: 4, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase B (Kelas 4): Mengenal aksara/ortografi lokal daerah setempat, memahami teks legenda/asal-usul tempat lokal, peribahasa daerah, dan membuat laporan pengamatan budaya.',
    elements: mulokEl(['Pengenalan Aksara/Ortografi Daerah', 'Legenda & Asal-Usul Daerah'], ['Peribahasa & Ungkapan Adat', 'Laporan Budaya Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Mengenal Aksara / Penulisan Khusus Bahasa Daerah Setempat', lingkupMateri: 'Huruf Dasar Aksara Daerah (atau Ortografi Diakritik Lokal) dan Membaca Kata Sederhana', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Mengenali bentuk huruf aksara atau penulisan khas daerah serta membaca kosakata dasarnya.' },
      { babTitle: 'Bab 2: Menyimak & Membaca Legenda Asal-Usul Wilayah Setempat', lingkupMateri: 'Tokoh, Latar Geografis Lokal, dan Nilai Keteladanan dari Legenda Masyarakat Daerah', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Menceritakan kembali isi legenda daerah dengan bahasa daerah yang runtut dan santun.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Peribahasa Daerah & Dialog Tata Krama Bertamu', lingkupMateri: 'Arti Kiasan Peribahasa Lokal serta Simulasi Dialog Bertamu sesuai Adat Sopan Santun', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Menggunakan ungkapan peribahasa daerah dan tata krama dialog bertamu dengan tepat.' },
      { babTitle: 'Bab 4: Menulis Teks Deskripsi Kerajinan / Kesenian Khas Daerah', lingkupMateri: 'Mendeskripsikan Proses dan Keindahan Tenun/Anyaman/Tari Lokal dalam Bahasa Daerah', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis teks deskripsi tentang kerajinan atau kesenian khas daerah setempat.' },
    ],
  },
  {
    level: 'SD', grade: 5, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Membaca dan menulis kata/kalimat beraksara daerah (atau teks sastra lokal), memahami teks pidato pendek/pewara, serta mengkaji kearifan lokal pelestarian alam.',
    elements: mulokEl(['Membaca & Menulis Aksara/Sastra Daerah', 'Kearifan Lokal Pelestarian Alam'], ['Pewara / Sambutan Sederhana Daerah', 'Karya Sastra Pantun/Tembang']),
    sem1: [
      { babTitle: 'Bab 1: Membaca & Menulis Kalimat dengan Aksara/Ejaan Daerah', lingkupMateri: 'Sandhangan/Tanda Bunyi Aksara Daerah serta Penulisan Nama Tempat dan Kalimat Sederhana', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Membaca dan menuliskan kalimat sederhana menggunakan aksara atau kaidah ejaan bahasa daerah.' },
      { babTitle: 'Bab 2: Kearifan Lokal Masyarakat dalam Menjaga Kelestarian Alam', lingkupMateri: 'Tradisi Adat Penjagaan Hutan, Laut/Sasi, dan Mata Air sebagai Etika Ekologi Nusantara', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Menjelaskan makna dan manfaat kearifan lokal masyarakat dalam menjaga kelestarian lingkungan.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Berpidato Pendek & Memandu Acara Sederhana Berbahasa Daerah', lingkupMateri: 'Struktur Pembuka, Isi, Penutup Pidato Santun serta Penggunaan Ragam Hormat Daerah', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Menyampaikan sambutan pendek atau memandu acara kelas menggunakan bahasa daerah santun.' },
      { babTitle: 'Bab 4: Menulis Tembang / Pantun Nasihat & Cerita Kearifan Lokal', lingkupMateri: 'Aturan Baris, Rima/Guru Lagu-Wilangan Daerah dalam Menyusun Pantun atau Tembang Anak', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menciptakan pantun, syair, atau tembang daerah berisi nasihat kehidupan sehari-hari.' },
    ],
  },
  {
    level: 'SD', grade: 6, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Menguasai teks informasi budaya daerah, berpidato resmi berunggah-ungguh, menulis karangan budaya/cerpen pendek berbahasa daerah, dan mengapresiasi seni tradisi lokal.',
    elements: mulokEl(['Teks Informasi Sejarah & Tokoh Daerah', 'Pidato & Diskusi Berbahasa Daerah'], ['Aksara Daerah & Sastra Klasik Anak', 'Karya Pelestarian Budaya Sekolah']),
    sem1: [
      { babTitle: 'Bab 1: Membaca Teks Tokoh Pejuang & Pelestari Budaya Daerah', lingkupMateri: 'Biografi Tokoh Daerah, Peran Masyarakat bagi Kemerdekaan, dan Nilai Keteladanan', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Mengidentifikasi gagasan utama dan nilai keteladanan dari teks biografi tokoh daerah.' },
      { babTitle: 'Bab 2: Membaca Paragraf Aksara Daerah & Karya Sastra Klasik Lokal', lingkupMateri: 'Membaca Teks Aksara Daerah/Sastra Lisan dengan Pemahaman Makna Terperinci', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Membaca dan menyalin teks beraksara daerah atau sastra lisan menjadi tulisan latin yang benar.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Berpidato Resmi (Sesora/Sambah) dalam Acara Sekolah', lingkupMateri: 'Pidato Perpisahan Kelas VI atau Penyambutan Tamu Menggunakan Ragam Bahasa Halus', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Berpidato dalam bahasa daerah halus dengan pelafalan, intonasi, dan sikap tubuh yang santun.' },
      { babTitle: 'Bab 4: Menyusun Majalah Dinding / Buku Mini Kearifan Lokal Daerah', lingkupMateri: 'Artikel Budaya, Resep Kuliner Khas, Pantun, dan Ajakan Melestarikan Bahasa Ibu', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menyusun karya tulis majalah dinding berbahasa daerah untuk mempromosikan budaya lokal.' },
    ],
  },
  // SMP Fase D (Kelas 7, 8, 9)
  {
    level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase D (Kelas 7): Memahami teks tanggapan deskriptif objek budaya, cerita rakyat/babad daerah, ragam tingkat tutur bahasa, dan menulis teks deskripsi serta aksara daerah.',
    elements: mulokEl(['Teks Deskripsi Objek Budaya Lokal', 'Cerita Rakyat & Unggah-Ungguh Basa'], ['Sastra Lisan / Tembang / Gurindam', 'Menulis Teks & Aksara Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Teks Deskripsi Tempat Wisata & Upacara Adat Daerah', lingkupMateri: 'Struktur Deskripsi Bahasa Daerah, Kosakata Spesifik Budaya, dan Analisis Nilai Adat', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Menganalisis struktur dan kebahasaan teks deskripsi tentang objek budaya daerah setempat.' },
      { babTitle: 'Bab 2: Penguasaan Tingkat Tutur Bahasa Daerah dalam Pergaulan', lingkupMateri: 'Penerapan Ragam Ngoko/Biasa dan Krama/Halus dalam Percakapan Keluarga serta Sekolah', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Menggunakan tingkatan tutur bahasa daerah yang sesuai dengan mitra tutur dan situasi sosial.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Cerita Rakyat, Kepahlawanan Lokal & Sastra Lisan', lingkupMateri: 'Unsur Intrinsik Cerita Rakyat, Makna Pantun/Tembang Daerah, dan Penyampaian Lisan Ekspresif', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Menelaah pesan moral cerita rakyat dan melantunkan sastra lisan atau tembang daerah.' },
      { babTitle: 'Bab 4: Penulisan Kalimat/Paragraf Aksara Daerah & Profil Budaya', lingkupMateri: 'Kaidah Penulisan Aksara Daerah Tingkat Menengah dan Menyusun Profil Tradisi Setempat', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis paragraf berbahasa daerah serta alih aksara ke aksara daerah secara cermat.' },
    ],
  },
  {
    level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase D (Kelas 8): Menganalisis teks legenda/sejarah lokal, teks wawancara tokoh adat, gaya bahasa/majasi daerah, dan menulis artikel atau drama pendek berbahasa daerah.',
    elements: mulokEl(['Teks Wawancara Tokoh Budaya', 'Sastra Daerah & Gaya Bahasa Lokal'], ['Drama Rakyat / Dialog Interaktif', 'Pelestarian Bahasa & Aksara Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Teks Wawancara Tokoh Adat & Pelaku Seni Tradisi', lingkupMateri: 'Etika Bertanya Santun Bahasa Daerah, Menyusun Daftar Pertanyaan, dan Laporan Hasil Wawancara', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Melakukan wawancara dengan tokoh adat atau seniman daerah menggunakan tata krama bahasa daerah.' },
      { babTitle: 'Bab 2: Mengkaji Puisi Modern / Geguritan / Syair Berbahasa Daerah', lingkupMateri: 'Diksi Puitis Daerah, Gaya Bahasa (Purwakanthi/Paribasan/Sajak), dan Deklamasi Indah', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Menganalisis unsur keindahan bunyi dan makna puisi berbahasa daerah serta mendeklamasikannya.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Mengenal Seni Pertunjukan & Naskah Drama Daerah', lingkupMateri: 'Struktur Dialog Pertunjukan Rakyat Lokal dan Alih Wahana Cerita Rakyat ke Naskah Drama', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Memerankan fragmen drama berbahasa daerah yang mengangkat nilai kearifan lokal.' },
      { babTitle: 'Bab 4: Penulisan Artikel Pelestarian Lingkungan & Aksara Daerah', lingkupMateri: 'Menulis Artikel Opini Ringan Berbahasa Daerah serta Penerapan Aksara Angka/Tanda Baca Daerah', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Menulis artikel singkat berbahasa daerah tentang pelestarian budaya dan lingkungan lokal.' },
    ],
  },
  {
    level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase D (Kelas 9): Menganalisis teks laporan observasi adat istiadat, berpidato dan menjadi pewara acara adat berbahasa daerah, menulis cerpen daerah, dan menyusun kampanye digital bahasa ibu.',
    elements: mulokEl(['Pewara & Pidato Acara Adat Daerah', 'Teks Laporan & Cerpen Bahasa Daerah'], ['Sastra Klasik & Aksara Lanjut', 'Digitalisasi Bahasa & Budaya Lokal']),
    sem1: [
      { babTitle: 'Bab 1: Teks Laporan Hasil Observasi Upacara Adat & Kuliner Daerah', lingkupMateri: 'Observasi Prosesi Adat/Ekonomi Kreatif Lokal dan Penyusunan Laporan Objektif Berbahasa Daerah', elementName: 'Menyimak & Memahami Budaya Lokal', tpName: 'Menyusun laporan observasi tradisi atau kuliner khas daerah menggunakan bahasa daerah baku.' },
      { babTitle: 'Bab 2: Teknik Berpidato & Pranatacara / Pewara Acara Resmi Daerah', lingkupMateri: 'Struktur Pidato Adat, Pilihan Kata Kehormatan, Vokal Berwibawa, dan Pengendalian Panggung', elementName: 'Berbicara & Berkomunikasi Santun', tpName: 'Mempraktikkan peran pewara atau orator dalam acara sekolah menggunakan bahasa daerah halus.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Apresiasi & Penciptaan Cerpen Berbahasa Daerah', lingkupMateri: 'Analisis Karakteristik Cerpen Berbahasa Daerah dan Menulis Cerita Pendek Kontemporer Lokal', elementName: 'Membaca & Memirsa Teks/Aksara Daerah', tpName: 'Menulis cerita pendek berbahasa daerah yang memadukan nilai luhur lokal dan realitas remaja.' },
      { babTitle: 'Bab 4: Proyek Kampanye Digital Pelestarian Bahasa Ibu & Aksara Daerah', lingkupMateri: 'Konten Video/Infografis Dwibahasa Daerah-Indonesia serta Kaligrafi/Tipografi Aksara Daerah', elementName: 'Menulis & Melestarikan Kearifan Lokal', tpName: 'Membuat media kampanye digital kreatif untuk mengajak generasi muda bangga berbahasa daerah.' },
    ],
  },
  // SMA Fase E & F (10, 11, 12)
  {
    level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase E (Kelas 10): Menganalisis teks artikel budaya dan filosofi adat daerah, menulis karya sastra daerah, berdiskusi santun dalam ragam bahasa formal, dan membaca naskah beraksara lokal.',
    elements: seniEl('Muatan Lokal / Bahasa Daerah', ['Artikel Budaya & Filosofi Adat', 'Sastra Daerah (Tembang/Syair/Puisi)'], ['Aksara Daerah & Naskah Klasik', 'Diskusi & Pidato Bahasa Formal']),
    sem1: [
      { babTitle: 'Bab 1: Artikel Kebudayaan & Filosofi Kearifan Lokal Nusantara', lingkupMateri: 'Kajian Nilai Falsafah Hidup Masyarakat Adat Setempat dan Teks Eksposisi Budaya Daerah', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis nilai falsafah hidup dan kearifan lokal dalam teks artikel budaya berbahasa daerah.' },
      { babTitle: 'Bab 2: Sastra Daerah (Tembang/Pantun Adat/Puisi) & Nilai Moral', lingkupMateri: 'Kaidah Metrum Sastra Daerah, Analisis Makna Simbolis, dan Deklamasi/Tembang Ekspresif', elementName: 'Merefleksikan (Reflecting)', tpName: 'Mengapresiasi dan menampilkan karya sastra daerah sesuai kaidah irama dan pelafalan.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Aksara Daerah dalam Teks Sastra & Prasasti/Naskah Lama', lingkupMateri: 'Membaca Teks Aksara Daerah Panjang serta Alih Aksara Latin-Daerah Secara Akurat', elementName: 'Berpikir dan Bekerja Artistik', tpName: 'Mengalihaksarakan teks aksara daerah dari kutipan naskah lokal atau papan nama budaya.' },
      { babTitle: 'Bab 4: Penulisan Esai & Video Dokumenter Budaya Lokal', lingkupMateri: 'Menyusun Esai Reflektif Berbahasa Daerah tentang Tantangan Eksistensi Bahasa Daerah di Era Digital', elementName: 'Berdampak (Impacting)', tpName: 'Memproduksi esai atau dokumenter singkat berbahasa daerah untuk pelestarian budaya setempat.' },
    ],
  },
  {
    level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase F (Kelas 11): Mengkaji teks pidato adat/pernikahan/musyawarah, menulis cerkak/cerpen daerah bertema kritis, membandingkan ragam dialek, dan mendesain seni pertunjukan berbahasa daerah.',
    elements: seniEl('Muatan Lokal / Bahasa Daerah', ['Retorika Adat & Musyawarah Daerah', 'Kajian Dialek & Sosiolinguistik Lokal'], ['Cerpen & Naskah Drama Daerah', 'Pertunjukan Budaya Kontemporer']),
    sem1: [
      { babTitle: 'Bab 1: Retorika Musyawarah Adat & Pidato Upacara Tradisional', lingkupMateri: 'Struktur Penyampaian Pendapat Adat, Pepatah-Petitih/Bebasan, dan Etika Dialog Santun', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis struktur retorika serta ungkapan adat dalam pidato dan musyawarah masyarakat.' },
      { babTitle: 'Bab 2: Kajian Ragam Dialek & Sosiolek Bahasa Daerah Setempat', lingkupMateri: 'Variasi Kosakata Wilayah Pesisir-Pegunungan, Pergeseran Bahasa Remaja, dan Pemetaan Kata', elementName: 'Merefleksikan (Reflecting)', tpName: 'Membandingkan variasi dialek lokal serta mengidentifikasi upaya revitalisasi kosakata langka.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Penulisan Cerpen / Naskah Sandiwara Berbahasa Daerah', lingkupMateri: 'Pengembangan Konflik Sosial-Budaya Modern dalam Cerita Pendek atau Naskah Sandiwara Daerah', elementName: 'Menciptakan (Making/Creating)', tpName: 'Menulis cerpen atau naskah sandiwara berbahasa daerah dengan penggunaan tingkat tutur akurat.' },
      { babTitle: 'Bab 4: Pementasan Sandiwara / Musikalisasi Sastra Daerah', lingkupMateri: 'Kolaborasi Aktor/Pembaca Puisi dengan Musik Tradisi Daerah untuk Komunitas Sekolah', elementName: 'Berdampak (Impacting)', tpName: 'Menampilkan pertunjukan sandiwara atau musikalisasi sastra berbahasa daerah di lingkungan sekolah.' },
    ],
  },
  {
    level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Muatan Lokal Fase F (Kelas 12): Mengkritisi naskah sastra klasik dan sejarah budaya lokal, mengembangkan produk ekonomi kreatif berbasis kearifan lokal, serta mempublikasikan karya literasi daerah.',
    elements: seniEl('Muatan Lokal / Bahasa Daerah', ['Filologi Ringan & Sastra Klasik Daerah', 'Kajian Kritik Budaya & Tradisi Lisan'], ['Kewirausahaan Budaya Lokal', 'Publikasi Antologi Bahasa Daerah']),
    sem1: [
      { babTitle: 'Bab 1: Kajian Naskah Kuno / Babat / Hikayat & Relevansi Etika Modern', lingkupMateri: 'Membaca Kutipan Naskah Klasik Daerah, Menggali Etika Kepemimpinan, dan Kebijaksanaan Ekologi', elementName: 'Mengalami (Experiencing)', tpName: 'Menganalisis ajaran moral dan etika sosial dalam naskah sastra klasik daerah setempat.' },
      { babTitle: 'Bab 2: Kritik Budaya & Eksistensi Seni Tradisi di Era Globalisasi', lingkupMateri: 'Menulis Tanggapan Kritis Mengenai Komodifikasi Budaya vs Pelestarian Nilai Adat Asli', elementName: 'Merefleksikan (Reflecting)', tpName: 'Menulis kritik budaya berbahasa daerah mengenai tantangan pelestarian tradisi di era modern.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Inovasi Ekonomi Kreatif & Wisata Edukasi Berbasis Kearifan Lokal', lingkupMateri: 'Merancang Konsep Storytelling Produk Kriya/Kuliner/Wisata Adat dalam Bahasa Daerah & Indonesia', elementName: 'Menciptakan (Making/Creating)', tpName: 'Merancang konsep narasi promosi produk budaya atau ekowisata daerah berbasis bahasa lokal.' },
      { babTitle: 'Bab 4: Publikasi Antologi Karya Sastra & Kamus Mini Bahasa Daerah', lingkupMateri: 'Penyuntingan Bersama Karya Puisi, Esai, Cerpen, dan Glosarium Kosakata Daerah Akhir Jenjang', elementName: 'Berdampak (Impacting)', tpName: 'Menerbitkan antologi atau dokumentasi literasi bahasa daerah sebagai warisan karya kelas XII.' },
    ],
  },
];

export const OFFICIAL_BSKAP_ARTS_SPORTS_PRESETS: SubjectPreset[] = [
  ...buildPresets('PJOK', PJOK_SPECS),
  ...buildPresets('Seni Musik', SENI_MUSIK_SPECS),
  ...buildPresets('Seni Rupa', SENI_RUPA_SPECS),
  ...buildPresets('Seni Tari', SENI_TARI_SPECS),
  ...buildPresets('Seni Teater', SENI_TEATER_SPECS),
  ...buildPresets('Muatan Lokal / Bahasa Daerah', MULOK_SPECS),
];
