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
  subject: string;
  level: SchoolLevel;
  grade: number;
  jpPerWeek: number;
  cpSummary: string;
  elements: Array<{ name: string; description: string; essentialMaterials: string[] }>;
  sem1: ChapterSpec[];
  sem2: ChapterSpec[];
}

function buildPrakaryaEl(aspect: string, phaseLabel: string, m1: string, m2: string, m3: string, m4: string) {
  return [
    { name: 'Observasi dan Eksplorasi', description: `Mengamati karakteristik bahan, alat, teknik, dan potensi ${aspect} di lingkungan lokal (${phaseLabel}).`, essentialMaterials: [m1] },
    { name: 'Desain/Perencanaan', description: `Menyusun rancangan produk, modifikasi alat/bahan, kemasan, dan kalkulasi kebutuhan ${aspect}.`, essentialMaterials: [m2] },
    { name: 'Produksi', description: `Mempraktikkan pembuatan produk atau sistem ${aspect} sesuai prosedur kerja aman dan standar mutu.`, essentialMaterials: [m3] },
    { name: 'Refleksi dan Evaluasi', description: `Mengevaluasi kualitas hasil produk, keberlanjutan lingkungan, serta kelayakan nilai guna/jual.`, essentialMaterials: [m4] },
  ];
}

function buildKodingEl(phaseLabel: string, m1: string, m2: string, m3: string, m4: string) {
  return [
    { name: 'Berpikir Komputasional', description: `Menerapkan dekomposisi, pengenalan pola, abstraksi, dan algoritma pemecahan masalah (${phaseLabel}).`, essentialMaterials: [m1] },
    { name: 'Literasi Digital', description: `Mengelola informasi, produksi konten digital aman, keamanan siber, dan kolaborasi ruang digital.`, essentialMaterials: [m2] },
    { name: 'Literasi dan Etika Kecerdasan Artifisial', description: `Memahami cara kerja AI, bias data, privasi, verifikasi kebenaran, dan tanggung jawab etis penggunaan AI.`, essentialMaterials: [m3] },
    { name: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', description: `Merancang prompt efektif, melatih model sederhana/klasifikasi, dan mengembangkan aplikasi berbasis AI.`, essentialMaterials: [m4] },
  ];
}

const PRAKARYA_AND_KODING_SPECS: GradeSpec[] = [
  // =========================================================
  // PRAKARYA: BUDI DAYA (SMP 7-9, SMA 10) & PKWU BUDI DAYA (SMA 11-12)
  // =========================================================
  {
    subject: 'Prakarya: Budi Daya', level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Memahami budi daya tanaman sayuran dan tanaman obat keluarga (TOGA), merencanakan lahan/media tanam ramah lingkungan, memelihara hingga panen, dan mengevaluasi hasil.',
    elements: buildPrakaryaEl('Budi Daya Tanaman', 'Fase D Kelas 7', 'Jenis & Syarat Tumbuh Tanaman Sayuran', 'Perencanaan Media Tanam & Bibit Unggul', 'Teknik Penanaman, Pemupukan Organik & Panen Sayuran', 'Evaluasi Mutu Panen Tanaman Sayuran & TOGA'),
    sem1: [
      { babTitle: 'Bab 1: Observasi Potensi Budi Daya Tanaman Sayuran Lokal', lingkupMateri: 'Klasifikasi Sayuran Daun, Buah, Umbi; Syarat Tumbuh, Bibit Unggul, dan Media Tanam Organik', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi jenis tanaman sayuran lokal serta kebutuhan media tanam dan unsur haranya.' },
      { babTitle: 'Bab 2: Praktik Budi Daya Tanaman Sayuran di Lahan Terbatas (Polibag/Vertikultur)', lingkupMateri: 'Persiapan Media Tanam Sekam-Kompos, Penyemaian, Penyiraman Terukur, dan Panen Kangkung/Sawi/Cabai', elementName: 'Produksi', tpName: 'Melaksanakan tahapan budi daya tanaman sayuran secara higienis di pekarangan sekolah.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Budi Daya Tanaman Obat Keluarga (TOGA)', lingkupMateri: 'Manfaat Jahe, Kunyit, Temulawak, Serai, Lidah Buaya; Desain Tata Letak Kebun TOGA Sekolah', elementName: 'Desain/Perencanaan', tpName: 'Merencanakan budi daya tanaman obat keluarga lengkap dengan jadwal pemeliharaan berkala.' },
      { babTitle: 'Bab 4: Penanaman, Pengendalian Hama Nabati & Evaluasi Panen TOGA', lingkupMateri: 'Pembuatan Pestisida Nabati Sederhana, Pemanenan Rimpang Sehat, dan Pengemasan Segar', elementName: 'Refleksi dan Evaluasi', tpName: 'Memanen tanaman obat keluarga dan mengevaluasi keberhasilan pertumbuhan serta hasil panennya.' },
    ],
  },
  {
    subject: 'Prakarya: Budi Daya', level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Memahami budi daya ternak kesayangan/unggas pedaging-petelur skala kecil dan modifikasi sistem hidroponik/akuaponik sederhana.',
    elements: buildPrakaryaEl('Budi Daya Ternak & Hidroponik', 'Fase D Kelas 8', 'Karakteristik Ternak Kesayangan & Unggas Lokal', 'Desain Kandang Sehat & Sistem Hidroponik Wick', 'Pemeliharaan Pakan, Sanitasi & Budidaya Hidroponik', 'Evaluasi Kesehatan Ternak & Hasil Budi Daya'),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Budi Daya Ternak Kesayangan & Satwa Harapan', lingkupMateri: 'Jenis Ternak Kesayangan (Kelinci, Burung Kicau, Hamster) dan Satwa Harapan (Lebah Madu/Ulat Sutera/Jangkrik)', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis kebutuhan pakan, habitat, dan sanitasi kandang dalam budi daya ternak kesayangan.' },
      { babTitle: 'Bab 2: Perencanaan & Simulasi Pemeliharaan Ternak/Satwa Harapan', lingkupMateri: 'Desain Kandang Sirkulasi Baik, Jadwal Pakan Bergizi, dan Pencegahan Penyakit Ternak', elementName: 'Desain/Perencanaan', tpName: 'Merancang rencana pemeliharaan ternak atau satwa harapan berprinsip kesejahteraan hewan.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Budi Daya Tanaman Sistem Hidroponik Sederhana (Sistem Sumbu/Wick)', lingkupMateri: 'Pembuatan Instalasi Botol/Boks Bekas, Larutan Nutrisi AB Mix, Pengukuran pH-TDS Dasar, dan Panen', elementName: 'Produksi', tpName: 'Mempraktikkan budi daya sayuran daun menggunakan sistem hidroponik sederhana dari bahan sekitar.' },
      { babTitle: 'Bab 4: Evaluasi Produktivitas & Kemasan Hasil Panen Hidroponik', lingkupMateri: 'Pengamatan Laju Pertumbuhan Tanaman, Pengemasan Segar Higienis, dan Refleksi Biaya Bahan', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi hasil panen hidroponik serta kelayakan kemasannya untuk lingkungan sekolah.' },
    ],
  },
  {
    subject: 'Prakarya: Budi Daya', level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Memahami budi daya ikan konsumsi dan ikan hias air tawar/payau serta sistem budi daya ikan dalam ember (budikdamber) berbasis ketahanan pangan keluarga.',
    elements: buildPrakaryaEl('Budi Daya Perikanan', 'Fase D Kelas 9', 'Karakteristik Ikan Konsumsi & Ikan Hias Air Tawar', 'Desain Wadah Kolam Terpal / Budikdamber', 'Pengelolaan Kualitas Air, Pembenihan & Pakan Ikan', 'Evaluasi Tingkat Kelangsungan Hidup & Panen Ikan'),
    sem1: [
      { babTitle: 'Bab 1: Observasi Budi Daya Ikan Konsumsi (Lele, Nila, Patin, Gurame)', lingkupMateri: 'Biologi Ikan Konsumsi Air Tawar, Parameter Kualitas Air (Suhu, pH, Oksigen Terlarut), dan Pakan Alami-Buatan', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis syarat kualitas air, pemilihan benih sehat, dan manajemen pakan ikan konsumsi.' },
      { babTitle: 'Bab 2: Praktik Budi Daya Ikan dan Sayuran dalam Ember (Budikdamber)', lingkupMateri: 'Perakitan Wadah Budikdamber Akuaponik, Tebar Benih Padat Terukur, Penggantian Air, dan Panen Terpadu', elementName: 'Produksi', tpName: 'Melaksanakan budi daya ikan lele dan kangkung secara terpadu pada sistem budikdamber.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Budi Daya Ikan Hias Air Tawar Populer', lingkupMateri: 'Jenis Ikan Hias (Cupang, Guppy, Koi, Arwana), Persiapan Akuarium, Aerasi, dan Aquascape Sederhana', elementName: 'Desain/Perencanaan', tpName: 'Merancang desain wadah dan jadwal perawatan budi daya ikan hias air tawar yang sehat.' },
      { babTitle: 'Bab 4: Evaluasi Kelangsungan Hidup Ikan & Analisis Biaya Sederhana', lingkupMateri: 'Menghitung Survival Rate (SR), Rasio Konversi Pakan (FCR Dasar), dan Nilai Ekonomis Hasil Panen', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi tingkat keberhasilan budi daya ikan berdasarkan data pertumbuhan dan kelayakan biaya.' },
    ],
  },
  {
    subject: 'Prakarya: Budi Daya', level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Menganalisis sistem budi daya tanaman pangan/hortikultura dan perikanan-peternakan berkelanjutan dengan modifikasi teknik dan bahan sesuai potensi lokal.',
    elements: buildPrakaryaEl('Budi Daya Modifikasi Lokal', 'Fase E Kelas 10', 'Potensi Agro-Maritim & Sumber Daya Budi Daya Daerah', 'Perancangan Modifikasi Sistem Budi Daya Ramah Lingkungan', 'Produksi Budi Daya Hortikultura / Perikanan Terkontrol', 'Evaluasi Mutu, Keberlanjutan & Daya Saing Produk'),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Potensi Budi Daya Tanaman Hortikultura & Jamur Pangan', lingkupMateri: 'Potensi Daerah, Pemilihan Komoditas Unggul (Melon/Cabai/Jamur Tiram), dan Teknik Pengendalian Hama Terpadu', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengeksplorasi komoditas hortikultura atau jamur pangan bernilai tinggi sesuai iklim lokal.' },
      { babTitle: 'Bab 2: Desain Modifikasi Media & Sistem Irigasi Tetes Sederhana', lingkupMateri: 'Rancangan Rumah Tanam Mini/Greenhouse Sederhana, Irigasi Tetes Hemat Air, dan Pupuk Kompos Cair', elementName: 'Desain/Perencanaan', tpName: 'Merancang modifikasi teknik irigasi hemat air dan media tanam berkelanjutan untuk budi daya.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Praktik Budi Daya Terkontrol & Pencatatan Pertumbuhan Harian', lingkupMateri: 'Pelaksanaan Pembibitan, Pemeliharaan Terukur, Pengendalian OPT Ramah Lingkungan, dan Pascapanen', elementName: 'Produksi', tpName: 'Melaksanakan budi daya tanaman atau perikanan termodifikasi secara disiplin dari tanam hingga panen.' },
      { babTitle: 'Bab 4: Evaluasi Kualitas Produk, Pengemasan Ramah Lingkungan & Peluang Pasar', lingkupMateri: 'Sortasi-Grading Hasil Panen, Kemasan Food-Grade Minimal Plastik, dan Umpan Balik Konsumen Sekolah', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi mutu hasil panen dan keberlanjutan teknik budi daya berdasarkan standar pasar.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Budi Daya', level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Merancang usaha budi daya tanaman hias/ikan hias/unggas petelur-pedaging berbasis analisis peluang usaha (SWOT), perhitungan HPP & BEP, serta pemasaran langsung dan digital.',
    elements: buildPrakaryaEl('Kewirausahaan Budi Daya', 'Fase F Kelas 11', 'Riset Pasar & Peluang Usaha Budi Daya Lokal', 'Proposal Usaha, Perhitungan HPP & Titik Impas (BEP)', 'Produksi Budi Daya Berstandar Mutu & Kemasan Jual', 'Evaluasi Profitabilitas & Strategi Pemasaran Digital'),
    sem1: [
      { babTitle: 'Bab 1: Riset Pasar & Peluang Wirausaha Pembenihan Ikan / Tanaman Hias', lingkupMateri: 'Analisis SWOT, Segmentasi Konsumen, Pemilihan Komoditas Cepat Panen, dan Studi Kelayakan Lahan', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis peluang usaha budi daya pembenihan atau tanaman hias berdasarkan riset kebutuhan pasar.' },
      { babTitle: 'Bab 2: Perencanaan Bisnis, HPP, Break Even Point (BEP) & Branding', lingkupMateri: 'Menghitung Biaya Tetap-Variabel, Harga Pokok Produksi (HPP), BEP Unit-Rupiah, dan Desain Merek Produk', elementName: 'Desain/Perencanaan', tpName: 'Menyusun proposal usaha budi daya lengkap dengan perhitungan HPP, BEP, dan strategi harga jual.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Skala Wirausaha Mini & Pengendalian Mutu (QC)', lingkupMateri: 'Budi Daya Komoditas Pilihan Secara Tim, Standar Kebersihan Panen, dan Kemasan Siap Kirim Aman', elementName: 'Produksi', tpName: 'Memproduksi komoditas budi daya sesuai standar mutu konsumen dan standar kemasan aman.' },
      { babTitle: 'Bab 4: Pemasaran Omnichannel & Evaluasi Laporan Laba Rugi Usaha', lingkupMateri: 'Strategi Promosi Media Sosial, Layanan Pelanggan, Pembukuan Arus Kas, dan Evaluasi Kinerja Usaha', elementName: 'Refleksi dan Evaluasi', tpName: 'Melaksanakan penjualan produk budi daya dan mengevaluasi laporan keuangan serta kepuasan pelanggan.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Budi Daya', level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Mengembangkan usaha rintisan budi daya unggas/ikan/tanaman berbasis inovasi teknologi tepat guna, kemitraan usaha, keberlanjutan ekologi, dan pameran bazar akhir jenjang.',
    elements: buildPrakaryaEl('Wirausaha Budi Daya Lanjut', 'Fase F Kelas 12', 'Inovasi Teknologi Budi Daya & Tren Agribisnis', 'Rencana Ekspansi, Kemitraan & Sistem Mutu Produk', 'Operasional Usaha Rintisan Budi Daya Berkelanjutan', 'Audit Keuangan, Dampak Ekologi & Pitching Investor'),
    sem1: [
      { babTitle: 'Bab 1: Inovasi Agroteknologi & Budi Daya Berkelanjutan (Zero Waste)', lingkupMateri: 'Integrasi Peternakan-Perikanan-Pertanian Sirkular, Maggot BSF Pengurai Limbah, dan Otomatisasi Penyiraman', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis inovasi teknologi tepat guna dan ekonomi sirkular dalam usaha budi daya modern.' },
      { babTitle: 'Bab 2: Penyusunan Business Model Canvas (BMC) & Proyeksi Finansial', lingkupMateri: 'Sembilan Blok BMC Usaha Budi Daya, Proyeksi ROI, Manajemen Risiko Gagal Panen, dan Kemitraan UMKM', elementName: 'Desain/Perencanaan', tpName: 'Merancang Business Model Canvas dan strategi mitigasi risiko untuk usaha rintisan budi daya.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Eksekusi Usaha Budi Daya & Penjaminan Kualitas Berkelanjutan', lingkupMateri: 'Produksi Terjadwal, Pengurusan Label/Legalitas Dasar Pangan/Produk, dan Pengemasan Profesional', elementName: 'Produksi', tpName: 'Mengelola operasional produksi budi daya skala wirausaha siswa secara konsisten dan bertanggung jawab.' },
      { babTitle: 'Bab 4: Bazar Karya Wirausaha, Audit Keuangan & Pitching Bisnis', lingkupMateri: 'Pameran Produk Budi Daya Sekolah, Presentasi Laporan Keuangan Akhir, dan Rencana Keberlanjutan Pascakelulusan', elementName: 'Refleksi dan Evaluasi', tpName: 'Mempresentasikan kinerja bisnis, laporan laba rugi, dan proyeksi pengembangan usaha budi daya.' },
    ],
  },

  // =========================================================
  // PRAKARYA: KERAJINAN (SMP 7-9, SMA 10) & PKWU KERAJINAN (SMA 11-12)
  // =========================================================
  {
    subject: 'Prakarya: Kerajinan', level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Mengolah kerajinan bahan serat alam-tekstil dan kerajinan limbah lunak organik/anorganik (kertas, plastik, kain perca) menjadi produk fungsional dan hias.',
    elements: buildPrakaryaEl('Kerajinan Serat & Limbah Lunak', 'Fase D Kelas 7', 'Karakteristik Serat Alam, Tekstil & Limbah Lunak', 'Sketsa Produk, Pola Kerja & Rancangan Kemasan', 'Teknik Menganyam, Menjahit, Makrame & Daur Ulang', 'Evaluasi Estetika, Fungsi & Keamanan Produk'),
    sem1: [
      { babTitle: 'Bab 1: Kerajinan Bahan Serat Alam & Tekstil (Sabut, Eceng Gondok, Kapas)', lingkupMateri: 'Jenis Serat Tumbuhan dan Hewan, Pengolahan Bahan Mentah, serta Teknik Pilin, Anyam, dan Tenun Sederhana', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi karakteristik bahan serat alam dan teknik dasar pengolahannya menjadi kerajinan.' },
      { babTitle: 'Bab 2: Pembuatan Produk Kerajinan Serat & Kemasan Menarik', lingkupMateri: 'Pembuatan Taplak/Tas/Tempat Pensil Serat Alam dan Finishing Rapi serta Pengemasan Sederhana', elementName: 'Produksi', tpName: 'Membuat produk kerajinan berbahan serat alam atau tekstil dengan teknik yang aman dan rapi.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perancangan Kerajinan Limbah Lunak (Kertas, Kain Perca, Plastik)', lingkupMateri: 'Prinsip 3R (Reduce, Reuse, Recycle), Sketsa Desain Produk Fungsional dari Limbah Lunak Sekitar', elementName: 'Desain/Perencanaan', tpName: 'Merancang desain produk kerajinan fungsional bernilai guna dari limbah lunak lingkungan.' },
      { babTitle: 'Bab 4: Produksi Kerajinan Limbah Lunak & Evaluasi Kualitas', lingkupMateri: 'Pembuatan Karya Limbah Kertas/Kain Perca dan Penilaian Kekuatan Sambungan serta Estetika', elementName: 'Refleksi dan Evaluasi', tpName: 'Memproduksi kerajinan limbah lunak dan mengevaluasi fungsi serta dampak lingkungannya.' },
    ],
  },
  {
    subject: 'Prakarya: Kerajinan', level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Mengolah kerajinan bahan lunak alami/buatan (tanah liat, gips, sabun, lilin, polymer clay) serta kerajinan limbah keras organik (cangkang kerang, tempurung kelapa, sisik ikan, kayu).',
    elements: buildPrakaryaEl('Kerajinan Bahan Lunak & Limbah Keras', 'Fase D Kelas 8', 'Sifat Bahan Lunak Alam-Buatan & Limbah Keras Organik', 'Desain Ergonomis, Cetakan & Pola Kerajinan', 'Teknik Pijat, Cetak, Butsir, Ukir & Rakitan Aman', 'Evaluasi Kualitas Konstruksi & Nilai Budaya Lokal'),
    sem1: [
      { babTitle: 'Bab 1: Kerajinan Bahan Lunak Alami & Buatan (Tanah Liat, Lilin, Sabun, Clay)', lingkupMateri: 'Ciri Bahan Lunak Alam vs Buatan, Teknik Pijat (Pinch), Pilin (Coil), Pahat Lunak, dan Cetak Tuang', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis karakteristik bahan lunak alami dan buatan serta memilih teknik pembentukan yang tepat.' },
      { babTitle: 'Bab 2: Produksi Kerajinan Bahan Lunak Berkarakter Budaya Lokal', lingkupMateri: 'Pembuatan Gerabah Mini/Sabun Ukir Ragam Hias/Lilin Aromaterapi Sederhana beserta Kemasannya', elementName: 'Produksi', tpName: 'Menghasilkan produk kerajinan bahan lunak bermotif budaya daerah dengan penyelesaian halus.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perancangan Kerajinan Limbah Keras Organik (Batok Kelapa, Kerang, Kayu)', lingkupMateri: 'Pengolahan Limbah Keras Organik, Desain Sketsa Benda Hias/Pakai, dan Standar K3 Alat Potong', elementName: 'Desain/Perencanaan', tpName: 'Merancang desain produk kerajinan dari limbah keras organik dengan prosedur K3 yang ketat.' },
      { babTitle: 'Bab 4: Produksi & Evaluasi Kerajinan Limbah Keras Organik', lingkupMateri: 'Pemasangan Komponen, Pengamplasan, Pewarnaan Pernis Aman, dan Uji Kelayakan Pakai', elementName: 'Refleksi dan Evaluasi', tpName: 'Memproduksi kerajinan limbah keras organik serta mengevaluasi ketahanan dan estetika produknya.' },
    ],
  },
  {
    subject: 'Prakarya: Kerajinan', level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Merancang dan memproduksi kerajinan bahan keras alam/buatan (kayu, bambu, rotan) dan kerajinan berbasis media campuran (mixed media) bernilai estetis dan fungsional.',
    elements: buildPrakaryaEl('Kerajinan Bahan Keras & Media Campuran', 'Fase D Kelas 9', 'Karakteristik Kayu, Bambu, Rotan & Logam/Kaca Dasar', 'Desain Produk Terapan & Strategi Media Campuran', 'Teknik Ukir, Sambung, Rangkai & Finishing Media Campuran', 'Evaluasi Kekuatan Struktur & Nilai Ekonomi Karya'),
    sem1: [
      { babTitle: 'Bab 1: Kerajinan Bahan Keras Alam (Kayu, Bambu & Rotan Nusantara)', lingkupMateri: 'Sifat Fisik Bambu-Kayu-Rotan, Alat Pertukangan Ringan, Teknik Anyam Bambu, dan Sambungan Kuat', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis karakteristik bahan keras alam dan keunikan teknik pengolahannya di berbagai daerah.' },
      { babTitle: 'Bab 2: Produksi Kerajinan Bambu/Kayu Fungsional dengan Finishing Rapi', lingkupMateri: 'Pembuatan Tempat Lampu/Wadah Serbaguna/Hiasan Dinding Bambu-Kayu serta Teknik Finishing Melamin/Cat Air', elementName: 'Produksi', tpName: 'Membuat produk kerajinan bahan keras alam fungsional sesuai gambar kerja yang dirancang.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perancangan Kerajinan Berbasis Media Campuran (Mixed Media)', lingkupMateri: 'Prinsip Penyederhanaan Bentuk (Stilasi) dan Penggabungan Dua Material Kontras (Kayu-Kain/Batu-Kawat)', elementName: 'Desain/Perencanaan', tpName: 'Merancang produk kerajinan berbasis media campuran yang memadukan unsur tradisi dan modern.' },
      { babTitle: 'Bab 4: Produksi, Kemasan Display & Evaluasi Karya Akhir SMP', lingkupMateri: 'Perakitan Kerajinan Media Campuran, Desain Label-Kemasan Kokoh, dan Pameran Evaluasi Karya', elementName: 'Refleksi dan Evaluasi', tpName: 'Memproduksi kerajinan media campuran beserta kemasannya dan mengevaluasi respons pengguna.' },
    ],
  },
  {
    subject: 'Prakarya: Kerajinan', level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengeksplorasi potensi kerajinan Nusantara berbasis budaya lokal non-benda/material lokal, mendesain produk modifikasi ergonomis, memproduksi karya berkualitas, dan mengevaluasi.',
    elements: buildPrakaryaEl('Kerajinan Berbasis Budaya Lokal', 'Fase E Kelas 10', 'Inspirasi Budaya Lokal Non-Benda & Material Unggulan Daerah', 'Desain Ergonomis & Gambar Kerja Kerajinan Nusantara', 'Produksi Kerajinan Modifikasi Budaya Lokal', 'Evaluasi Kualitas, Kemasan & Daya Tarik Konsumen'),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Ragam Kerajinan Nusantara & Inspirasi Budaya Lokal', lingkupMateri: 'Pemetaan Kerajinan Khas Daerah (Tenun, Ukiran, Anyaman, Keramik) dan Nilai Filosofis Motivasinya', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis potensi material lokal serta filosofi budaya Nusantara sebagai sumber ide desain.' },
      { babTitle: 'Bab 2: Perancangan Desain Produk Kerajinan Ergonomis & Gambar Kerja', lingkupMateri: 'Prinsip Desain (Fungsi, Estetika, Ergonomi, Keamanan), Moodboard, dan Sketsa Proyeksi Produk', elementName: 'Desain/Perencanaan', tpName: 'Menyusun desain produk kerajinan modifikasi budaya lokal lengkap dengan gambar kerja dan daftar alat.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Proses Produksi Kerajinan Modifikasi Material Lokal', lingkupMateri: 'Pengolahan Material, Teknik Konstruksi Presisi, Pewarnaan Alami/Sintetis Aman, dan Finishing Standar Pasar', elementName: 'Produksi', tpName: 'Memproduksi karya kerajinan modifikasi lokal dengan ketelitian teknik dan standar K3.' },
      { babTitle: 'Bab 4: Desain Kemasan Ramah Lingkungan & Evaluasi Uji Pengguna', lingkupMateri: 'Pembuatan Kemasan Pelindung Sekaligus Media Informasi Budaya Produk dan Analisis Umpan Balik', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi mutu produk kerajinan dan efektivitas kemasan berdasarkan uji coba pengguna.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Kerajinan', level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Merintis usaha kerajinan dari bahan limbah/material lokal berorientasi pasar lokal-nasional, menghitung HPP & BEP secara cermat, memproduksi produk bermutu, dan memasarkannya.',
    elements: buildPrakaryaEl('Kewirausahaan Kerajinan', 'Fase F Kelas 11', 'Tren Pasar Kerajinan & Sumber Bahan Baku Lokal', 'Proposal Bisnis, Perhitungan HPP-BEP & Hak Merek', 'Produksi Kerajinan Skala Usaha Kecil Terstandar', 'Strategi Pemasaran Langsung-Digital & Evaluasi Rugi-Laba'),
    sem1: [
      { babTitle: 'Bab 1: Riset Pasar Kerajinan & Peluang Usaha Limbah/Budaya Daerah', lingkupMateri: 'Analisis Kebutuhan Souvenir/Dekorasi/Fesyen Lokal, Segmentasi Pembeli, dan Riset Kompetitor', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi segmen pasar potensial dan merumuskan peluang wirausaha kerajinan lokal.' },
      { babTitle: 'Bab 2: Perencanaan Keuangan Usaha Kerajinan (Biaya Produksi, HPP & BEP)', lingkupMateri: 'Kalkulasi Biaya Bahan Baku-Tenaga Kerja-Overhead, HPP, Titik Impas (BEP), dan Harga Jual Margin Sehat', elementName: 'Desain/Perencanaan', tpName: 'Menghitung HPP, BEP, dan menyusun proposal bisnis kerajinan siap dijalankan.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Batch Kerajinan & Kontrol Kualitas Konsisten', lingkupMateri: 'Pembagian Lini Kerja Tim, Standarisasi Ukuran-Warna Produk, dan Kemasan Siap Kirim E-Commerce', elementName: 'Produksi', tpName: 'Memproduksi sejumlah produk kerajinan secara efisien dengan konsistensi kualitas antarsatuan.' },
      { babTitle: 'Bab 4: Pemasaran Digital, Penjualan Langsung & Evaluasi Finansial', lingkupMateri: 'Fotografi Produk Menarik, Copywriting Media Sosial/Marketplace, dan Evaluasi Laba Rugi Nyata', elementName: 'Refleksi dan Evaluasi', tpName: 'Memasarkan produk kerajinan secara daring-luring dan mengevaluasi laporan keuangannya.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Kerajinan', level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Mengembangkan bisnis kerajinan kreatif berdaya saing global/ekspor dengan desain berkelanjutan (upcycling), penguatan merek, dan evaluasi model bisnis komprehensif.',
    elements: buildPrakaryaEl('Wirausaha Kerajinan Global', 'Fase F Kelas 12', 'Tren Desain Global, Upcycling & Preferensi Konsumen Modern', 'Model Bisnis (BMC), Storytelling Merek & Standar Mutu Ekspor', 'Produksi Inovatif Produk Kerajinan Bernilai Tambah Tinggi', 'Evaluasi Kinerja Usaha, Pameran & Keberlanjutan Bisnis'),
    sem1: [
      { babTitle: 'Bab 1: Inovasi Desain Upcycling & Tren Industri Kreatif Global', lingkupMateri: 'Konsep Eco-Design, Nilai Cerita (Storytelling) Wastra/Kriya Nusantara, dan Standar Kualitas Konsumen Modern', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis tren desain kriya berkelanjutan dan peluang diferensiasi produk berdaya saing.' },
      { babTitle: 'Bab 2: Pengembangan Merek, BMC & Strategi Kemitraan Pengrajin', lingkupMateri: 'Identitas Visual Merek, Perlindungan Hak Desain Industri, dan Rantai Pasok Kolaboratif UMKM', elementName: 'Desain/Perencanaan', tpName: 'Merancang strategi penguatan merek, kemitraan rantai pasok, dan model bisnis yang terukur.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Koleksi Karya Wirausaha Kriya Unggulan', lingkupMateri: 'Realisasi Prototipe Lini Produk Unggulan dengan Kontrol Mutu Ketat dan Kemasan Ramah Ekspor', elementName: 'Produksi', tpName: 'Menghasilkan koleksi produk kerajinan unggulan bernilai ekonomi tinggi beserta kemasan profesional.' },
      { babTitle: 'Bab 4: Gelar Usaha Kreatif & Evaluasi Proyek Akhir Kewirausahaan', lingkupMateri: 'Presentasi Dampak Sosial-Ekonomi Usaha, Audit Penjualan Akhir, dan Peta Jalan Skalabilitas Usaha', elementName: 'Refleksi dan Evaluasi', tpName: 'Mempresentasikan evaluasi menyeluruh usaha rintisan kerajinan di hadapan panel sekolah/mitra.' },
    ],
  },

  // =========================================================
  // PRAKARYA: PENGOLAHAN (SMP 7-9, SMA 10) & PKWU PENGOLAHAN (SMA 11-12)
  // =========================================================
  {
    subject: 'Prakarya: Pengolahan', level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Mengolah buah-buahan segar dan sayuran menjadi makanan/minuman sehat bergizi serta mengolah hasil samping buah-sayur menjadi produk higienis.',
    elements: buildPrakaryaEl('Pengolahan Pangan Buah & Sayur', 'Fase D Kelas 7', 'Kandungan Gizi & Karakteristik Buah, Sayur, serta Hasil Sampingnya', 'Perencanaan Resep Sehat, Kebutuhan Bahan & Kemasan', 'Teknik Pengolahan Basah-Kering, Higienis & Penyajian', 'Evaluasi Uji Organoleptik (Rasa, Aroma, Tekstur, Warna)'),
    sem1: [
      { babTitle: 'Bab 1: Pengolahan Buah Segar Menjadi Makanan & Minuman Bergizi', lingkupMateri: 'Kandungan Vitamin-Serat Buah Nusantara, Teknik Pengolahan Panas Basah/Kering dan Tanpa Pemasakan (Jus/Rujak/Salad)', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi karakteristik gizi buah-buahan segar serta teknik pengolahan yang menjaga vitaminnya.' },
      { babTitle: 'Bab 2: Praktik Pengolahan Minuman Segar Buah & Kemasan Higienis', lingkupMateri: 'Penerapan Sanitasi Dapur, Takaran Gula Alami, Pembuatan Olahan Buah Segar, dan Kemasan Food-Grade', elementName: 'Produksi', tpName: 'Mengolah buah segar menjadi makanan atau minuman sehat secara higienis dan menarik.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Pengolahan Sayuran & Hasil Samping Buah/Sayur', lingkupMateri: 'Nilai Gizi Sayur dan Pemanfaatan Kulit Buah/Daun/Biji Layak Konsumsi (Keripik Kulit/Manisan/Kaldu)', elementName: 'Desain/Perencanaan', tpName: 'Merancang resep kreatif berbahan sayuran serta hasil samping buah-sayur yang aman dikonsumsi.' },
      { babTitle: 'Bab 4: Produksi & Uji Organoleptik Olahan Sayur/Hasil Samping', lingkupMateri: 'Praktik Pengolahan Sayur Sehat dan Penilaian Rasa, Aroma, Warna, Tekstur serta Kebersihan Penyajian', elementName: 'Refleksi dan Evaluasi', tpName: 'Memproduksi olahan pangan berbahan sayuran dan mengevaluasi kualitas cita rasanya.' },
    ],
  },
  {
    subject: 'Prakarya: Pengolahan', level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Mengolah serealia, kacang-kacangan, dan umbi-umbian menjadi pangan jadi maupun bahan pangan setengah jadi (tepung, kerupuk, pati) yang awet dan bergizi.',
    elements: buildPrakaryaEl('Pengolahan Serealia, Kacang & Umbi', 'Fase D Kelas 8', 'Jenis Serealia, Kacang-Kacangan & Umbi Lokal Nusantara', 'Desain Produk Pangan Jadi & Setengah Jadi Awet', 'Teknik Pengeringan, Penepungan, Pengukusan & Pemanggangan', 'Evaluasi Daya Simpan, Label Gizi & Cita Rasa'),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Serealia, Kacang & Umbi Sebagai Pangan Pokok Alternatif', lingkupMateri: 'Karakteristik Padi, Jagung, Sorgum, Kedelai, Singkong, Ubi Jalar, Talas sebagai Sumber Karbohidrat-Protein Lokal', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi keragaman serealia, kacang, dan umbi lokal serta potensi olahannya.' },
      { babTitle: 'Bab 2: Pengolahan Serealia & Umbi Menjadi Makanan/Minuman Khas Nusantara', lingkupMateri: 'Praktik Mengolah Jajanan/Hidangan Sehat dari Jagung, Ubi, atau Kacang Hijau Tanpa Pengawet Berbahaya', elementName: 'Produksi', tpName: 'Memproduksi makanan atau minuman tradisional-modifikasi dari serealia, kacang, dan umbi.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Pengolahan Bahan Pangan Setengah Jadi (Tepung/Keripik Mentah)', lingkupMateri: 'Prinsip Pengawetan Pengeringan Matahari/Oven, Pembuatan Tepung Mocaf/Ubi, dan Desain Kemasan Kedap Udara', elementName: 'Desain/Perencanaan', tpName: 'Merancang prosedur pengolahan bahan pangan setengah jadi dari umbi atau serealia agar awet.' },
      { babTitle: 'Bab 4: Produksi Pangan Setengah Jadi & Evaluasi Daya Simpan', lingkupMateri: 'Pembuatan Produk Setengah Jadi dan Pengolahan Lanjut Menjadi Hidangan Siap Saji serta Evaluasi Mutu', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi mutu produk pangan setengah jadi dari sisi tekstur, aroma, dan ketahanan simpan.' },
    ],
  },
  {
    subject: 'Prakarya: Pengolahan', level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Mengolah hasil peternakan (daging, telur, susu) dan perikanan (ikan, udang, rumput laut) menjadi pangan siap saji maupun produk setengah jadi (bakso, nugget, abon, ikan asin higienis).',
    elements: buildPrakaryaEl('Pengolahan Hasil Peternakan & Perikanan', 'Fase D Kelas 9', 'Nilai Gizi Protein Hewani (Ikan, Daging, Telur, Susu)', 'Rancangan Pengolahan Pangan Protein & Kemasan Aman', 'Teknik Merebus, Mengukus, Mengasap, Pembekuan & Pengolahan Higienis', 'Evaluasi Keamanan Pangan (BTP Aman) & Uji Cita Rasa'),
    sem1: [
      { babTitle: 'Bab 1: Pengolahan Hasil Peternakan & Perikanan Menjadi Hidangan Siap Saji', lingkupMateri: 'Memilih Bahan Segar Ikan/Ayam/Telur, Penanganan Rantai Dingin, Bumbu Rempah Nusantara, dan Teknik Pemasakan', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi ciri bahan pangan hewani segar serta teknik pengolahan yang menjaga keutuhan proteinnya.' },
      { babTitle: 'Bab 2: Praktik Pengolahan Pangan Protein Hewani Bergizi & Bebas Pengawet Berbahaya', lingkupMateri: 'Pembuatan Hidangan Olahan Ikan/Telur/Daging yang Sehat, Penataan Piring (Plating), dan Sanitasi Alat', elementName: 'Produksi', tpName: 'Memasak dan menyajikan hidangan berbahan ikan, daging, atau telur dengan standar higienis.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Produk Olahan Setengah Jadi Hewani (Bakso/Nugget/Abon Ikan)', lingkupMateri: 'Bahan Tambahan Pangan (BTP) Alami yang Aman, Teknik Emulsi/Penggilingan, dan Kemasan Vakum/Beku', elementName: 'Desain/Perencanaan', tpName: 'Merancang proses pembuatan produk olahan setengah jadi hewani tahan simpan tanpa pengawet sintetis berbahaya.' },
      { babTitle: 'Bab 4: Produksi Olahan Setengah Jadi & Evaluasi Kelayakan Konsumsi', lingkupMateri: 'Praktik Pembuatan Abon/Nugget Ikan/Telur Asin Sehat beserta Uji Cita Rasa dan Pelabelan Produk', elementName: 'Refleksi dan Evaluasi', tpName: 'Memproduksi pangan setengah jadi hewani dan mengevaluasi cita rasa serta keamanan konsumsinya.' },
    ],
  },
  {
    subject: 'Prakarya: Pengolahan', level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengeksplorasi pengolahan pangan higienis Nusantara dari bahan nabati maupun hewani lokal serta produk non-pangan fungsional dengan teknik modern yang memperhatikan keamanan pangan.',
    elements: buildPrakaryaEl('Pengolahan Pangan & Non-Pangan Nusantara', 'Fase E Kelas 10', 'Potensi Bahan Pangan Lokal & Produk Non-Pangan (Minyak Atsiri/Sabun Herbal)', 'Perancangan Formulasi Produk, Standar Higienitas & Kemasan', 'Produksi Pangan Modifikasi Nusantara atau Produk Non-Pangan', 'Evaluasi Keamanan Pangan (BPOM/PIRT Dasar) & Respon Panelis'),
    sem1: [
      { babTitle: 'Bab 1: Eksplorasi Kuliner Fungsional & Pangan Lokal Nusantara', lingkupMateri: 'Identifikasi Rempah, Pangan Fermentasi Tradisional (Tempe/Tape/Kefir), dan Makanan Sehat Berbahan Lokal', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis kandungan gizi dan keunggulan fungsional bahan pangan khas daerah Nusantara.' },
      { babTitle: 'Bab 2: Desain Modifikasi Pangan Khas Daerah & Teknik Pengemasan Modern', lingkupMateri: 'Modifikasi Rasa/Tampilan Jajanan Daerah Menjadi Modern, Standar CPPOB Sederhana, dan Desain Label Gizi', elementName: 'Desain/Perencanaan', tpName: 'Merancang modifikasi resep makanan/minuman khas daerah lengkap dengan label dan kemasan aman.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Praktik Produksi Pangan Modifikasi atau Produk Non-Pangan Herbal', lingkupMateri: 'Pembuatan Produk Pangan Inovatif atau Produk Non-Pangan (Sabun Herbal/Minuman Rempah Instan) Secara Higienis', elementName: 'Produksi', tpName: 'Memproduksi pangan modifikasi atau olahan herbal non-pangan dengan ketepatan takaran dan sanitasi.' },
      { babTitle: 'Bab 4: Uji Organoleptik Panelis & Evaluasi Kelayakan Pangan Sekolah', lingkupMateri: 'Pengisian Kuesioner Skala Hedonik Panelis, Perbaikan Formula, dan Evaluasi Masa Simpan', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi cita rasa, tekstur, kemasan, dan keamanan pangan berdasarkan hasil uji panelis.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Pengolahan', level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Merintis usaha kuliner makanan khas daerah yang dimodifikasi serta pengolahan pangan internasional/fungsional, menghitung HPP, BEP, legalitas PIRT/Halal dasar, dan pemasaran.',
    elements: buildPrakaryaEl('Kewirausahaan Pengolahan Pangan', 'Fase F Kelas 11', 'Riset Selera Konsumen & Pangan Khas Daerah Modifikasi', 'Perencanaan Bisnis Kuliner, HPP, BEP & Standar Halal/PIRT', 'Produksi Kuliner Modifikasi Skala Penjualan Terkontrol', 'Evaluasi Keuangan Usaha, Margin Laba & Pemasaran Digital'),
    sem1: [
      { babTitle: 'Bab 1: Peluang Usaha Pengolahan Makanan Khas Daerah yang Dimodifikasi', lingkupMateri: 'Pemetaan Kuliner Unggulan Daerah, Tren Makanan Sehat/Praktis Remaja, dan Riset Pasar Lokal', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis peluang bisnis kuliner berbahan pangan lokal melalui modifikasi rasa dan kemasan.' },
      { babTitle: 'Bab 2: Kalkulasi HPP, BEP, Penetapan Harga Jual & Syarat Legalitas PIRT/Halal', lingkupMateri: 'Rincian Resep Baku (Standard Recipe), HPP per Porsi, Titik Impas (BEP), dan Persyaratan Sertifikasi Halal/PIRT', elementName: 'Desain/Perencanaan', tpName: 'Menyusun rencana bisnis kuliner lengkap dengan kalkulasi HPP, BEP, dan standar keamanan edar.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Makanan/Minuman Khas Modifikasi Standar Komersial', lingkupMateri: 'Alur Kerja Dapur Higienis, Pengendalian Porsi Seragam, Pengemasan Segel Aman, dan Tanggal Kedaluwarsa', elementName: 'Produksi', tpName: 'Memproduksi makanan atau minuman modifikasi berstandar kebersihan dan ketepatan porsi bisnis.' },
      { babTitle: 'Bab 4: Strategi Promosi Digital Kuliner & Evaluasi Laba Rugi Usaha', lingkupMateri: 'Food Photography Sederhana, Pemasaran Pre-Order/Kantin/Aplikasi, serta Audit Arus Kas dan Laba Bersih', elementName: 'Refleksi dan Evaluasi', tpName: 'Melaksanakan penjualan produk kuliner dan mengevaluasi pencapaian target penjualan serta laba usaha.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Pengolahan', level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Mengembangkan usaha makanan fungsional dan inovasi pangan bernilai tambah (pengolahan hasil nabati/hewani tahan simpan), menerapkan sistem mutu usaha, dan mempresentasikan portofolio bisnis.',
    elements: buildPrakaryaEl('Wirausaha Pangan Fungsional', 'Fase F Kelas 12', 'Pangan Fungsional, Inovasi Pengawetan & Tren Konsumen Sehat', 'Model Bisnis Skalabel, Standar HACCP Ringan & Branding', 'Produksi Pangan Fungsional / Kemasan Siap Edar', 'Audit Bisnis Akhir, Keberlanjutan & Gelar Karya Kuliner'),
    sem1: [
      { babTitle: 'Bab 1: Riset Pangan Fungsional Nusantara & Produk Tahan Simpan Berkualitas', lingkupMateri: 'Kandungan Bioaktif Rempah-Buah Lokal, Teknik Pengeringan Beku/Dehidrasi/Pasteurisasi, dan Nilai Tambah Gizi', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengembangkan gagasan usaha pangan fungsional berbasis bahan alami lokal bernilai kesehatan.' },
      { babTitle: 'Bab 2: Business Model Canvas, Keamanan Pangan (GMP) & Desain Kemasan Ritel', lingkupMateri: 'Penerapan Good Manufacturing Practice (GMP), Informasi Nilai Gizi Kemasan, dan Saluran Distribusi Ritel', elementName: 'Desain/Perencanaan', tpName: 'Merancang sistem produksi pangan aman (GMP) serta kemasan ritel informatif sesuai regulasi label.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Lini Usaha Pangan Fungsional & Pengujian Mutu Produk', lingkupMateri: 'Eksekusi Produksi Batch, Pengujian Daya Tahan Simpan Nyata, dan Konsistensi Cita Rasa', elementName: 'Produksi', tpName: 'Menjalankan produksi usaha pangan fungsional dengan dokumentasi mutu dan kontrol higienitas ketat.' },
      { babTitle: 'Bab 4: Pameran Bisnis Kuliner & Evaluasi Kinerja Wirausaha Akhir', lingkupMateri: 'Laporan Laba Rugi Final, Analisis Kepuasan Pelanggan, dan Presentasi Rencana Ekspansi Usaha', elementName: 'Refleksi dan Evaluasi', tpName: 'Mengevaluasi kinerja usaha pangan fungsional secara finansial dan strategis pada bazar akhir jenjang.' },
    ],
  },

  // =========================================================
  // PRAKARYA: REKAYASA (SMP 7-9, SMA 10) & PKWU REKAYASA (SMA 11-12)
  // =========================================================
  {
    subject: 'Prakarya: Rekayasa', level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menguasai teknik dasar konstruksi miniatur bangunan/jembatan dan alat penjernih air sederhana berbasis bahan alami serta bahan buatan ramah lingkungan.',
    elements: buildPrakaryaEl('Rekayasa Konstruksi & Penjernihan Air', 'Fase D Kelas 7', 'Konsep Konstruksi Sederhana & Sistem Penjernihan Air Alam', 'Gambar Teknik Skala, Pemilihan Bahan & Rancangan Alat', 'Perakitan Miniatur Jembatan/Rumah & Saringan Air Fisik-Kimia', 'Uji Kekuatan Konstruksi & Uji Kejernihan Air Hasil Saring'),
    sem1: [
      { babTitle: 'Bab 1: Teknologi Konstruksi Miniatur Rumah & Jembatan Sederhana', lingkupMateri: 'Jenis Teknologi Konstruksi, Prinsip Segitiga Penguat (Truss), Alat Sambung Aman, dan Sketsa Miniatur', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis prinsip kekuatan struktur rangka segitiga pada konstruksi bangunan dan jembatan.' },
      { babTitle: 'Bab 2: Perakitan & Uji Beban Miniatur Jembatan Stik Kayu / Kardus', lingkupMateri: 'Pembuatan Rangka Kokoh Menggunakan Stik/Bambu/Kertas Gulung serta Pengujian Kekuatan Beban', elementName: 'Produksi', tpName: 'Merakit miniatur konstruksi jembatan yang rapi dan menguji ketahanannya menahan beban.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Alat Penjernih Air Sederhana Berbahan Alami', lingkupMateri: 'Fungsi Pasir Silika, Kerikil, Arang Aktif, Ijuk, dan Zeolit pada Penjernihan Air Keruh Secara Fisika', elementName: 'Desain/Perencanaan', tpName: 'Merancang susunan lapisan media penyaring air alami berdasarkan ukuran partikel dan fungsinya.' },
      { babTitle: 'Bab 4: Pembuatan & Evaluasi Kinerja Alat Penjernih Air', lingkupMateri: 'Perakitan Tabung Saringan Air, Uji Kejernihan, Bau, dan Debet Air Sebelum-Sesudah Penyaringan', elementName: 'Refleksi dan Evaluasi', tpName: 'Membuat alat penjernih air sederhana dan mengevaluasi efektivitas kejernihan air yang dihasilkan.' },
    ],
  },
  {
    subject: 'Prakarya: Rekayasa', level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Memahami sistem kelistrikan sederhana/rangkaian seri-paralel, alat teknologi komunikasi sederhana, dan pembuatan miniatur pembangkit atau lampu hemat energi.',
    elements: buildPrakaryaEl('Rekayasa Teknologi Mekanik & Komunikasi', 'Fase D Kelas 8', 'Sejarah & Prinsip Dasar Teknologi Komunikasi serta Mekanika Dasar', 'Desain Rangkaian Alat Komunikasi / Sistem Gerak Mekanis Sederhana', 'Perakitan Produk Rekayasa Lampu Belajar / Alat Peringatan Banjir', 'Uji Fungsi Keamanan Kelistrikan & Efisiensi Alat'),
    sem1: [
      { babTitle: 'Bab 1: Teknologi Informasi & Komunikasi Tradisional hingga Modern', lingkupMateri: 'Evolusi Media Komunikasi, Peralatan Telekomunikasi Dasar, dan Prinsip Kerja Bel/Telepon Kabel Sederhana', elementName: 'Observasi dan Eksplorasi', tpName: 'Menjelaskan perkembangan peralatan teknologi komunikasi dan prinsip kerja pengirim-penerima sinyal.' },
      { babTitle: 'Bab 2: Perakitan Alat Rekayasa Sederhana Berbasis Mekanika & Bunyi/Cahaya', lingkupMateri: 'Perakitan Bel Listrik / Alat Tanda Peringatan Banjir Sederhana Memanfaatkan Pelampung & Buzzer', elementName: 'Produksi', tpName: 'Merakit alat peringatan atau komunikasi sederhana secara tepat sesuai diagram rangkaian.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perencanaan Alat Pengubah Energi Sederhana / Penjernih Udara Mini', lingkupMateri: 'Konsep Konversi Energi Baterai/Surya ke Motor DC, Kipas Mini, atau Lampu Belajar Daur Ulang', elementName: 'Desain/Perencanaan', tpName: 'Merancang skema rangkaian dan bodi produk rekayasa alat pengubah energi tepat guna.' },
      { babTitle: 'Bab 4: Pembuatan Produk & Evaluasi Keselamatan Rangkaian Listrik DC', lingkupMateri: 'Penyambungan Kabel-Saklar Aman, Isolasi Sambungan, Uji Nyala/Putaran, dan Evaluasi Desain', elementName: 'Refleksi dan Evaluasi', tpName: 'Menguji fungsi, kerapian sambungan, dan keamanan penggunaan produk rekayasa arus searah.' },
    ],
  },
  {
    subject: 'Prakarya: Rekayasa', level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Memahami instalasi listrik rumah tangga dasar (aman dan tertib), elektronika dasar (resistor, LED, saklar, sensor cahaya LDR), dan merakit rangkaian listrik fungsional.',
    elements: buildPrakaryaEl('Rekayasa Kelistrikan & Elektronika Dasar', 'Fase D Kelas 9', 'Komponen Kelistrikan Dasar (MCB, Saklar, Kabel) & Elektronika Pasif-Aktif', 'Desain Papan Peraga Instalasi Listrik & Rangkaian Sensor Otomatis', 'Perakitan Instalasi Listrik Dasar / Lampu Sensor Cahaya (LDR)', 'Uji Keselamatan K3 Listrik & Evaluasi Kinerja Rangkaian'),
    sem1: [
      { babTitle: 'Bab 1: Dasar Kelistrikan Rumah Tangga & Keselamatan K3 Listrik', lingkupMateri: 'Arus AC/DC, Fungsi Kabel Fasa-Netral-Ground, MCB, Stop Kontak, Saklar Tunggal/Seri, dan Prosedur Aman', elementName: 'Observasi dan Eksplorasi', tpName: 'Mengidentifikasi fungsi komponen instalasi listrik rumah tangga dan aturan keselamatan K3 listrik.' },
      { babTitle: 'Bab 2: Perakitan Papan Peraga Instalasi Listrik Sederhana', lingkupMateri: 'Merancang Jalur Papan Peraga Rangkaian Lampu Seri-Paralel 12V Aman dengan Saklar Ganda', elementName: 'Produksi', tpName: 'Merakit papan peraga instalasi penerangan sederhana secara rapi dan aman diuji coba.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Pengenalan Komponen Elektronika Dasar & Teknik Menyolder Aman', lingkupMateri: 'Resistor (Kode Warna), Kapasitor, Dioda, LED, Transistor, Sensor LDR, dan Papan PCB/Breadboard', elementName: 'Desain/Perencanaan', tpName: 'Mengidentifikasi fungsi komponen elektronika dasar dan merancang rangkaian sensor cahaya otomatis.' },
      { babTitle: 'Bab 4: Pembuatan Lampu Taman Otomatis (Sensor LDR) & Evaluasi Sistem', lingkupMateri: 'Perakitan Rangkaian Sensor Cahaya Pada Breadboard/PCB dan Pengujian Respons Terhadap Gelap-Terang', elementName: 'Refleksi dan Evaluasi', tpName: 'Merakit rangkaian lampu sensor cahaya otomatis dan mengevaluasi sensitivitas serta keamanannya.' },
    ],
  },
  {
    subject: 'Prakarya: Rekayasa', level: 'SMA', grade: 10, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengembangkan produk teknologi tepat guna ramah lingkungan berbasis prinsip mekanika, energi terbarukan, dan otomatisasi sederhana untuk menyelesaikan masalah lokal.',
    elements: buildPrakaryaEl('Rekayasa Teknologi Tepat Guna', 'Fase E Kelas 10', 'Identifikasi Masalah Lingkungan & Potensi Energi Terbarukan Lokal', 'Desain Teknis Alat Teknologi Tepat Guna & Skema Komponen', 'Pembuatan Purwarupa Alat Tepat Guna (Panel Surya/Pompa/Sensor)', 'Uji Kinerja Lapangan & Evaluasi Efisiensi Alat'),
    sem1: [
      { babTitle: 'Bab 1: Analisis Kebutuhan Teknologi Tepat Guna di Lingkungan Sekitar', lingkupMateri: 'Identifikasi Masalah Energi/Sampah/Pertanian Sekolah dan Prinsip Teknologi Tepat Guna Ramah Lingkungan', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis permasalahan di lingkungan sekolah yang dapat diselesaikan dengan teknologi tepat guna.' },
      { babTitle: 'Bab 2: Desain Teknis Alat Energi Terbarukan / Otomatisasi Dasar', lingkupMateri: 'Gambar Teknik 2D/3D Alat, Pemilihan Panel Surya Mini/Mikrokontroler Dasar/Mekanik Tuas, dan RAB Bahan', elementName: 'Desain/Perencanaan', tpName: 'Menyusun desain teknis purwarupa teknologi tepat guna lengkap dengan skema dan komponennya.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Pembuatan Purwarupa Alat Teknologi Tepat Guna Ramah Lingkungan', lingkupMateri: 'Perakitan Sistem (Mis. Charger Tenaga Surya Mini, Pengolah Kompos Putar, atau Penyiram Otomatis)', elementName: 'Produksi', tpName: 'Merakit purwarupa alat teknologi tepat guna secara presisi sesuai desain dan prosedur K3.' },
      { babTitle: 'Bab 4: Pengujian Efisiensi Kinerja & Evaluasi Penyempurnaan Purwarupa', lingkupMateri: 'Uji Fungsi Berulang, Pencatatan Daya/Kapasitas Kerja Alat, serta Perbaikan Kelemahan Konstruksi', elementName: 'Refleksi dan Evaluasi', tpName: 'Menguji kinerja purwarupa teknologi tepat guna dan merumuskan rekomendasi penyempurnaannya.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Rekayasa', level: 'SMA', grade: 11, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Merancang usaha jasa profesi atau produk rekayasa sistem teknik sederhana (lampu pintar/IoT rumah/peralatan hemat energi), menghitung HPP-BEP, memproduksi, dan memasarkan.',
    elements: buildPrakaryaEl('Kewirausahaan Rekayasa Sistem Teknik', 'Fase F Kelas 11', 'Riset Kebutuhan Jasa & Produk Sistem Teknik Modern', 'Perencanaan Bisnis, Kalkulasi HPP-BEP & Standar Keamanan Produk', 'Produksi Alat Rekayasa / Sistem Teknik Siap Pakai', 'Uji Layanan/Produk, Pemasaran & Evaluasi Rugi-Laba'),
    sem1: [
      { babTitle: 'Bab 1: Peluang Usaha Produk Rekayasa Sistem Teknik & Jasa Teknologi', lingkupMateri: 'Pemetaan Kebutuhan Alat Otomatis Rumah Tangga, Penerangan Portabel, atau Jasa Servis Elektronik Dasar', elementName: 'Observasi dan Eksplorasi', tpName: 'Menganalisis peluang usaha di bidang produk rekayasa sistem teknik atau jasa profesional sekolah.' },
      { babTitle: 'Bab 2: Perencanaan Bisnis Produk Rekayasa (HPP, BEP & Desain Casing)', lingkupMateri: 'Perhitungan Biaya Komponen Elektronik-Mekanik, HPP, BEP, Desain Casing Aman, dan Panduan Penggunaan', elementName: 'Desain/Perencanaan', tpName: 'Menyusun rencana bisnis produk sistem teknik beserta kalkulasi HPP, BEP, dan manual pengguna.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perakitan & Pengendalian Mutu Produk Rekayasa Siap Jual', lingkupMateri: 'Solderan Rapi, Uji Ketahanan Tegangan, Pengemasan Pelindung Anti-Benturan, dan Garansi Layanan Dasar', elementName: 'Produksi', tpName: 'Memproduksi alat rekayasa sistem teknik dengan standar keselamatan dan kerapian tinggi.' },
      { babTitle: 'Bab 4: Demo Pemasaran Produk Rekayasa & Evaluasi Kinerja Keuangan', lingkupMateri: 'Demonstrasi Cara Kerja Produk kepada Konsumen, Penjualan Terbatas, dan Audit Laporan Laba Rugi', elementName: 'Refleksi dan Evaluasi', tpName: 'Memasarkan produk sistem teknik melalui demonstrasi fungsional dan mengevaluasi hasil usahanya.' },
    ],
  },
  {
    subject: 'Prakarya & Kewirausahaan: Rekayasa', level: 'SMA', grade: 12, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Mengembangkan produk rekayasa elektronika/otomasi/IoT komersial ramah lingkungan skala wirausaha rintisan beserta layanan purna jual dan pitching bisnis akhir jenjang.',
    elements: buildPrakaryaEl('Wirausaha Rekayasa Elektronika & Otomasi', 'Fase F Kelas 12', 'Tren IoT, Efisiensi Energi & Kebutuhan Otomasi UMKM/Rumah', 'BMC, Standar SNI/Keselamatan Elektronika & Model Purna Jual', 'Produksi Alat Rekayasa Elektronika/IoT Teruji Kualitasnya', 'Audit Bisnis Akhir, Keberlanjutan & Demo Startup Teknis'),
    sem1: [
      { babTitle: 'Bab 1: Riset Inovasi Produk Rekayasa Berbasis Elektronika & Otomasi (IoT)', lingkupMateri: 'Identifikasi Masalah UMKM/Rumah Tangga yang Dipecahkan oleh Sensor Pintar, Kontroler ESP/Arduino, atau Energi Bersih', elementName: 'Observasi dan Eksplorasi', tpName: 'Merumuskan inovasi produk rekayasa berbasis elektronika dan otomasi dengan nilai komersial jelas.' },
      { babTitle: 'Bab 2: Penyusunan BMC, Standarisasi Keselamatan & Estimasi Skala Produksi', lingkupMateri: 'Business Model Canvas, Daftar BOM (Bill of Materials), Uji Keselamatan Listrik, dan Strategi Purna Jual', elementName: 'Desain/Perencanaan', tpName: 'Menyusun BMC, Bill of Materials, dan prosedur uji mutu standar produk rekayasa komersial.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Perakitan Produk Unggulan, Casing Presisi & Panduan Teknis', lingkupMateri: 'Integrasi Perangkat Keras-Lunak, Casing Rapi, Kartu Garansi, dan Panduan Keselamatan Pemakaian', elementName: 'Produksi', tpName: 'Memproduksi perangkat rekayasa siap pakai yang teruji stabilitas fungsinya dan dikemas aman.' },
      { babTitle: 'Bab 4: Demo Day Produk Rekayasa & Evaluasi Finansial Usaha Rintisan', lingkupMateri: 'Presentasi Kinerja Teknis dan Finansial Usaha, Penilaian Pembeli/Panelis, dan Rencana Pengembangan', elementName: 'Refleksi dan Evaluasi', tpName: 'Mempresentasikan produk unggulan dan laporan evaluasi usaha rintisan rekayasa di hadapan panel.' },
    ],
  },

  // =========================================================
  // KODING DAN KECERDASAN ARTIFISIAL (SD 5-6 Fase C, SMP 7-9 Fase D, SMA 10-12 Fase E & F)
  // =========================================================
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SD', grade: 5, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Mengenal pemecahan masalah berpikir komputasional (dekomposisi, pola), membuat program blok visual sederhana (animasi/gim edukatif), literasi keamanan digital, dan mengenal cara kerja AI di sekitar.',
    elements: buildKodingEl('Fase C Kelas 5', 'Dekomposisi, Pola & Algoritma Langkah Urut', 'Keamanan Akun, Jejak Digital & Etika Ruang Siber Anak', 'Mengenal Cara Kerja Kecerdasan Artifisial Sederhana', 'Pemrograman Blok Visual (Urutan, Loop, Percabangan Dasar)'),
    sem1: [
      { babTitle: 'Bab 1: Berpikir Komputasional (Memecah Masalah & Mengenali Pola)', lingkupMateri: 'Dekomposisi Tugas Harian, Pengenalan Pola Urutan, dan Menyusun Algoritma Langkah Demi Langkah (Unplugged)', elementName: 'Berpikir Komputasional', tpName: 'Menerapkan dekomposisi, pengenalan pola, dan algoritma sederhana untuk memecahkan persoalan sehari-hari.' },
      { babTitle: 'Bab 2: Mengenal Pemrograman Blok Visual (Urutan & Pengulangan)', lingkupMateri: 'Lingkungan Koding Blok (Scratch/Blockly), Menggerakkan Karakter (Sprite), Arah, dan Blok Pengulangan (Repeat)', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Menyusun instruksi pemrograman blok visual menggunakan urutan dan pengulangan untuk membuat animasi.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Literasi Digital Aman (Jejak Digital, Privasi & Anti-Hoaks Anak)', lingkupMateri: 'Melindungi Data Pribadi, Kata Sandi Kuat, Membedakan Informasi Nyata vs Palsu, dan Berinteraksi Santun', elementName: 'Literasi Digital', tpName: 'Mempraktikkan keamanan akun, menjaga data pribadi, dan berkomunikasi santun di ruang digital.' },
      { babTitle: 'Bab 4: Mengenal Kecerdasan Artifisial (AI) di Kehidupan Sehari-hari', lingkupMateri: 'Perbedaan Mesin Biasa vs AI, Contoh Asisten Suara & Pengenalan Gambar, dan Pentingnya Kejujuran Belajar', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Mengidentifikasi contoh pemanfaatan kecerdasan artifisial di sekitar serta aturan penggunaannya dengan jujur.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SD', grade: 6, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Mengembangkan program blok dengan percabangan dan variabel skor, memproduksi konten digital etis, serta melatih model pengenalan gambar/suara sederhana (Teachable Machine) secara kritis.',
    elements: buildKodingEl('Fase C Kelas 6', 'Abstraksi & Logika Percabangan/Variabel', 'Produksi Konten Digital Positif & Hak Cipta Dasar', 'Cara Kerja Data Latih AI & Kewaspadaan Konten Palsu AI', 'Pembuatan Gim/Kuis Visual & Eksperimen Klasifikasi AI Sederhana'),
    sem1: [
      { babTitle: 'Bab 1: Abstraksi, Logika Percabangan (Jika-Maka) & Variabel Skor', lingkupMateri: 'Menyederhanakan Masalah Kompleks, Logika If-Then-Else, Sensor Sentuh, dan Penghitung Skor pada Koding Blok', elementName: 'Berpikir Komputasional', tpName: 'Menerapkan logika percabangan dan variabel dalam menyusun program blok interaktif.' },
      { babTitle: 'Bab 2: Merancang Gim Edukatif / Kuis Interaktif Berbasis Blok', lingkupMateri: 'Alur Skenario Gim/Kuis Nusantara, Debug Kesalahan Kode (Debugging), dan Umpan Balik Pemain', elementName: 'Berpikir Komputasional', tpName: 'Merancang, menguji, dan memperbaiki bug pada program gim edukatif sederhana berbasis blok.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Produksi Konten Digital Bertanggung Jawab & Hak Cipta Dasar', lingkupMateri: 'Membuat Presentasi/Poster Digital Edukatif, Mencantumkan Sumber Gambar, dan Melawan Cyberbullying', elementName: 'Literasi Digital', tpName: 'Memproduksi karya digital edukatif dengan menghargai hak cipta dan keamanan digital.' },
      { babTitle: 'Bab 4: Eksperimen Klasifikasi Gambar AI & Kesadaran Dampak Data Latih', lingkupMateri: 'Melatih Pengenalan Objek Sederhana Menggunakan Alat Edukatif AI dan Mengetahui Pengaruh Kualitas Data', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Melatih model pengenalan gambar sederhana serta menjelaskan mengapa AI membutuhkan data yang beragam dan adil.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMP', grade: 7, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 7): Menerapkan berpikir komputasional dalam representasi data (biner) dan algoritma terstruktur, mengelola keamanan siber dasar, serta mengenal prinsip Machine Learning dan prompt dasar.',
    elements: buildKodingEl('Fase D Kelas 7', 'Representasi Data Biner & Algoritma Pseudocode', 'Keamanan Siber, Verifikasi Informasi & Kolaborasi Cloud', 'Konsep Machine Learning (Data, Model, Prediksi) & Etika AI', 'Transisi Koding Blok ke Teks Dasar (Python/JS Dasar)'),
    sem1: [
      { babTitle: 'Bab 1: Berpikir Komputasional, Representasi Biner & Flowchart', lingkupMateri: 'Sistem Bilangan Biner Dasar, Dekomposisi Masalah Logika, Flowchart, dan Penelusuran Algoritma', elementName: 'Berpikir Komputasional', tpName: 'Menyusun solusi persoalan logika menggunakan flowchart dan memahami representasi data biner.' },
      { babTitle: 'Bab 2: Transisi Pemrograman Visual ke Koding Berbasis Teks (Variabel & Input-Output)', lingkupMateri: 'Sintaks Dasar Python/JavaScript Sederhana, Tipe Data (String, Integer, Boolean), dan Operasi Dasar', elementName: 'Berpikir Komputasional', tpName: 'Menulis program teks sederhana menggunakan variabel, tipe data, dan operasi masukan-keluaran.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Literasi Digital (Keamanan Siber, Phishing & Kolaborasi Cloud)', lingkupMateri: 'Mengenali Modus Penipuan Phishing, Autentikasi Dua Faktor (2FA), dan Kolaborasi Dokumen Daring Aman', elementName: 'Literasi Digital', tpName: 'Menerapkan langkah perlindungan akun dari serangan phishing dan berkolaborasi daring secara aman.' },
      { babTitle: 'Bab 4: Dasar Kecerdasan Artifisial (Cara Kerja Machine Learning & Etika)', lingkupMateri: 'Supervised Learning Sederhana (Klasifikasi Data), Pentingnya Verifikasi Jawaban AI, dan Integritas Akademik', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Menjelaskan alur kerja Machine Learning dari data latih hingga prediksi serta risiko bias AI.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMP', grade: 8, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 8): Menguasai struktur kontrol percabangan-perulangan dan fungsi dalam koding teks, teknik analisis data sederhana, literasi AI generatif yang aman, serta proyek aplikasi mini.',
    elements: buildKodingEl('Fase D Kelas 8', 'Struktur Kontrol Percabangan, Perulangan & Fungsi', 'Analisis Data Visual, Cek Fakta Digital & Etika Konten', 'AI Generatif, Hallucination, Deepfake & Plagiarisme', 'Aplikasi Mini Koding & Prompt Engineering Terstruktur'),
    sem1: [
      { babTitle: 'Bab 1: Struktur Kontrol Percabangan (If-Elif-Else) & Perulangan (For/While)', lingkupMateri: 'Logika Boolean AND/OR/NOT, Loop Terkendali, dan Pemecahan Masalah Matematika/Sehari-hari dengan Kode', elementName: 'Berpikir Komputasional', tpName: 'Mengimplementasikan percabangan majemuk dan perulangan dalam bahasa pemrograman teks.' },
      { babTitle: 'Bab 2: Struktur Data Daftar (List/Array) & Pembuatan Fungsi Modular', lingkupMateri: 'Menyimpan Kumpulan Data dalam List, Iterasi Daftar, dan Memecah Program Menjadi Fungsi Reusable', elementName: 'Berpikir Komputasional', tpName: 'Mengelola kumpulan data menggunakan list/array dan merancang fungsi modular yang rapi.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Literasi Kritis AI Generatif (Deepfake, Bias & Verifikasi Fakta)', lingkupMateri: 'Cara Kerja AI Generatif Teks-Gambar, Deteksi Konten Deepfake/Misinformasi, dan Etika Karya Cipta AI', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Mengevaluasi keakuratan keluaran AI generatif dan mewaspadai penyalahgunaan deepfake.' },
      { babTitle: 'Bab 4: Teknik Prompting Efektif & Proyek Asisten Belajar Berbasis AI/Kode', lingkupMateri: 'Struktur Prompt (Peran, Konteks, Tugas, Format) dan Proyek Kalkulator/Kuis/Chatbot Aturan Sederhana', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Merancang prompt efektif untuk produktivitas belajar dan membangun proyek aplikasi mini sederhana.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMP', grade: 9, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase D (Kelas 9): Merancang algoritma pencarian/pengurutan sederhana, mengembangkan antarmuka web/aplikasi mini, memahami data training & akurasi model AI, serta menciptakan solusi masalah komunitas sekolah.',
    elements: buildKodingEl('Fase D Kelas 9', 'Algoritma Pencarian, Pengurutan & Struktur Data Lanjut', 'Pengembangan Konten Web HTML/CSS Dasar & Privasi Data', 'Evaluasi Akurasi, Bias & Transparansi Model AI', 'Proyek Aplikasi/Klasifikasi AI Pemecah Masalah Sekolah'),
    sem1: [
      { babTitle: 'Bab 1: Algoritma Pencarian (Searching) & Pengurutan (Sorting) Sederhana', lingkupMateri: 'Linear Search vs Binary Search, Bubble/Selection Sort, dan Analisis Efisiensi Langkah Algoritma', elementName: 'Berpikir Komputasional', tpName: 'Menerapkan algoritma pencarian dan pengurutan sederhana serta membandingkan efisiensi langkahnya.' },
      { babTitle: 'Bab 2: Pengembangan Halaman Web Interaktif Sederhana (HTML/CSS/JS Dasar)', lingkupMateri: 'Struktur Semantik HTML, Penataan Tata Letak CSS Responsif, dan Interaksi Tombol JavaScript', elementName: 'Literasi Digital', tpName: 'Merancang dan membangun halaman web statis-interaktif yang informatif dan aksesibel.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Pengembangan Model Klasifikasi AI Sederhana & Evaluasi Akurasi', lingkupMateri: 'Pembagian Data Latih-Uji (Train-Test), Pengukuran Akurasi Model Teks/Gambar, dan Analisis Kesalahan Prediksi', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Melatih model klasifikasi sederhana dengan dataset seimbang dan mengevaluasi akurasinya.' },
      { babTitle: 'Bab 4: Proyek Terpadu Aplikasi / Solusi AI Untuk Komunitas Sekolah', lingkupMateri: 'Identifikasi Masalah Sekolah (Pilahan Sampah/Jadwal Piket/Literasi), Pengembangan Solusi & Presentasi Karya', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Mengembangkan purwarupa aplikasi atau integrasi AI sederhana untuk menyelesaikan masalah nyata sekolah.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMA', grade: 10, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Menguasai pemrograman terstruktur (Python), struktur data dasar, algoritma graf/pencarian, tata kelola privasi & keamanan data digital, serta fondasi arsitektur dan etika AI.',
    elements: buildKodingEl('Fase E Kelas 10', 'Pemrograman Python Terstruktur & Struktur Data', 'Keamanan Informasi, Enkripsi Dasar & Jejak Data Digital', 'Prinsip Kerja Machine Learning, LLM & Dampak Sosial AI', 'Pengolahan Dataset CSV & Eksperimen Model Prediktif Dasar'),
    sem1: [
      { babTitle: 'Bab 1: Berpikir Komputasional Lanjut & Pemrograman Python Terstruktur', lingkupMateri: 'Dekomposisi Rekursif Sederhana, Struktur Data Dictionary/Set/List, Penanganan File CSV, dan Error Handling', elementName: 'Berpikir Komputasional', tpName: 'Menyelesaikan persoalan komputasi dan olah data menggunakan bahasa Python terstruktur.' },
      { babTitle: 'Bab 2: Logika Algoritma Optimal & Pengolahan Dataset Nyata', lingkupMateri: 'Pembersihan Data (Data Cleaning), Statistik Deskriptif dengan Kode, dan Visualisasi Tren Data Dasar', elementName: 'Berpikir Komputasional', tpName: 'Membersihkan dataset sederhana dan menyajikan temuan pola datanya secara terprogram.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Keamanan Informasi, Enkripsi Dasar & Tata Kelola Privasi Digital', lingkupMateri: 'Kriptografi Klasik-Modern Dasar, Perlindungan Data Pribadi (UU PDP), dan Manajemen Risiko Siber', elementName: 'Literasi Digital', tpName: 'Menganalisis prinsip enkripsi dan regulasi perlindungan data pribadi dalam sistem digital.' },
      { babTitle: 'Bab 4: Fondasi Kecerdasan Artifisial (ML vs DL vs LLM) & Etika Inovasi', lingkupMateri: 'Taksonomi AI, Prinsip Regresi & Klasifikasi, Cara Kerja Large Language Model, serta Eksperimen Dataset Kecil', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Membedakan pendekatan Machine Learning klasik dan LLM serta menganalisis tantangan etika AI.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMA', grade: 11, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Mengembangkan keterampilan pemrograman berorientasi objek (OOP) atau modular API, membangun alur Data Science & pelatihan model Supervised/Unsupervised Learning, serta mengaudit bias AI.',
    elements: buildKodingEl('Fase F Kelas 11', 'Pemrograman Modular / OOP & Integrasi API', 'Rekayasa Perangkat Lunak Kolaboratif (Git & Dokumentasi)', 'Audit Bias Algoritma, Transparansi & Kepatuhan Etika AI', 'Pipeline Data Science & Pelatihan Model Supervised Learning'),
    sem1: [
      { babTitle: 'Bab 1: Pemrograman Modular, OOP & Kolaborasi Git/Version Control', lingkupMateri: 'Konsep Class-Object-Encapsulation, Penggunaan Library Eksternal, dan Alur Kerja Kolaborasi Kode (Git)', elementName: 'Berpikir Komputasional', tpName: 'Merancang program modular berorientasi objek dan berkolaborasi menggunakan version control.' },
      { babTitle: 'Bab 2: Rekayasa Data (Feature Engineering) & Eksplorasi Data Lanjut', lingkupMateri: 'Normalisasi Data, Encoding Kategori, Penanganan Missing Value, dan Korelasi Antar-Variabel', elementName: 'Literasi Digital', tpName: 'Menyiapkan dataset berkualitas melalui pembersihan dan rekayasa fitur sebelum pelatihan model.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Pembangunan & Evaluasi Model Machine Learning (Klasifikasi & Regresi)', lingkupMateri: 'Decision Tree, K-Nearest Neighbors, Regresi Linear, Confusion Matrix, Precision, Recall & Overfitting', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Melatih model regresi/klasifikasi serta mengevaluasi performanya menggunakan metrik evaluasi.' },
      { babTitle: 'Bab 4: Audit Bias Data, Explainable AI (XAI) & Integrasi API Cerdas', lingkupMateri: 'Mendeteksi Ketimpangan Dataset, Prinsip Keadilan Algoritmik, dan Pemanggilan API AI Secara Aman', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Mengaudit potensi bias pada model AI dan merancang integrasi API cerdas yang menjaga privasi.' },
    ],
  },
  {
    subject: 'Koding dan Kecerdasan Artifisial', level: 'SMA', grade: 12, jpPerWeek: 3,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Merancang sistem perangkat lunak terintegrasi AI (Computer Vision/NLP/RAG dasar) dari spesifikasi hingga deployment, menguji ketahanan etis-keamanan sistem, dan mempresentasikan proyek akhir.',
    elements: buildKodingEl('Fase F Kelas 12', 'Arsitektur Sistem & Optimasi Algoritma Kompleks', 'Deployment Web/App, Keamanan API & Tata Kelola Sistem', 'Regulasi AI Global/Nasional, Hak Cipta & AI Safety', 'Pengembangan Produk Cerdas (NLP/Computer Vision/RAG)'),
    sem1: [
      { babTitle: 'Bab 1: Pengenalan Deep Learning, Computer Vision & Pemrosesan Bahasa Alami (NLP)', lingkupMateri: 'Konsep Jaringan Saraf Tiruan, Deteksi Objek/Klasifikasi Citra, Analisis Sentimen Teks & Retrieval-Augmented Generation', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Menganalisis arsitektur dasar Computer Vision dan NLP serta kesesuaiannya untuk kasus nyata.' },
      { babTitle: 'Bab 2: Perancangan Sistem Aplikasi Cerdas & Keamanan Endpoint API', lingkupMateri: 'Arsitektur Frontend-Backend, Pengamanan Kunci API Server-Side, Pengujian Unit, dan Manajemen Error', elementName: 'Literasi Digital', tpName: 'Merancang arsitektur aplikasi terintegrasi AI yang aman, modular, dan mudah dipelihara.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Regulasi AI, Keselamatan Sistem (AI Safety) & Mitigasi Halusinasi', lingkupMateri: 'Kerangka Etika AI UNESCO/Nasional, Guardrails Sistem, Pengujian Adversarial Dasar, dan Transparansi Pengguna', elementName: 'Literasi dan Etika Kecerdasan Artifisial', tpName: 'Menerapkan langkah mitigasi risiko dan transparansi etis pada sistem perangkat lunak berbasis AI.' },
      { babTitle: 'Bab 4: Proyek Akhir Pengembangan & Deployment Solusi Koding-AI Nyata', lingkupMateri: 'Implementasi Penuh Proyek Pilihan (Edukasi/Kesehatan/Lingkungan/UMKM), Pengujian Pengguna, dan Demo Publik', elementName: 'Pemanfaatan dan Pengembangan Kecerdasan Artifisial', tpName: 'Membangun, menguji, dan mempresentasikan produk solusi digital berbasis koding dan AI yang berdampak.' },
    ],
  },
];

export const OFFICIAL_BSKAP_PRAKARYA_KODING_PRESETS: SubjectPreset[] = PRAKARYA_AND_KODING_SPECS.map((s) => {
  const phase = resolvePhaseByLevelAndGrade(s.level, s.grade);
  const totalHoursPerYear = s.jpPerWeek * 36;
  const totalItems = s.sem1.length + s.sem2.length;
  const hoursPerItem = Math.round(totalHoursPerYear / Math.max(1, totalItems));

  return {
    subject: s.subject,
    level: s.level,
    grade: s.grade,
    phase,
    totalHoursPerYear,
    jpPerWeek: s.jpPerWeek,
    cpSummary: s.cpSummary,
    elements: s.elements.map((el) => ({
      name: el.name,
      description: el.description,
      competencies: ['Menganalisis kebutuhan masalah nyata', 'Merancang dan memproduksi solusi teruji'],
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
      assessmentStrategy: 'Asesmen Formatif, Observasi Proses Kerja & Produk Awal',
      deepLearningMethod: `Mindful & Meaningful: Memahami ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} secara mendalam dan solutif.`,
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
      assessmentStrategy: 'Asesmen Sumatif Produk/Sistem, Uji Fungsi & Presentasi Proyek',
      deepLearningMethod: `Meaningful & Joyful: Mengimplementasikan ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} dalam proyek nyata.`,
    })),
  };
});
