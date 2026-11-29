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

const SPECS: GradeSpec[] = [
  // =========================================================
  // BAHASA INGGRIS SD (FASE B Kelas 3-4, FASE C Kelas 5-6)
  // =========================================================
  {
    subject: 'Bahasa Inggris', level: 'SD', grade: 3, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 3): Menggunakan bahasa Inggris lisan sederhana untuk berinteraksi di kelas (sapaan, angka, warna, benda sekolah, kesukaan) dengan bantuan visual dan gerakan.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Menggunakan ungkapan sapaan, perkenalan diri, dan kosakata dasar kelas serta keluarga dalam interaksi lisan sederhana.', essentialMaterials: ['Greetings & Self-Introduction', 'Numbers 1-20 & Classroom Objects'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Memahami kosakata tertulis yang sangat akrab dengan bantuan gambar dan konteks visual sederhana.', essentialMaterials: ['Favorite Food, Drink & Animals'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menyalin dan melabeli kata/kalimat sangat sederhana tentang diri dan benda sekitar.', essentialMaterials: ['My Daily Activities & Family Words'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Greetings, Goodbyes & My Name (Sapaan dan Perkenalan)', lingkupMateri: 'Hello/Good Morning, What is your name?, I am..., Numbers 1–20, and Classroom Instructions', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Mengucapkan sapaan, memperkenalkan diri, dan merespons instruksi kelas sederhana dalam bahasa Inggris.' },
      { babTitle: 'Bab 2: My Classroom, Colors & School Supplies', lingkupMateri: 'Bag, Book, Pencil, Ruler, Eraser, Colors, serta Kalimat "I have a blue bag"', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Mengidentifikasi dan menyebutkan nama benda sekolah serta warnanya menggunakan pola kalimat sederhana.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: My Favorite Food, Drink & Fruit (I Like / I Don’t Like)', lingkupMateri: 'Kosakata Makanan, Minuman, Buah-buahan, serta Ungkapan Kesukaan "Do you like...?"', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menanyakan dan menyatakan makanan serta minuman kesukaan dalam dialog berpasangan sederhana.' },
      { babTitle: 'Bab 4: Animals Around Us & My Family Members', lingkupMateri: 'Nama Hewan Peliharaan/Sekitar, Mother, Father, Sister, Brother, dan Pelabelan Gambar Sederhana', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Melabeli gambar anggota keluarga dan hewan sekitar menggunakan kata bahasa Inggris dengan ejaan tepat.' },
    ],
  },
  {
    subject: 'Bahasa Inggris', level: 'SD', grade: 4, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase B (Kelas 4): Memahami ide pokok kalimat pendek dalam teks bergambar serta mendeskripsikan waktu, ruangan rumah, aktivitas sehari-hari (Present Continuous & Habit), dan angka 1-100.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Berkomunikasi tentang aktivitas yang sedang dilakukan, jam/waktu, ruangan rumah, dan alat transportasi sederhana.', essentialMaterials: ['What Are You Doing? & Telling Time'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Memahami kalimat-kalimat pendek bergambar tentang ruangan rumah, rutinitas, dan kemampuan (can/cannot).', essentialMaterials: ['Rooms in My House & Can/Cannot'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menulis kartu deskripsi singkat 3–5 kalimat tentang kegiatan sehari-hari atau ruangan favorit.', essentialMaterials: ['Daily Routines & Transportation'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: What Are You Doing? (Aktivitas yang Sedang Berlangsung)', lingkupMateri: 'Kata Kerja Aktivitas Sekolah/Rumah (Reading, Writing, Cooking, Playing) dalam Present Continuous Dasar', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menanyakan dan menyebutkan kegiatan yang sedang dilakukan teman dengan pola "What is she/he doing?".' },
      { babTitle: 'Bab 2: Numbers 21–100, Rooms in the House & Prepositions', lingkupMateri: 'Angka Puluhan, Living Room, Kitchen, Bedroom, serta Preposisi Tempat (in, on, under, beside)', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Mendeskripsikan letak benda dan bagian ruangan rumah menggunakan preposisi tempat sederhana.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: What Time Is It? & My Daily Routines', lingkupMateri: 'Membaca Jam (o’clock, half past), Morning-Afternoon-Evening Routines, dan Kalimat Kebiasaan Pagi-Malam', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menyatakan waktu jam dan menuliskan jadwal kegiatan harian pribadi dalam kalimat pendek.' },
      { babTitle: 'Bab 4: Transportation & Things I Can Do (Can / Cannot)', lingkupMateri: 'Bicycle, Bus, Car, Boat, serta Ungkapan Kemampuan "I can ride a bicycle / He can swim"', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menceritakan alat transportasi ke sekolah dan kemampuan diri menggunakan kata bantu can/cannot.' },
    ],
  },
  {
    subject: 'Bahasa Inggris', level: 'SD', grade: 5, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 5): Memahami teks lisan, tulis, dan multimodal pendek mengenai rasa makanan-minuman, masalah kesehatan ringan, ciri fisik perbandingan (comparative), dan bagian tubuh.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Merespons dan menyampaikan informasi lisan tentang rasa makanan, harga sederhana, dan keluhan kesehatan.', essentialMaterials: ['Tastes of Food & Health Problems'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Menemukan informasi rinci dari teks deskriptif pendek dan infografis bergambar.', essentialMaterials: ['Parts of Body & Clothes We Wear'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menyusun paragraf pendek deskriptif dan membandingkan benda/hewan menggunakan kata sifat.', essentialMaterials: ['Describing People, Animals & Comparisons'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Food Tastes, Quantifiers & Buying Snacks', lingkupMateri: 'Sweet, Sour, Salty, Spicy, A Bottle of Water, A Bowl of Bakso, dan Menanyakan Harga "How much is it?"', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Mendeskripsikan rasa makanan/minuman dan melakukan simulasi dialog jual-beli sederhana.' },
      { babTitle: 'Bab 2: Parts of the Body, Clothes & Health Problems', lingkupMateri: 'Stomachache, Toothache, Fever, Clothing Items, dan Memberikan Saran Sederhana "You should take a rest"', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Membaca teks pendek tentang kesehatan dan mempraktikkan dialog menanyakan kondisi teman.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Describing People & Animals (Adjectives & Comparisons)', lingkupMateri: 'Tall-Taller, Fast-Faster, Big-Bigger; Mendeskripsikan Ciri Fisik Hewan dan Anggota Keluarga', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menulis paragraf pendek yang mendeskripsikan dan membandingkan ciri fisik hewan atau benda.' },
      { babTitle: 'Bab 4: Public Places, Months & Calendar Events', lingkupMateri: 'Library, Hospital, Post Office, Bank, Months of the Year, serta Tanggal Hari Besar Nasional', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menyebutkan tempat umum dan jadwal acara sekolah dengan keterangan bulan dan tanggal yang tepat.' },
    ],
  },
  {
    subject: 'Bahasa Inggris', level: 'SD', grade: 6, jpPerWeek: 2,
    cpSummary: 'BSKAP 046/2025 Fase C (Kelas 6): Memahami dan memproduksi teks lisan maupun tulis sederhana bertema pengalaman masa lampau (Simple Past dasar), petunjuk arah, dan rencana/cita-cita masa depan.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Menceritakan pengalaman liburan atau kegiatan akhir pekan (Past Tense dasar) serta bertanya arah sederhana.', essentialMaterials: ['Last Weekend Stories & Asking Directions'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Memahami alur cerita pendek/recount sederhana serta membaca peta/rambu petunjuk arah.', essentialMaterials: ['Simple Recount Texts & Maps'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menulis teks recount pengalaman pribadi 1–2 paragraf dan rencana cita-cita masa depan (I want to be...).', essentialMaterials: ['My Holiday Recount & Future Dreams'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: What Did You Do Last Weekend? (Pengalaman Masa Lampau)', lingkupMateri: 'Regular & Irregular Past Verbs Sederhana (Visited, Played, Went, Ate, Saw), Yesterday/Last Week', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menceritakan kegiatan akhir pekan yang sudah berlalu menggunakan kata kerja bentuk lampau sederhana.' },
      { babTitle: 'Bab 2: Reading Short Recount Texts & Holiday Diaries', lingkupMateri: 'Memahami Ide Pokok dan Detail Waktu/Tempat dari Catatan Harian Liburan Siswa', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Menemukan informasi tersurat dan urutan kejadian dari teks recount pendek bergambar.' },
    ],
    sem2: [
      { babTitle: 'Bab 3: Giving Directions & Reading Town Maps', lingkupMateri: 'Turn Left, Turn Right, Go Straight, Across From, Next To dalam Membaca Peta Lingkungan', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Memberikan dan mengikuti petunjuk arah sederhana menuju tempat umum berdasarkan peta.' },
      { babTitle: 'Bab 4: My Future Dreams & Next Holiday Plans (Going To / Will)', lingkupMateri: 'Professions (Doctor, Engineer, Teacher, Chef), "I want to be...", dan Menulis Kartu Cita-Cita', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menulis dan mempresentasikan paragraf singkat tentang rencana liburan serta cita-cita masa depan.' },
    ],
  },

  // =========================================================
  // IPA TERPADU SMA FASE E (KELAS 10)
  // =========================================================
  {
    subject: 'IPA', level: 'SMA', grade: 10, jpPerWeek: 6,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengintegrasikan Fisika, Kimia, dan Biologi melalui pengamatan, penyelidikan ilmiah, pemahaman pengukuran, energi terbarukan, pemanasan global, kimia hijau, struktur atom, hukum dasar kimia, virus, keanekaragaman hayati, dan ekosistem.',
    elements: [
      { name: 'Pemahaman IPA', description: 'Memahami pengukuran besaran, energi terbarukan, pemanasan global, kimia hijau, struktur atom dan hukum dasar kimia, serta peranan virus, keanekaragaman hayati, dan ekosistem.', essentialMaterials: ['Pengukuran & Energi Terbarukan', 'Kimia Hijau, Struktur Atom & Hukum Dasar Kimia', 'Virus, Keanekaragaman Hayati & Ekosistem'] },
      { name: 'Keterampilan Proses', description: 'Mengamati, mempertanyakan, merencanakan penyelidikan, memproses dan menganalisis data, mengevaluasi refleksi, serta mengomunikasikan hasil secara ilmiah.', essentialMaterials: ['Metode Ilmiah & Pengukuran Presisi', 'Praktikum Kimia Hijau & Proyek Ekosistem/Energi Bersih'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Pengukuran dalam Kerja Ilmiah & Keselamatan Laboratorium', lingkupMateri: 'Besaran Pokok-Turunan, Dimensi, Alat Ukur Presisi (Jangka Sorong & Mikrometer Sekrup), Angka Penting, dan Ketidakpastian', elementName: 'Pemahaman IPA', tpName: 'Menerapkan prinsip pengukuran besaran fisis, angka penting, dan analisis ketidakpastian dalam penyelidikan ilmiah.' },
      { babTitle: 'Bab 2: Virus, Peranannya dalam Kehidupan & Upaya Pencegahannya', lingkupMateri: 'Struktur & Replikasi Virus (Litik-Lisogenik), Virus Menguntungkan dan Merugikan, serta Pencegahan Penyakit Menular', elementName: 'Pemahaman IPA', tpName: 'Menganalisis struktur, siklus replikasi virus, dan solusi ilmiah pencegahan penyebaran infeksi virus.' },
      { babTitle: 'Bab 3: Kimia Hijau dalam Pembangunan Berkelanjutan 2030', lingkupMateri: '12 Prinsip Kimia Hijau, Reaksi Kimia Ramah Lingkungan, Mengurangi Limbah B3, dan Penggantian Bahan Berbahaya', elementName: 'Keterampilan Proses', tpName: 'Mengevaluasi penerapan prinsip kimia hijau dalam reaksi kimia rumah tangga maupun industri berkelanjutan.' },
      { babTitle: 'Bab 4: Hukum Dasar Kimia & Struktur Atom-Sistem Periodik Unsur', lingkupMateri: 'Partikel Dasar Atom, Konfigurasi Elektron, Letak Unsur pada Tabel Periodik, serta Hukum Lavoisier, Proust, Dalton, Gay-Lussac, Avogadro', elementName: 'Pemahaman IPA', tpName: 'Menentukan letak unsur berdasarkan konfigurasi elektron dan menerapkan hukum dasar kimia dalam perhitungan sederhana.' },
    ],
    sem2: [
      { babTitle: 'Bab 5: Keanekaragaman Hayati Indonesia & Klasifikasi Makhluk Hidup', lingkupMateri: 'Tingkat Gen, Jenis, dan Ekosistem; Persebaran Flora-Fauna Garis Wallace & Weber; Konservasi Ex-Situ & In-Situ', elementName: 'Pemahaman IPA', tpName: 'Menganalisis tingkat keanekaragaman hayati Indonesia beserta ancaman dan upaya pelestariannya.' },
      { babTitle: 'Bab 6: Ekosistem, Aliran Energi, Daur Biogeokimia & Perubahan Lingkungan', lingkupMateri: 'Rantai-Jaring Makanan, Piramida Ekologi, Daur Karbon-Nitrogen-Air, serta Mitigasi Pencemaran Lingkungan', elementName: 'Keterampilan Proses', tpName: 'Menyelidiki interaksi komponen ekosistem dan merancang aksi nyata pencegahan kerusakan lingkungan sekitar.' },
      { babTitle: 'Bab 7: Pemanasan Global, Perubahan Iklim & Alternatif Energi Terbarukan', lingkupMateri: 'Efek Rumah Kaca, Emisi Gas Karbon, Dampak Perubahan Iklim, dan Potensi Energi Surya, Angin, Mikrohidro, serta Bioenergi', elementName: 'Keterampilan Proses', tpName: 'Menganalisis penyebab pemanasan global dan merancang purwarupa atau kampanye pemanfaatan energi terbarukan.' },
    ],
  },

  // =========================================================
  // IPS TERPADU SMA FASE E (KELAS 10)
  // =========================================================
  {
    subject: 'IPS', level: 'SMA', grade: 10, jpPerWeek: 6,
    cpSummary: 'BSKAP 046/2025 Fase E (Kelas 10): Mengintegrasikan Sejarah, Sosiologi, Ilmu Ekonomi, dan Geografi dalam menganalisis manusia, ruang, waktu, kelangkaan, lembaga sosial, dinamika geosfer, serta riset sosial.',
    elements: [
      { name: 'Pemahaman Konsep IPS', description: 'Memahami ilmu sejarah, individu-masyarakat dan interaksi sosial, kelangkaan dan sistem ekonomi-keuangan, serta dasar geografi, peta, dan dinamika geosfer.', essentialMaterials: ['Konsep Dasar Sejarah & Jalur Rempah Nusantara', 'Sosiologi: Interaksi, Nilai, Norma & Lembaga Sosial', 'Ekonomi: Kelangkaan, Pasar, Bank & OJK', 'Geografi: Pemetaan, Litosfer, Atmosfer & Hidrosfer'] },
      { name: 'Keterampilan Proses IPS', description: 'Melakukan penelitian sosial sederhana dengan pendekatan inkuiri, mengumpulkan data primer-sekunder, serta menyajikan analisis fenomena sosial-spasial secara kritis.', essentialMaterials: ['Riset Sosial Sederhana & Peta Tematik Lokal', 'Laporan Studi Kasus Sejarah, Ekonomi & Mitigasi Bencana'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Pengantar Ilmu Sejarah, Sumber Sejarah & Jalur Rempah Nusantara', lingkupMateri: 'Konsep Diakronis-Sinkronis, Sumber Primer-Sekunder, Historiografi, dan Peran Jalur Rempah Nusantara dalam Sejarah Dunia', elementName: 'Pemahaman Konsep IPS', tpName: 'Menerapkan cara berpikir diakronis dan sinkronis dalam menganalisis peristiwa sejarah dan Jalur Rempah Nusantara.' },
      { babTitle: 'Bab 2: Sosiologi, Interaksi Sosial, Nilai-Norma & Lembaga Sosial', lingkupMateri: 'Objek Kajian Sosiologi, Tindakan dan Interaksi Sosial, Pembentukan Identitas Diri, serta Fungsi Lembaga Keluarga-Ekonomi-Hukum', elementName: 'Pemahaman Konsep IPS', tpName: 'Menganalisis proses interaksi sosial, pembentukan identitas, dan peran lembaga sosial dalam menjaga keteraturan.' },
      { babTitle: 'Bab 3: Penelitian Sosial Sederhana Berbasis Masalah Lingkungan Masyarakat', lingkupMateri: 'Perumusan Masalah Sosial, Teknik Wawancara-Observasi-Angket, Etika Riset, dan Penyusunan Laporan Ilmiah', elementName: 'Keterampilan Proses IPS', tpName: 'Merancang dan melaksanakan penelitian sosial sederhana tentang fenomena remaja atau budaya masyarakat sekitar.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Ilmu Ekonomi, Kelangkaan, Biaya Peluang & Skala Prioritas', lingkupMateri: 'Kebutuhan vs Alat Pemuas Terbatas, Biaya Peluang (Opportunity Cost), Literasi Keuangan Dasar, dan Pembagian Ilmu Ekonomi', elementName: 'Pemahaman Konsep IPS', tpName: 'Menganalisis masalah kelangkaan ekonomi dan menyusun skala prioritas keuangan yang rasional menggunakan biaya peluang.' },
      { babTitle: 'Bab 5: Permintaan-Penawaran, Keseimbangan Pasar, Bank & OJK', lingkupMateri: 'Hukum Permintaan-Penawaran, Terbentuknya Harga Keseimbangan, Struktur Pasar, serta Peran Bank Sentral, IKNB & OJK', elementName: 'Pemahaman Konsep IPS', tpName: 'Menjelaskan mekanisme terbentuknya harga pasar dan fungsi lembaga jasa keuangan serta OJK dalam perekonomian.' },
      { babTitle: 'Bab 6: Dasar Geografi, Pemetaan (SIG Dasar) & Dinamika Geosfer', lingkupMateri: 'Prinsip dan Pendekatan Geografi, Membaca Peta Topografi/Tematik, serta Dinamika Litosfer, Atmosfer, Hidrosfer & Mitigasi Bencana', elementName: 'Keterampilan Proses IPS', tpName: 'Menerapkan pendekatan geografi dan membaca peta tematik untuk menganalisis dinamika geosfer serta mitigasi bencana.' },
    ],
  },

  // =========================================================
  // MATEMATIKA TINGKAT LANJUT (SMA FASE F KELAS 11 & 12)
  // =========================================================
  {
    subject: 'Matematika Tingkat Lanjut', level: 'SMA', grade: 11, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Memahami dan menerapkan bilangan kompleks, polinomial (suku banyak), matriks dan transformasi geometri dengan matriks, serta vektor dan operasinya di ruang dua dan tiga dimensi.',
    elements: [
      { name: 'Bilangan & Aljabar Lanjut', description: 'Memahami bilangan kompleks beserta operasinya, polinomial, teorema sisa/faktor, serta konsep matriks dan sistem persamaan linear.', essentialMaterials: ['Bilangan Kompleks (Bentuk Kartesius & Polar)', 'Polinomial & Teorema Faktor-Sisa', 'Matriks, Determinan & Invers'] },
      { name: 'Geometri & Transformasi', description: 'Menyatakan vektor dan operasinya serta memodelkan transformasi geometri bidang menggunakan matriks.', essentialMaterials: ['Transformasi Geometri Berbasis Matriks', 'Vektor di R2 & R3 dan Hasil Kali Titik/Silang'] },
      { name: 'Fungsi & Pemodelan Matematika', description: 'Mengeksplorasi fungsi trigonometri, fungsi rasional, fungsi akar, logaritma, dan fungsi tangga/piecewise.', essentialMaterials: ['Grafik & Identitas Fungsi Trigonometri Lanjut', 'Fungsi Rasional, Eksponensial & Logaritma'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Bilangan Kompleks (Operasi, Konjugat, Modulus & Bentuk Polar)', lingkupMateri: 'Bilangan Imajiner i, Representasi Bidang Kompleks (Argand), Operasi Aljabar, Bentuk Polar, dan Akar Persamaan Kuadrat Kompleks', elementName: 'Bilangan & Aljabar Lanjut', tpName: 'Melakukan operasi aljabar dan menyatakan bilangan kompleks dalam bentuk kartesius maupun polar.' },
      { babTitle: 'Bab 2: Polinomial (Suku Banyak), Pembagian & Teorema Faktor', lingkupMateri: 'Operasi Polinomial, Pembagian Bersusun & Skema Horner, Teorema Sisa, Teorema Faktor, dan Akar Persamaan Polinomial', elementName: 'Bilangan & Aljabar Lanjut', tpName: 'Menentukan hasil bagi, sisa pembagian, dan faktor-faktor polinomial menggunakan teorema sisa dan teorema faktor.' },
      { babTitle: 'Bab 3: Matriks, Determinan, Invers & Sistem Persamaan Linear', lingkupMateri: 'Jenis & Operasi Matriks, Determinan Ordo 2x2 dan 3x3 (Sarrus/Kofaktor), Invers Matriks, dan Penyelesaian SPL 3 Variabel', elementName: 'Bilangan & Aljabar Lanjut', tpName: 'Menerapkan determinan dan invers matriks untuk menyelesaikan sistem persamaan linear.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Transformasi Geometri Bidang Menggunakan Matriks', lingkupMateri: 'Matriks Translasi, Refleksi, Rotasi, Dilatasi, Regangan/Gusuran, dan Komposisi Transformasi Garis/Kurva', elementName: 'Geometri & Transformasi', tpName: 'Memodelkan dan menentukan bayangan titik, garis, serta kurva oleh komposisi transformasi matriks.' },
      { babTitle: 'Bab 5: Fungsi Trigonometri Lanjut, Persamaan & Identitas Trigonometri', lingkupMateri: 'Rumus Jumlah-Selisih Dua Sudut, Sudut Rangkap, Grafik Fungsi Sinus-Kosinus Termodulasi, dan Pemodelan Gelombang', elementName: 'Fungsi & Pemodelan Matematika', tpName: 'Membuktikan identitas trigonometri dan memodelkan fenomena periodik dengan fungsi trigonometri.' },
      { babTitle: 'Bab 6: Vektor di Ruang Dua (R2) dan Tiga Dimensi (R3)', lingkupMateri: 'Vektor Posisi, Vektor Satuan, Penjumlahan-Perkalian Skalar, Hasil Kali Titik (Dot Product), Proyeksi Ortogonal, dan Aplikasi Fisika', elementName: 'Geometri & Transformasi', tpName: 'Menyelesaikan masalah geometri dan aplikasi gaya/gerak menggunakan operasi vektor di R2 dan R3.' },
    ],
  },
  {
    subject: 'Matematika Tingkat Lanjut', level: 'SMA', grade: 12, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menguasai irisan kerucut (lingkaran, parabola, elips, hiperbola), limit fungsi aljabar dan trigonometri, turunan (diferensial) beserta optimasinya, integral tak tentu/tentu, serta distribusi peluang binomial-normal.',
    elements: [
      { name: 'Geometri Analitik (Irisan Kerucut)', description: 'Menentukan persamaan dan garis singgung lingkaran serta mengenal sifat parabola, elips, dan hiperbola.', essentialMaterials: ['Geometri Analitik Lingkaran & Garis Singgung', 'Irisan Kerucut: Parabola, Elips & Hiperbola'] },
      { name: 'Kalkulus (Limit, Turunan & Integral)', description: 'Memahami konsep laju perubahan melalui limit fungsi, turunan fungsi aljabar-trigonometri, serta integral tentu untuk luas daerah.', essentialMaterials: ['Limit Fungsi Aljabar, Trigonometri & Tak Hingga', 'Turunan Fungsi, Titik Stasioner & Optimasi', 'Integral Tak Tentu, Tentu & Luas Daerah'] },
      { name: 'Analisis Data & Peluang Lanjut', description: 'Menerapkan distribusi variabel acak diskrit (binomial) dan kontinu (distribusi normal) dalam inferensi statistika.', essentialMaterials: ['Distribusi Binomial & Distribusi Normal (Kurva Z)'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Geometri Analitik (Lingkaran & Irisan Kerucut)', lingkupMateri: 'Persamaan Lingkaran, Kedudukan Titik-Garis, Garis Singgung Lingkaran, serta Fokus dan Persamaan Parabola, Elips, Hiperbola', elementName: 'Geometri Analitik (Irisan Kerucut)', tpName: 'Menentukan persamaan lingkaran dan irisan kerucut serta menyelesaikan masalah garis singgungnya.' },
      { babTitle: 'Bab 2: Limit Fungsi Aljabar, Limit Trigonometri & Limit di Tak Hingga', lingkupMateri: 'Sifat Limit, Bentuk Tak Tentu 0/0, Limit Dasar Sin(x)/x & Tan(x)/x, Limit Menuju Tak Hingga, dan Asimtot Kurva', elementName: 'Kalkulus (Limit, Turunan & Integral)', tpName: 'Menentukan nilai limit fungsi aljabar dan trigonometri serta menafsirkannya pada asimtot kurva.' },
      { babTitle: 'Bab 3: Turunan (Diferensial) Fungsi Aljabar, Trigonometri & Aplikasinya', lingkupMateri: 'Aturan Rantai, Turunan Kedua, Garis Singgung Kurva, Fungsi Naik-Turun, Titik Belok, dan Masalah Optimasi Maksimum-Minimum', elementName: 'Kalkulus (Limit, Turunan & Integral)', tpName: 'Menerapkan konsep turunan fungsi aljabar dan trigonometri untuk menyelesaikan masalah optimasi nyata.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Integral Tak Tentu & Integral Tentu (Substitusi & Luas Daerah)', lingkupMateri: 'Antiturunan, Teknik Integrasi Substitusi, Teorema Dasar Kalkulus, Menghitung Luas Daerah di Antara Kurva dan Volume Benda Putar Dasar', elementName: 'Kalkulus (Limit, Turunan & Integral)', tpName: 'Menghitung integral tentu dan menerapkannya untuk menentukan luas daerah di bawah atau di antara dua kurva.' },
      { babTitle: 'Bab 5: Variabel Acak Diskrit & Distribusi Peluang Binomial', lingkupMateri: 'Fungsi Massa Peluang Variabel Acak Diskrit, Nilai Harapan, Varians, dan Pemodelan Distribusi Binomial Bernouli', elementName: 'Analisis Data & Peluang Lanjut', tpName: 'Menghitung peluang dan nilai harapan dari permasalahan nyata menggunakan distribusi peluang binomial.' },
      { babTitle: 'Bab 6: Distribusi Peluang Kontinu & Pengujian Hipotesis Distribusi Normal', lingkupMateri: 'Karakteristik Kurva Normal, Transformasi Skor Baku Z, Tabel Distribusi Normal, dan Penarikan Kesimpulan Data', elementName: 'Analisis Data & Peluang Lanjut', tpName: 'Menganalisis data berdistribusi normal dan mengambil keputusan statistik berbasis probabilitas.' },
    ],
  },

  // =========================================================
  // BAHASA INDONESIA TINGKAT LANJUT (SMA FASE F KELAS 11 & 12)
  // =========================================================
  {
    subject: 'Bahasa Indonesia Tingkat Lanjut', level: 'SMA', grade: 11, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Mengkaji karya sastra klasik dan modern Nusantara-dunia, menyusun resensi dan teks persuasi ilmiah, menganalisis sintaksis-semantik wacana kompleks, serta mempresentasikan esai kritis.',
    elements: [
      { name: 'Menyimak Kritis', description: 'Mengevaluasi gagasan, struktur argumen, dan kesahihan data dari wacana ilmiah maupun sastra lisan.', essentialMaterials: ['Evaluasi Debat Ilmiah & Wacana Publik'] },
      { name: 'Membaca dan Memirsa', description: 'Menganalisis teks sastra klasik-modern (hikayat, puisi, novel, drama) serta teks ilmiah akademis lintas sumber.', essentialMaterials: ['Kajian Hikayat, Novel & Sastra Perbandingan', 'Teks Laporan Penelitian & Artikel Ilmiah'] },
      { name: 'Berbicara dan Mempresentasikan', description: 'Menyampaikan gagasan dalam forum ilmiah, diskusi panel, dan resensi lisan dengan retorika santun dan logis.', essentialMaterials: ['Forum Diskusi Panel & Resensi Kritis'] },
      { name: 'Menulis Akademik & Kreatif', description: 'Menulis teks eksplanasi lanjut, resensi buku/film mendalam, cerita pendek bergaya estetik, dan artikel ilmiah populer.', essentialMaterials: ['Penulisan Cerpen Estetik & Artikel Ilmiah Populer'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Teks Deskripsi & Eksplanasi Ilmiah Lanjut Tentang Fenomena Alam/Budaya', lingkupMateri: 'Kepaduan Kohesi-Koherensi Wacana Akademik, Ketepatan Istilah Bidang Ilmu, dan Analisis Hubungan Kausalitas Kompleks', elementName: 'Membaca dan Memirsa', tpName: 'Mengevaluasi kelogisan dan keutuhan wacana teks eksplanasi ilmiah bertema fenomena budaya atau sains.' },
      { babTitle: 'Bab 2: Apresiasi Karya Sastra Klasik Nusantara (Hikayat & Puisi Lama) ke Modern', lingkupMateri: 'Nilai Budaya-Estetika Hikayat, Struktur Gurindam-Pantun-Syair, serta Alih Wahana Karya Klasik ke Cerpen Modern', elementName: 'Menulis Akademik & Kreatif', tpName: 'Menganalisis unsur intrinsik dan ekstrinsik sastra klasik lalu mengalihwahanakannya menjadi prosa modern.' },
      { babTitle: 'Bab 3: Kritik Sastra & Penulisan Resensi Buku Fiksi maupun Nonfiksi Mendalam', lingkupMateri: 'Pendekatan Mimetik-Ekspresif-Pragmatik-Objektif Ringan, Menilai Keunggulan dan Kelemahan Karya secara Berimbang', elementName: 'Berbicara dan Mempresentasikan', tpName: 'Menulis dan mempresentasikan resensi kritis karya sastra atau buku nonfiksi dengan argumen berbasis bukti teks.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Analisis Wacana Debat Publik & Konstruksi Argumen Bebas Sesat Pikir', lingkupMateri: 'Mendeteksi Fallacy (Sesat Pikir Logika) dalam Pidato/Artikel Opini dan Teknik Menyanggah Berdata', elementName: 'Menyimak Kritis', tpName: 'Mengidentifikasi kekuatan argumen dan kekeliruan logika dalam wacana lisan maupun tulisan.' },
      { babTitle: 'Bab 5: Penulisan Artikel Ilmiah Populer & Teknik Pengutipan Akademik', lingkupMateri: 'Parafrase Anti-Plagiarisme, Penyusunan Paragraf Deduktif-Induktif Efektif, dan Sitasi Daftar Pustaka Baku', elementName: 'Menulis Akademik & Kreatif', tpName: 'Menulis artikel ilmiah populer bertema kemasyarakatan yang memenuhi kaidah sitasi dan EYD V.' },
      { babTitle: 'Bab 6: Pementasan Pembacaan Naskah Drama & Diskusi Apresiasi Sastra', lingkupMateri: 'Bedah Naskah Drama Pengarang Indonesia, Analisis Konflik Psikologis Tokoh, dan Pembacaan Dramatik', elementName: 'Berbicara dan Mempresentasikan', tpName: 'Menganalisis dramaturgi naskah teater modern Indonesia dan menyajikannya dalam diskusi apresiasi sastra.' },
    ],
  },
  {
    subject: 'Bahasa Indonesia Tingkat Lanjut', level: 'SMA', grade: 12, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menguasai penelitian bahasa dan sastra Indonesia (semantik, pragmatik dasar, kajian novel), menulis karya tulis ilmiah lengkap, serta mempublikasikan esai/opini berkarakter.',
    elements: [
      { name: 'Menyimak Kritis', description: 'Mengevaluasi informasi dari seminar, siniar ilmiah, dan orasi budaya dengan sikap kritis dan terbuka.', essentialMaterials: ['Analisis Orasi Budaya & Seminar Ilmiah'] },
      { name: 'Membaca dan Memirsa', description: 'Menelaah teks ilmiah akademik, novel sastra dunia/Nusantara, dan dinamika kebahasaan kontemporer.', essentialMaterials: ['Kajian Novel Sastra & Semantik-Pragmatik Bahasa'] },
      { name: 'Berbicara dan Mempresentasikan', description: 'Mempertahankan gagasan dalam seminar karya tulis ilmiah serta menyajikan esai lisan secara persuasif.', essentialMaterials: ['Sidang Presentasi Karya Tulis Ilmiah (KTI)'] },
      { name: 'Menulis Akademik & Kreatif', description: 'Menyusun Karya Tulis Ilmiah utuh, menulis esai budaya/sastra, serta menyunting naskah siap terbit.', essentialMaterials: ['Penyusunan KTI Utuh & Esai Kritis Publikasi'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Dinamika Kebahasaan (Semantik, Perubahan Makna & Pragmatik Santun)', lingkupMateri: 'Pergeseran Makna Kata (Generalisasi, Spesialisasi, Ameliorasi, Peyorasi), Implikatur Bahasa, dan Kesantunan Media Sosial', elementName: 'Membaca dan Memirsa', tpName: 'Menganalisis perubahan makna dan konteks pragmatik tuturan dalam wacana media massa serta digital.' },
      { babTitle: 'Bab 2: Apresiasi Novel Indonesia & Sastra Dunia dalam Konteks Sejarah', lingkupMateri: 'Unsur Sosial-Historis dalam Novel Angkatan Balai Pustaka hingga Kontemporer dan Penulisan Esai Sastra', elementName: 'Menulis Akademik & Kreatif', tpName: 'Menulis esai apresiasi sastra yang mengaitkan tema novel dengan realitas sosial zamannya.' },
      { babTitle: 'Bab 3: Evaluasi Seminar Ilmiah & Pidato Kebudayaan', lingkupMateri: 'Teknik Menyimak Kritis Paparan Narasumber, Merumuskan Pertanyaan Analitis, dan Sintesis Informasi Lintas Pembicara', elementName: 'Menyimak Kritis', tpName: 'Menyintesis gagasan utama dan mengevaluasi ketajaman argumen dalam forum seminar atau pidato budaya.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Penyusunan Karya Tulis Ilmiah (KTI) Bidang Bahasa/Sastra/Sosial', lingkupMateri: 'Bab I Pendahuluan, Kajian Pustaka, Metode Pengumpulan Data Sederhana, Pembahasan, dan Simpulan Akademik', elementName: 'Menulis Akademik & Kreatif', tpName: 'Menulis karya tulis ilmiah utuh berbasis kajian pustaka atau penelitian lapangan bahasa-sastra.' },
      { babTitle: 'Bab 5: Penyuntingan Bahasa Baku (EYD V) & Publikasi Antologi Esai', lingkupMateri: 'Penyuntingan Kalimat Efektif, Diksi Akademik, Ejaan, dan Desain Tata Letak Jurnal/Antologi Kelas', elementName: 'Menulis Akademik & Kreatif', tpName: 'Menyunting naskah karya tulis dan esai teman sejawat sesuai kaidah EYD V dan tata bahasa baku.' },
      { babTitle: 'Bab 6: Seminar Karya Tulis Ilmiah & Uji Pertahanan Argumen Akademik', lingkupMateri: 'Presentasi Visual Efektif, Menjawab Pertanyaan Penguji Secara Logis-Santun, dan Refleksi Literasi Akhir SMA', elementName: 'Berbicara dan Mempresentasikan', tpName: 'Mempresentasikan dan mempertahankan hasil karya tulis ilmiah dalam forum seminar kelas.' },
    ],
  },

  // =========================================================
  // BAHASA INGGRIS TINGKAT LANJUT (SMA FASE F KELAS 11 & 12)
  // =========================================================
  {
    subject: 'Bahasa Inggris Tingkat Lanjut', level: 'SMA', grade: 11, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Menguasai pemahaman dan produksi teks naratif sastra, eksposisi analitis, hortatory exposition, dan teks multimodal tingkat lanjut (CEFR B2 awal) dengan struktur kompleks.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Berinteraksi secara fasih dan spontan dalam diskusi kritis, debat akademik, dan presentasi analitis berbahasa Inggris.', essentialMaterials: ['Academic Debate & Critical Discussion (B1+/B2)'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Menganalisis sudut pandang penulis, makna tersirat, dan argumen kompleks pada teks narasi serta eksposisi analitis-hortatori.', essentialMaterials: ['Literary Narrative Texts (Legend/Short Story)', 'Analytical & Hortatory Exposition Texts'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menghasilkan teks narasi kreatif, esai argumentatif analitis, dan artikel opini multimodal berkoherensi tinggi.', essentialMaterials: ['Essay Writing: Analytical & Hortatory Exposition'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Literary Narrative Texts (Folklore, Myths & Modern Short Stories)', lingkupMateri: 'Plot Twist, Characterization, Direct-Indirect Speech, Past Perfect Tense, dan Pesan Budaya Cerita Naratif', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Menganalisis alur, penokohan, dan makna tersirat teks naratif sastra kompleks serta menulis variasi ceritanya.' },
      { babTitle: 'Bab 2: Analytical Exposition Texts (Persuading with Data & Evidence)', lingkupMateri: 'Thesis-Arguments-Reiteration, Relational Processes, Internal Conjunctions, dan Esai Isu Lingkungan/Teknologi', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menulis esai analytical exposition yang terstruktur dengan bukti logis dan bahasa akademik tepat.' },
      { babTitle: 'Bab 3: Active Participation in Academic Discussions & Seminars', lingkupMateri: 'Expressing Stance, Polite Interruption, Clarifying Ideas, dan Summarizing Multiple Perspectives', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Berpartisipasi aktif dalam diskusi akademik membahas isu global dengan kefasihan yang baik.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Hortatory Exposition Texts (Recommending Actions on Social Issues)', lingkupMateri: 'Thesis-Arguments-Recommendation, Modal Verbs of Obligation, Passive Voice, dan Kampanye Digital Bahasa Inggris', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Memproduksi teks hortatory exposition tertulis dan multimodal yang menawarkan rekomendasi solusi konkret.' },
      { babTitle: 'Bab 5: Critical Reading of Media News & Opinion Editorials', lingkupMateri: 'Membedakan Fakta dan Opini Media Internasional, Bias Pemberitaan, dan Tone Penulis', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Mengevaluasi kredibilitas sumber, fakta, dan opini dalam artikel editorial berbahasa Inggris.' },
      { babTitle: 'Bab 6: Classroom Parliamentary Debate & Persuasive Presentations', lingkupMateri: 'Building Case Definitions, Rebuttal Techniques, Signposting Phrases, dan Speech Delivery Berbahasa Inggris', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Menyajikan argumen persuasif dan sanggahan terstruktur dalam simulasi debat berbahasa Inggris.' },
    ],
  },
  {
    subject: 'Bahasa Inggris Tingkat Lanjut', level: 'SMA', grade: 12, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menguasai teks diskusi (pro-kontra berimbang), ulasan kritis (review text), teks esai akademis tingkat lanjut (CEFR B2), serta sintesis riset dan presentasi seminar berbahasa Inggris.',
    elements: [
      { name: 'Menyimak - Berbicara (Listening - Speaking)', description: 'Menyampaikan seminar presentasi proyek, wawancara profesional/beasiswa, dan diskusi panel berbahasa Inggris.', essentialMaterials: ['Academic Seminar & Interview Readiness'] },
      { name: 'Membaca - Memirsa (Reading - Viewing)', description: 'Mengevaluasi argumen pro-kontra dalam teks discussion serta membaca teks ulasan karya sastra, film, dan jurnal populer.', essentialMaterials: ['Discussion Texts (Balanced Arguments)', 'Critical Review Texts (Books/Films/Tech)'] },
      { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: 'Menulis esai discussion berimbang, review kritis, dan makalah/esai aplikasi akademik internasional (Statement of Purpose).', essentialMaterials: ['Balanced Discussion Essays & Academic Portfolio'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Discussion Texts (Exploring Multi-Perspective Controversial Issues)', lingkupMateri: 'Issue-Arguments For-Arguments Against-Conclusion/Recommendation, Contrastive Conjunctions, dan Esai Pro-Kontra', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Menganalisis berbagai sudut pandang secara berimbang dalam teks discussion tentang isu etika teknologi atau global.' },
      { babTitle: 'Bab 2: Writing Balanced Discussion Essays & Synthesizing Sources', lingkupMateri: 'Paraphrasing Sources, Synthesizing Evidence, Nominalization, dan Hedging dalam Penulisan Akademik Bahasa Inggris', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menulis esai discussion akademis menggunakan teknik parafrase, nominalisasi, dan hedging secara tepat.' },
      { babTitle: 'Bab 3: Critical Listening of Academic Lectures, Podcasts & Panel Talks', lingkupMateri: 'Cornell Note-Taking, Mengidentifikasi Ide Implisit Pembicara, dan Mengajukan Pertanyaan Kritis', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Memahami inti paparan ceramah ilmiah atau podcast berbahasa Inggris dan meresponsnya secara kritis.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Review Texts (Evaluating Literary Works, Films & Digital Products)', lingkupMateri: 'Orientation-Interpretative Recount-Evaluation-Evaluative Summations, Evaluative Adjectives & Idioms', elementName: 'Membaca - Memirsa (Reading - Viewing)', tpName: 'Menulis teks review mendalam terhadap novel, film dokumenter, atau produk inovasi digital dalam bahasa Inggris.' },
      { babTitle: 'Bab 5: Academic Writing Portfolio (Personal Statement & Research Abstract)', lingkupMateri: 'Struktur Personal Statement untuk Studi Lanjut/Beasiswa dan Penulisan Abstrak Riset Siswa', elementName: 'Menulis - Mempresentasikan (Writing - Presenting)', tpName: 'Menghasilkan personal statement dan abstrak penelitian berbahasa Inggris yang koheren dan profesional.' },
      { babTitle: 'Bab 6: Global Youth Forum Simulation & Seminar Presentation', lingkupMateri: 'Menyajikan Presentasi Riset Kecil/Proyek Akhir dengan Sesi Tanya Jawab Spontan Berbahasa Inggris', elementName: 'Menyimak - Berbicara (Listening - Speaking)', tpName: 'Mempresentasikan proyek atau makalah singkat dalam simulasi forum ilmiah berbahasa Inggris secara percaya diri.' },
    ],
  },

  // =========================================================
  // ANTROPOLOGI (SMA FASE F KELAS 11 & 12)
  // =========================================================
  {
    subject: 'Antropologi', level: 'SMA', grade: 11, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Memahami konsep dasar antropologi (ragawi, arkeologi, linguistik, sosial-budaya), hakikat kebudayaan dan wujudnya, etnografi dasar, serta pranata dan keragaman budaya Indonesia.',
    elements: [
      { name: 'Pemahaman Konsep Antropologi', description: 'Memahami ruang lingkup antropologi, hakikat kebudayaan, sistem religi, kekerabatan, bahasa, serta relasi budaya lokal dan global.', essentialMaterials: ['Ruang Lingkup & Cabang Ilmu Antropologi', 'Wujud, Unsur & Dinamika Kebudayaan', 'Kekerabatan, Bahasa & Sistem Kepercayaan Nusantara'] },
      { name: 'Keterampilan Proses Etnografi', description: 'Melakukan pengamatan terlibat (participant observation), wawancara mendalam etnografis, dan menulis laporan etnografi sederhana.', essentialMaterials: ['Metode Observasi Terlibat & Catatan Lapangan', 'Penulisan Etnografi Mikro Komunitas Sekitar'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Pengantar Antropologi, Cabang Ilmu & Perspektif Holistik-Relativisme Budaya', lingkupMateri: 'Antropologi Fisik/Biologis, Arkeologi, Etnolinguistik, Antropologi Sosial-Budaya, Etik vs Emik, dan Anti-Etnosentrisme', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Menjelaskan ruang lingkup cabang antropologi serta menggunakan perspektif relativisme budaya dalam memandang keragaman.' },
      { babTitle: 'Bab 2: Hakikat Kebudayaan (Wujud, Unsur Universal & Nilai Adat)', lingkupMateri: 'Wujud Sistem Gagasan, Aktivitas Sosial, Artefak; Tujuh Unsur Kebudayaan Universal Koentjaraningrat; dan Pranata Budaya', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Menganalisis wujud dan unsur-unsur kebudayaan dalam kehidupan masyarakat lokal maupun nasional.' },
      { babTitle: 'Bab 3: Metode Penelitian Etnografi Dasar (Observasi Terlibat & Wawancara Mendalam)', lingkupMateri: 'Pemilihan Informan Kunci, Teknik Fieldnotes, Etika Penelitian Etnografis, dan Triangulasi Budaya', elementName: 'Keterampilan Proses Etnografi', tpName: 'Merancang instrumen observasi terlibat dan wawancara etnografis terhadap tradisi masyarakat setempat.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Sistem Kekerabatan, Perkawinan Adat & Organisasi Sosial Nusantara', lingkupMateri: 'Garis Keturunan Patrilineal, Matrilineal (Minangkabau), Bilateral; Sistem Marga/Clan, dan Solidaritas Adat', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Membandingkan sistem kekerabatan serta organisasi sosial adat di berbagai wilayah kepulauan Indonesia.' },
      { babTitle: 'Bab 5: Bahasa, Tradisi Lisan & Sistem Pengetahuan Lokal Masyarakat Adat', lingkupMateri: 'Hubungan Bahasa dan Cara Pandang Budaya (Etnolinguistik), Mantra/Tambo/Folklore, dan Etnoekologi Nusantara', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Menganalisis peran bahasa daerah dan tradisi lisan dalam mewariskan sistem pengetahuan ekologi lokal.' },
      { babTitle: 'Bab 6: Penyusunan Laporan Etnografi Mikro & Pameran Budaya Kelas XI', lingkupMateri: 'Menulis Etnografi Singkat Subkultur/Komunitas Lokal (Pasar Tradisional, Nelayan, Sanggar Seni) Berdasarkan Data Lapangan', elementName: 'Keterampilan Proses Etnografi', tpName: 'Menyusun dan mempresentasikan laporan etnografi mikro berdasarkan hasil pengamatan lapangan yang empatik.' },
    ],
  },
  {
    subject: 'Antropologi', level: 'SMA', grade: 12, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menganalisis dinamika perubahan budaya (akulturasi, asimilasi, difusi, inovasi), kesetaraan budaya di era globalisasi dan ruang digital, kearifan lokal untuk pembangunan berkelanjutan, serta proyek etnografi lanjut.',
    elements: [
      { name: 'Pemahaman Konsep Antropologi', description: 'Menganalisis proses perubahan kebudayaan, masyarakat multikultural, antropologi digital, serta hak-hak masyarakat adat.', essentialMaterials: ['Perubahan Budaya: Difusi, Akulturasi, Asimilasi', 'Masyarakat Multikultural & Antropologi Digital', 'Masyarakat Adat, Ekologi & Pembangunan Berkelanjutan'] },
      { name: 'Keterampilan Proses Etnografi', description: 'Merancang kajian etnografi terapan atau etnografi digital (netnografi) untuk menawarkan solusi pelestarian budaya dan kerukunan sosial.', essentialMaterials: ['Proyek Netnografi & Kajian Budaya Terapan', 'Advokasi Pelestarian Budaya & Dialog Lintas Budaya'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Dinamika Perubahan Kebudayaan (Difusi, Akulturasi, Asimilasi & Inovasi)', lingkupMateri: 'Faktor Internal-Eksternal Perubahan Budaya, Resistensi Budaya, Sinkretisme, dan Contoh Nyata Akulturasi Nusantara', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Menganalisis proses difusi, akulturasi, dan asimilasi dalam membentuk corak budaya masyarakat Indonesia.' },
      { babTitle: 'Bab 2: Multikulturalisme, Prasangka Sosial & Integrasi Bangsa Indonesia', lingkupMateri: 'Mengatasi Stereotip, Etnosentrisme, Diskriminasi, serta Penguatan Modal Sosial dan Dialog Antarbudaya', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Merumuskan strategi penguatan toleransi dan penghargaan atas kesetaraan budaya dalam masyarakat multikultural.' },
      { babTitle: 'Bab 3: Antropologi Digital (Netnografi) & Identitas Budaya di Ruang Siber', lingkupMateri: 'Komunitas Virtual, Subkultur Digital Generasi Muda, Komodifikasi Budaya, dan Teknik Pengumpulan Data Netnografi', elementName: 'Keterampilan Proses Etnografi', tpName: 'Menerapkan metode netnografi untuk mengamati pembentukan identitas serta dinamika budaya di media digital.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Kearifan Lokal Masyarakat Adat dalam Pengelolaan Sumber Daya Alam', lingkupMateri: 'Studi Kasus Subak Bali, Sasi Maluku-Papua, Hutan Larangan Adat, dan Perlindungan Masyarakat Hukum Adat', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Mengevaluasi kontribusi kearifan lokal masyarakat adat bagi pelestarian lingkungan dan keadilan sosial.' },
      { babTitle: 'Bab 5: Globalisasi, Industri Budaya & Strategi Revitalisasi Budaya Lokal', lingkupMateri: 'Glokalisasi (Global-Lokal), Pelestarian Warisan Budaya Takbenda (UNESCO), dan Peran Pemuda dalam Kebudayaan', elementName: 'Pemahaman Konsep Antropologi', tpName: 'Menganalisis tantangan globalisasi terhadap warisan budaya takbenda dan merancang upaya revitalisasinya.' },
      { babTitle: 'Bab 6: Seminar Proyek Etnografi / Netnografi Akhir Jenjang SMA', lingkupMateri: 'Penulisan Karya Etnografi Lanjut atau Etnografi Visual (Film Dokumenter Pendek Budaya) dan Forum Diseminasi', elementName: 'Keterampilan Proses Etnografi', tpName: 'Menghasilkan dan mempresentasikan proyek etnografi terapan atau film dokumenter budaya secara akademis.' },
    ],
  },

  // =========================================================
  // SEJARAH TINGKAT LANJUT (SMA FASE F KELAS 11 & 12)
  // =========================================================
  {
    subject: 'Sejarah Tingkat Lanjut', level: 'SMA', grade: 11, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 11): Menganalisis peradaban besar dunia kuno, pemikiran revolusioner dunia (Renaisans, Aufklärung, Revolusi Industri-Prancis-Amerika), perang dunia, serta keterkaitan sejarah global dengan Asia dan Indonesia.',
    elements: [
      { name: 'Keterampilan Konsep Sejarah Lanjut', description: 'Menganalisis peradaban kuno dunia, pemikiran modern, imperialisme global, serta perang dunia I dan II dalam perspektif diakronis-sinkronis.', essentialMaterials: ['Peradaban Kuno Asia-Afrika-Eropa-Amerika', 'Renaisans, Merkantilisme & Revolusi Dunia', 'Perang Dunia I, II & Dekolonisasi Asia-Afrika'] },
      { name: 'Keterampilan Proses Sejarah Lanjut', description: 'Melaksanakan langkah penelitian sejarah kritis (heuristik, verifikasi, interpretasi, historiografi) terhadap sumber primer dan sekunder.', essentialMaterials: ['Metodologi Riset Sejarah & Kritik Sumber', 'Historiografi Sejarah Global-Nasional'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Peradaban Besar Dunia Kuno (Mesopotamia, Mesir, India, Tiongkok, Yunani-Romawi, Amerika)', lingkupMateri: 'Sistem Pemerintahan, Ilmu Pengetahuan, Teknologi Irigasi-Arsitektur, dan Warisan Peradaban Kuno Bagi Dunia Modern', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis keterkaitan pencapaian peradaban-peradaban besar dunia kuno dengan kehidupan masa kini.' },
      { babTitle: 'Bab 2: Pemikiran & Peristiwa Penting di Eropa (Abad Pertengahan, Renaisans, Reformasi, Aufklärung)', lingkupMateri: 'Humanisme Renaisans, Revolusi Ilmiah, Aufklärung (Abad Pencerahan), Merkantilisme, dan Kapitalisme Awal', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis dampak pemikiran Renaisans, Aufklärung, dan Merkantilisme terhadap tatanan dunia modern.' },
      { babTitle: 'Bab 3: Revolusi-Revolusi Besar Dunia (Amerika, Prancis, Tiongkok, Rusia) & Pengaruhnya', lingkupMateri: 'Gagasan HAM, Demokrasi, Nasionalisme, Sosialisme, serta Gema Revolusi Dunia terhadap Pergerakan Nasional Indonesia', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Mengevaluasi pengaruh revolusi-revolusi besar dunia terhadap lahirnya kesadaran hak asasi dan nasionalisme Asia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Revolusi Industri 1.0–4.0, Imperialisme Modern & Pergeseran Ekonomi Global', lingkupMateri: 'Mekanisasi Industri Inggris, Ekspansi Kolonialisme-Imperialisme di Asia-Afrika, dan Perubahan Sosial-Ekonomi Masyarakat Jajahan', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis keterkaitan antara Revolusi Industri, imperialisme modern, dan perubahan struktur ekonomi-sosial global.' },
      { babTitle: 'Bab 5: Perang Dunia I, Perang Dunia II & Lahirnya Tatanan Dunia Baru (LBB–PBB)', lingkupMateri: 'Latar Belakang Aliansi Eropa, Krisis Malaise 1929, Fasisme, Dampak Perang Dunia II di Asia-Pasifik, dan Kemerdekaan Bangsa-Bangsa', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis sebab-akibat Perang Dunia I dan II serta momentumnya bagi dekolonisasi bangsa Asia-Afrika.' },
      { babTitle: 'Bab 6: Praktik Heuristik, Kritik Sumber & Penulisan Historiografi Sederhana', lingkupMateri: 'Mengakses Arsip Digital Nasional/Lokal, Melakukan Kritik Ekstern-Intern Sumber, dan Menulis Artikel Sejarah Kritis', elementName: 'Keterampilan Proses Sejarah Lanjut', tpName: 'Melaksanakan langkah heuristik dan kritik sumber dalam menyusun tulisan sejarah analitis.' },
    ],
  },
  {
    subject: 'Sejarah Tingkat Lanjut', level: 'SMA', grade: 12, jpPerWeek: 5,
    cpSummary: 'BSKAP 046/2025 Fase F (Kelas 12): Menganalisis dinamika sejarah kontemporer dunia (Perang Dingin, KAA/GNB, Organisasi Regional-Global, Runtuhnya Uni Soviet, Konflik Timur Tengah) dan posisi strategis Indonesia.',
    elements: [
      { name: 'Keterampilan Konsep Sejarah Lanjut', description: 'Menganalisis perang dingin, gerakan non-blok, geopolitik Asia-Timur Tengah-Eropa pasca-1945, hingga era globalisasi abad ke-21.', essentialMaterials: ['Perang Dingin & Gerakan Non-Blok (KAA 1955)', 'Dinamika Geopolitik Dunia (Eropa Timur, Asia Timur, Timur Tengah)', 'Organisasi Regional-Global & Era Reformasi-Digital'] },
      { name: 'Keterampilan Proses Sejarah Lanjut', description: 'Melakukan penelitian sejarah komparatif-kritis terkait peristiwa kontemporer serta menghasilkan karya historiografi dan seminar sejarah.', essentialMaterials: ['Riset Sejarah Lisan & Kajian Arsip Kontemporer', 'Seminar Historiografi Proyek Akhir SMA'] },
    ],
    sem1: [
      { babTitle: 'Bab 1: Indonesia di Tengah Respons Dunia Terhadap Proklamasi & Geopolitik 1945–1955', lingkupMateri: 'Diplomasi Pengakuan Kedaulatan RI (Mesir, India, Australia, Liga Arab, PBB) dan Peran Indonesia dalam Perdamaian Dunia', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Mengevaluasi strategi diplomasi Indonesia meraih dukungan internasional serta solidaritas bangsa Asia-Afrika.' },
      { babTitle: 'Bab 2: Perang Dingin (Blok Barat vs Blok Timur) & Gerakan Non-Blok (KAA Bandung 1955)', lingkupMateri: 'Persaingan Ideologi, Perlombaan Antariksa-Nuklir, Perang Proxy Asia, serta Peran Indonesia Memprakarsai KAA dan GNB', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis dinamika Perang Dingin dan posisi politik luar negeri bebas aktif Indonesia melalui KAA dan GNB.' },
      { babTitle: 'Bab 3: Organisasi Kerja Sama Regional dan Global (ASEAN, OKI, APEC, WTO, PBB)', lingkupMateri: 'Latar Sejarah ASEAN 1967, ZOPFAN, Peran Strategis Indonesia di ASEAN dan PBB (Pasukan Garuda), serta Tantangan Ekonomi Global', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis perkembangan organisasi regional-global dan kontribusi Indonesia menjaga stabilitas kawasan.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Transformasi Dunia Kontemporer (Glasnost-Perestroika, Jerman Bersatu & Afrika Selatan)', lingkupMateri: 'Runtuhnya Uni Soviet 1991, Berakhirnya Apartheid Afrika Selatan, Dinamika Tiongkok Modern, dan Konflik Timur Tengah', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis peristiwa-peristiwa transformatif akhir abad ke-20 yang mengubah peta geopolitik dunia.' },
      { babTitle: 'Bab 5: Revolusi Teknologi Abad ke-21 & Sejarah Masyarakat Digital Indonesia', lingkupMateri: 'Perkembangan Teknologi Informasi-Komunikasi, Reformasi Politik-Ekonomi, dan Tantangan Demokrasi Digital Kontemporer', elementName: 'Keterampilan Konsep Sejarah Lanjut', tpName: 'Menganalisis keterkaitan perubahan teknologi informasi abad ke-21 dengan dinamika sosial-politik Indonesia modern.' },
      { babTitle: 'Bab 6: Riset Sejarah Lisan / Lokal & Seminar Historiografi Tugas Akhir', lingkupMateri: 'Wawancara Sejarah Lisan Pelaku/Saksi Sejarah Lokal, Kritik Sumber Lisan, dan Publikasi Esai Sejarah Lanjut', elementName: 'Keterampilan Proses Sejarah Lanjut', tpName: 'Menyelesaikan penelitian sejarah lisan atau studi arsip lokal serta mempresentasikannya dalam seminar kelas.' },
    ],
  },
];

export const OFFICIAL_BSKAP_SMA_ELECTIVES_SD_PRESETS: SubjectPreset[] = SPECS.map((s) => {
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
      competencies: ['Menganalisis konsep dan wacana esensial', 'Menyelesaikan persoalan serta menyintesis bukti'],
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
      assessmentStrategy: 'Asesmen Formatif, Uji Pemahaman Konsep & Analisis Tugas',
      deepLearningMethod: `Mindful & Meaningful: Menggali ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} berbasis data dan realitas.`,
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
      assessmentStrategy: 'Asesmen Sumatif, Proyek Penelitian/Esai & Presentasi',
      deepLearningMethod: `Meaningful & Joyful: Menyajikan sintesis ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} secara komunikatif.`,
    })),
  };
});
