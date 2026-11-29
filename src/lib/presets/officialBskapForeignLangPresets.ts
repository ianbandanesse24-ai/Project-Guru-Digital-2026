import { SchoolLevel } from '../../types';
import { SubjectPreset } from './smaPresets';
import { resolvePhaseByLevelAndGrade } from '../curriculumLevels';

interface ChapterSpec {
  babTitle: string;
  lingkupMateri: string;
  elementName: string;
  tpName: string;
}

interface LangSpec {
  subject: string;
  grade: 11 | 12;
  cpSummary: string;
  elements: Array<{ name: string; description: string; essentialMaterials: string[] }>;
  sem1: ChapterSpec[];
  sem2: ChapterSpec[];
}

function makeLangElements(lang: string, m1: string, m2: string, m3: string, m4: string) {
  return [
    { name: 'Menyimak', description: `Memahami gagasan pokok dan informasi rinci dari wacana lisan ${lang} bertema keseharian dan budaya.`, essentialMaterials: [m1] },
    { name: 'Berbicara', description: `Mengungkapkan ide, perasaan, dan melakukan transaksi komunikasi lisan ${lang} secara santun.`, essentialMaterials: [m2] },
    { name: 'Membaca', description: `Membaca teks deskriptif, naratif, dan prosedural ${lang} dengan pelafalan dan pemahaman kosakata tepat.`, essentialMaterials: [m3] },
    { name: 'Menulis', description: `Menulis teks sederhana hingga kompleks dalam aksara dan tata bahasa ${lang} yang benar.`, essentialMaterials: [m4] },
  ];
}

const FOREIGN_LANG_SPECS: LangSpec[] = [
  // BAHASA ARAB (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Arab', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Arab Fase F (Kelas 11): Memahami dan memproduksi tuturan serta teks Arab berharakat tentang identitas diri (At-Ta’aruf), kehidupan keluarga, aktivitas sekolah, makanan sehat, dan perjalanan wisata.',
    elements: makeLangElements('Bahasa Arab', 'At-Ta’aruf, Al-Usrah & Al-Madrasah', 'Hiwar Kehidupan Harian & Sekolah', 'Qira’ah Al-Maktabah, At-Ta’am & Al-Amakin', 'Insya’ Jumal Ismiyah, Fi’liyah & Idhafah'),
    sem1: [
      { babTitle: 'Bab 1: At-Ta’aruf wa Al-Usrah (Perkenalan & Keluarga)', lingkupMateri: 'Dhamir Munfashil, Isim Isyarah, Adawatul Istifham, serta Kosakata Identitas dan Anggota Keluarga', elementName: 'Berbicara', tpName: 'Memperkenalkan diri dan anggota keluarga menggunakan struktur jumlah ismiyah bahasa Arab yang tepat.' },
      { babTitle: 'Bab 2: Al-Madrasah wa Al-Adawat Al-Madrasiyah (Kehidupan Sekolah)', lingkupMateri: 'Mubtada-Khabar, Harf Jar, Jadwal Pelajaran, dan Percakapan Kegiatan di Lingkungan Sekolah', elementName: 'Menyimak', tpName: 'Memahami dialog lisan mengenai fasilitas sekolah, jadwal belajar, dan aktivitas siswa.' },
      { babTitle: 'Bab 3: Al-Hiwayah wa Al-Yaumiyat (Hobi & Aktivitas Sehari-hari)', lingkupMateri: 'Fi’il Mudhari’ (Kata Kerja Sekarang), Keterangan Waktu Jam (As-Sa’ah), dan Hobi Pelajar', elementName: 'Membaca', tpName: 'Membaca teks Arab mengenai kegiatan harian dan hobi dengan pelafalan makhraj serta harakat benar.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Ath-Tha’am wa Asy-Syarab (Makanan & Minuman Halal Bergizi)', lingkupMateri: 'Fi’il Amr Sederhana, Adad Ma’dud Dasar (1–20), serta Dialog Memesan Makanan dan Belanja', elementName: 'Berbicara', tpName: 'Melakukan percakapan transaksi sederhana memesan makanan sehat di kantin atau pasar.' },
      { babTitle: 'Bab 5: Al-Rihlah wa As-Siyahah (Perjalanan & Wisata Edukasi)', lingkupMateri: 'Fi’il Madhi (Kata Kerja Lampau), Zharaf Makan-Zaman, dan Cerita Pengalaman Kunjungan Wisata', elementName: 'Menulis', tpName: 'Menulis paragraf pendek berbahasa Arab tentang pengalaman perjalanan wisata menggunakan fi’il madhi.' },
      { babTitle: 'Bab 6: Ash-Shihhah wa An-Nadhafah (Kesehatan & Kebersihan Lingkungan)', lingkupMateri: 'Na’at Man’ut, Idhafah, Kosakata Kesehatan Remaja, dan Pembuatan Poster Kampanye Bersih Bahasa Arab', elementName: 'Menulis', tpName: 'Menyusun teks instruksi menjaga kebersihan dan kesehatan dalam bahasa Arab secara komunikatif.' },
    ],
  },
  {
    subject: 'Bahasa Arab', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Arab Fase F (Kelas 12): Menguasai wacana bahasa Arab mengenai cita-cita profesi, teknologi informasi, lingkungan hidup, tokoh cendekiawan Islam klasik, serta komunikasi formal-kultural Arab.',
    elements: makeLangElements('Bahasa Arab', 'Wacana Profesi, Teknologi & Lingkungan', 'Presentasi Lisan & Wawancara Bahasa Arab', 'Teks Biografi Ilmuwan & Artikel Populer Arab', 'Karangan Deskriptif-Argumentatif & Surat Resmi'),
    sem1: [
      { babTitle: 'Bab 1: Al-Mihan wa Al-Mustaqbal (Cita-Cita, Profesi & Pendidikan Tinggi)', lingkupMateri: 'Mashdar Shorih, An + Fi’il Mudhari’ Manshub, Kosakata Profesi Modern, dan Wawancara Rencana Kuliah', elementName: 'Berbicara', tpName: 'Mempresentasikan rencana studi lanjut dan cita-cita profesi menggunakan struktur kalimat tujuan (li/kay/an).' },
      { babTitle: 'Bab 2: At-Tiknulujiya wa Al-Ittishalat (Teknologi Informasi & Etika Digital)', lingkupMateri: 'Kana wa Akhawatuha, Inna wa Akhawatuha, serta Artikel Berbahasa Arab Tentang Media Sosial Bijak', elementName: 'Membaca', tpName: 'Menganalisis informasi rinci dari teks eksposisi berbahasa Arab tentang dampak positif-negatif teknologi.' },
      { babTitle: 'Bab 3: Al-Bi’ah wa At-Tanmiyah Al-Mustadamah (Lingkungan Berkelanjutan)', lingkupMateri: 'Jumlah Fi’liyah Kompleks, Fi’il Nahyi, dan Dialog Pelestarian Alam di Komunitas Sekolah', elementName: 'Menyimak', tpName: 'Menyimpulkan isi paparan lisan berbahasa Arab bertema konservasi alam dan daur ulang.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Al-Ulama Al-Muslimun wa Al-Hadharah (Biografi Ilmuwan & Sejarah)', lingkupMateri: 'Membaca Teks Biografi Ibnu Sina/Al-Khawarizmi, Kalimat Majhul Dasar (Pasif), dan Nilai Semangat Keilmuan', elementName: 'Membaca', tpName: 'Membaca teks biografi tokoh cendekiawan dalam bahasa Arab serta meneladani etos keilmuannya.' },
      { babTitle: 'Bab 5: Ats-Tsaqafah Al-Arabiyah wa Al-Indunisiyah (Dialog Lintas Budaya)', lingkupMateri: 'Isim Tafdhil (Perbandingan), Ungkapan Idiomatik Santun Arab, dan Surat Elektronik Perkenalan Budaya', elementName: 'Menulis', tpName: 'Menulis surat pribadi atau esai deskriptif perbandingan budaya Indonesia dan dunia Arab.' },
      { babTitle: 'Bab 6: Proyek Portofolio Komunikatif & Muhadatsah Akhir Jenjang SMA', lingkupMateri: 'Penyusunan Booklet/Video Profil Sekolah Dwibahasa Arab-Indonesia dan Simulasi Percakapan Terpadu', elementName: 'Berbicara', tpName: 'Menyajikan presentasi proyek akhir berbahasa Arab dengan kefasihan, tata bahasa, dan adab yang baik.' },
    ],
  },

  // BAHASA JEPANG (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Jepang', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Jepang Fase F (Kelas 11): Menguasai huruf Hiragana, Katakana, serta Kanji dasar (N5 awal), interaksi salam (Aisatsu), identitas diri (Jikoshoukai), sekolah, waktu, aktivitas harian, dan kegemaran.',
    elements: makeLangElements('Bahasa Jepang', 'Hiragana-Katakana & Pola Kalimat Dasar N5', 'Aisatsu, Jikoshoukai & Dialog Sekolah', 'Membaca Teks Pendek Hiragana-Katakana & Kanji Dasar', 'Menulis Kartu Profil, Jadwal & Kalimat Partikel Dasar'),
    sem1: [
      { babTitle: 'Bab 1: Huruf Hiragana, Katakana & Aisatsu (Salam Sopan Santun)', lingkupMateri: 'Penguasaan Lengkap 46 Hiragana + Dakuon/Handakuon/Youon serta Ungkapan Salam (Ohayou Gozaimasu, Arigatou, Sumimasen)', elementName: 'Menulis', tpName: 'Membaca dan menulis huruf Hiragana beserta tanda bunyinya serta mengucapkan salam sesuai situasi.' },
      { babTitle: 'Bab 2: Hajimemashite – Jikoshoukai (Memperkenalkan Diri & Asal)', lingkupMateri: 'Pola Kalimat [A wa B desu], Partikel [wa, no, ka], Angka 1–100, Usia, Kelas, dan Penulisan Nama Asing dalam Katakana', elementName: 'Berbicara', tpName: 'Memperkenalkan nama, asal sekolah, kelas, dan usia dalam bahasa Jepang dengan intonasi dan sikap santun.' },
      { babTitle: 'Bab 3: Gakkou no Seikatsu (Benda Kelas, Ruang Sekolah & Jadwal Pelajaran)', lingkupMateri: 'Kore/Sore/Are, Koko/Soko/Asoko, Kosakata Mata Pelajaran, Hari dalam Seminggu, dan Membaca Jam (~ji ~fun)', elementName: 'Menyimak', tpName: 'Menyimak dan menyebutkan letak ruang sekolah, kepemilikan benda, serta jadwal pelajaran dalam bahasa Jepang.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Kazoku to Tomodachi (Keluarga & Sifat Orang)', lingkupMateri: 'Sebutan Keluarga Sendiri (Chichi, Haha) vs Keluarga Orang Lain (Otousan, Okaasan), Kata Sifat -i dan -na', elementName: 'Membaca', tpName: 'Membaca dan menceritakan jumlah anggota keluarga, profesi, serta sifatnya menggunakan kata sifat dasar.' },
      { babTitle: 'Bab 5: Mainichi no Seikatsu (Kegiatan Sehari-hari & Partikel Kerja)', lingkupMateri: 'Kata Kerja Bentuk -masu / -masen / -mashita, Partikel [o, ni, de, e], dan Pola Ajakan [-mashou]', elementName: 'Berbicara', tpName: 'Menceritakan rutinitas harian dan mengajak teman melakukan kegiatan bersama dalam bahasa Jepang.' },
      { babTitle: 'Bab 6: Shumi to Dekiru Koto (Hobi, Kesukaan & Kemampuan)', lingkupMateri: 'Pola Kalimat [~ga suki desu], [~ga jouzu desu], [~koto ga dekimasu], dan Kanji Dasar (Angka, Hari, Sekolah)', elementName: 'Menulis', tpName: 'Menulis paragraf singkat tentang hobi dan kemampuan pribadi menggunakan huruf Kana dan Kanji dasar.' },
    ],
  },
  {
    subject: 'Bahasa Jepang', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Jepang Fase F (Kelas 12): Menguasai Kanji dasar lanjutan (setara JLPT N5), bentuk kata kerja -te/-tai/-ta koto ga arimasu, perbandingan kota-transportasi, makanan, dan budaya Jepang-Indonesia.',
    elements: makeLangElements('Bahasa Jepang', 'Wacana Lisan Perjalanan, Kuliner & Musim', 'Dialog Permintaan Izin, Saran & Cita-Cita', 'Membaca Artikel Pendek Jepang & 50+ Kanji Dasar', 'Menulis Pengalaman Wisata, Surat & Opini Sederhana'),
    sem1: [
      { babTitle: 'Bab 1: Machi to Koutsuu (Tata Kota, Arah Jalan & Transportasi)', lingkupMateri: 'Kata Benda Tempat Umum, Keberadaan [Imasu / Arimasu], Posisi (Ue/Shita/Tonari), dan Pola Arah Bentuk -te', elementName: 'Berbicara', tpName: 'Menanyakan dan menjelaskan lokasi fasilitas umum serta petunjuk jalan menggunakan bentuk -te.' },
      { babTitle: 'Bab 2: Tabemono to Shopping (Kuliner, Restoran & Belanja)', lingkupMateri: 'Pola Keinginan [-tai desu], Memesan di Restoran [~o kudasai], Kata Bantu Bilangan Benda, dan Perbandingan [~yori ~hou ga]', elementName: 'Menyimak', tpName: 'Melakukan percakapan transaksi belanja dan pemesanan makanan secara alami dan sopan.' },
      { babTitle: 'Bab 3: Kisetsu to Tenki (Empat Musim Jepang vs Iklim Tropis Indonesia)', lingkupMateri: 'Kosakata Haru-Natsu-Aki-Fuyu, Musim Hujan-Kemarau, Pola Sebab-Akibat [~kara], dan Perbandingan Budaya Musiman', elementName: 'Membaca', tpName: 'Membaca teks perbandingan iklim serta festival musiman di Jepang dan Indonesia.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Ryokou to Keiken (Pengalaman Wisata & Bentuk -ta koto ga arimasu)', lingkupMateri: 'Kata Kerja Bentuk Kamus & Bentuk -ta, Pola Pengalaman [~ta koto ga arimasu], dan Larangan/Izin [~te mo ii desu ka]', elementName: 'Menulis', tpName: 'Menulis catatan perjalanan wisata menggunakan pola pengalaman bahasa Jepang dan Kanji dasar.' },
      { babTitle: 'Bab 5: Kenkou to Shourai no Yume (Kesehatan & Rencana Masa Depan)', lingkupMateri: 'Keluhan Sakit, Memberi Saran [~ta hou ga ii desu], dan Mengungkapkan Rencana Kerja/Studi [~tsumori desu]', elementName: 'Berbicara', tpName: 'Memberikan saran kesehatan kepada teman serta mempresentasikan rencana masa depan setelah lulus SMA.' },
      { babTitle: 'Bab 6: Bunka Kouryuu (Pertukaran Budaya Jepang–Indonesia & Portofolio)', lingkupMateri: 'Etika Omotenashi vs Gotong Royong, Penulisan E-Mail/Blog Pertukaran Pelajar, dan Presentasi Proyek Budaya', elementName: 'Menulis', tpName: 'Menyajikan proyek kolaboratif pertukaran budaya Indonesia–Jepang dalam bentuk poster dan presentasi lisan.' },
    ],
  },

  // BAHASA JERMAN (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Jerman', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Jerman Fase F (Kelas 11): Mencapai kompetensi komunikatif awal setara Goethe-Zertifikat A1 mengenai perkenalan (Kennenlernen), sekolah, keluarga, makanan-minuman, tempat tinggal, dan kegiatan harian.',
    elements: makeLangElements('Bahasa Jerman', 'Hörverstehen Dialog Perkenalan, Jam & Sekolah', 'Sprechen Kennenlernen, Hobbys & Einkaufen', 'Leseverstehen E-Mail Pendek, Jadwal & Menu Jerman', 'Schreiben Kalimat Deklaratif-Interogatif & Profil Diri'),
    sem1: [
      { babTitle: 'Bab 1: Kennenlernen & Begrüßung (Perkenalan, Angka & Pelafalan)', lingkupMateri: 'Sapaan Resmi-Santai (Sie vs du), Konjugasi Verba Reguler (heißen, wohnen, kommen) & sein, Alfabet, dan Angka 1–1000', elementName: 'Berbicara', tpName: 'Memperkenalkan diri dan teman serta menggunakan sapaan formal maupun informal secara tepat.' },
      { babTitle: 'Bab 2: Schulleben & Stundenplan (Kehidupan Sekolah & Jadwal Pelajaran)', lingkupMateri: 'Artikel Definit-Indefinit (der/die/das, ein/eine), Jam Resmi-Sehari-hari, Hari, Mata Pelajaran, dan Verba Trennbar Dasar', elementName: 'Menyimak', tpName: 'Memahami jadwal pelajaran, perlengkapan sekolah, dan percakapan aktivitas kelas dalam bahasa Jerman.' },
      { babTitle: 'Bab 3: Familie, Wohnen & Hobbys (Keluarga, Rumah & Kegemaran)', lingkupMateri: 'Possessivartikel (mein/dein), Kasus Akkusativ (haben + einen/keinen), Deskripsi Ruangan Rumah, dan Ungkapan Hobi', elementName: 'Membaca', tpName: 'Membaca teks deskripsi keluarga, tempat tinggal, dan hobi remaja Jerman serta menjawab pertanyaan pemahaman.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Essen, Trinken & Einkaufen (Kuliner, Harga & Belanja)', lingkupMateri: 'Verba Irreguler (essen, nehmen, mögen), Kalimat Permintaan Sopan "Ich hätte gern...", Satuan Berat-Kemasan, dan Dialog Pasar', elementName: 'Berbicara', tpName: 'Melakukan dialog pemesanan makanan dan belanja kebutuhan sehari-hari menggunakan kasus Akkusativ.' },
      { babTitle: 'Bab 5: Tagesablauf & Freizeit (Aktivitas Harian, Waktu Luang & Modalverben)', lingkupMateri: 'Modalverben (können, müssen, wollen, dürfen), Trennbare Verben (aufstehen, einkaufen), dan Keterangan Frekuensi Waktu', elementName: 'Menulis', tpName: 'Menulis teks mengenai rutinitas harian dan rencana akhir pekan menggunakan modalverben serta verba berawalan terpisah.' },
      { babTitle: 'Bab 6: Feste & Alltagskultur (Perayaan Tradisi di Negara Berbahasa Jerman D-A-CH)', lingkupMateri: 'Penulisan Tanggal Ordinal, Kartu Ucapan Selamat, serta Budaya Negara Jerman-Austria-Swiss dibandingkan Indonesia', elementName: 'Membaca', tpName: 'Membandingkan tradisi perayaan budaya di negara berbahasa Jerman dengan tradisi Nusantara.' },
    ],
  },
  {
    subject: 'Bahasa Jerman', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Jerman Fase F (Kelas 12): Mencapai kompetensi komunikatif setara A1+/A2 awal tentang perjalanan wisata (Perfekt/Präteritum), kesehatan, tata kota & orientasi, profesi masa depan, serta lingkungan hidup.',
    elements: makeLangElements('Bahasa Jerman', 'Hörverstehen Pengumuman Stasiun, Wisata & Profesi', 'Sprechen Konsultasi Kesehatan, Arah Kota & Rencana Kerja', 'Leseverstehen Artikel Majalah Remaja & Brosur Jerman', 'Schreiben Surat Pengalaman Lampau (Perfekt) & Opini Pendek'),
    sem1: [
      { babTitle: 'Bab 1: Reisen, Urlaub & Perfekt (Pengalaman Liburan & Bentuk Lampau)', lingkupMateri: 'Kalimat Perfekt dengan haben dan sein (Partizip II), Präteritum von sein/haben, Kosakata Transportasi, dan Cerita Liburan', elementName: 'Menulis', tpName: 'Menceritakan dan menuliskan pengalaman liburan masa lalu dalam bentuk Perfekt secara akurat.' },
      { babTitle: 'Bab 2: In der Stadt & Orientierung (Tata Kota, Transportasi & Kasus Dativ)', lingkupMateri: 'Preposisi Lokal dengan Kasus Dativ (in, an, auf, neben, vor, hinter), Menanyakan Arah Jalan, dan Membaca Peta Kota', elementName: 'Berbicara', tpName: 'Memberikan petunjuk arah menuju fasilitas umum di kota menggunakan preposisi lokal kasus Dativ.' },
      { babTitle: 'Bab 3: Gesundheit & Sport (Kesehatan, Kebugaran & Memberi Saran)', lingkupMateri: 'Bagian Tubuh, Ungkapan Keluhan Sakit, Kalimat Imperativ, serta Konjungsi Sebab-Akibat (weil, deshalb)', elementName: 'Menyimak', tpName: 'Memahami dialog konsultasi kesehatan dan memberikan saran gaya hidup sehat menggunakan kalimat imperatif dan weil.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Beruf, Studium & Zukunftspläne (Profesi & Studi di Jerman)', lingkupMateri: 'Kosakata Bidang Pekerjaan, Kalimat Konjungsi dass dan wenn, Pengalaman Kerja Praktik, dan Rencana Masa Depan', elementName: 'Membaca', tpName: 'Membaca profil profesi dan artikel orientasi studi lanjut berbahasa Jerman serta merangkumnya.' },
      { babTitle: 'Bab 5: Umwelt, Medien & Gesellschaft (Lingkungan Hidup & Media Digital)', lingkupMateri: 'Komparativ-Superlativ, Kebiasaan Ramah Lingkungan Remaja (Mülltrennung/Fahrrad), dan Opini Singkat Media Sosial', elementName: 'Menulis', tpName: 'Menulis artikel pendek dan poster berbahasa Jerman bertema gaya hidup ramah lingkungan.' },
      { babTitle: 'Bab 6: Projekt Präsentation Deutschland–Indonesien (Portofolio Akhir)', lingkupMateri: 'Presentasi Multimedia Bahasa Jerman tentang Pariwisata Budaya Indonesia atau Kesan Belajar Bahasa Jerman', elementName: 'Berbicara', tpName: 'Menyajikan presentasi akhir berbahasa Jerman secara terstruktur dengan tanya jawab komunikatif.' },
    ],
  },

  // BAHASA KOREA (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Korea', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Korea Fase F (Kelas 11): Menguasai sistem aksara Hangeul (vokal, konsonan, batchim), salam santun (Insa), pengenalan diri, angka Sino-Korea & Korea asli, aktivitas harian, serta budaya Korea.',
    elements: makeLangElements('Bahasa Korea', 'Pelafalan Hangeul, Angka & Dialog Sekolah', 'Insa, Jagi Sogae & Transaksi Sehari-hari', 'Membaca Teks Pendek Hangeul Bertopik Harian', 'Menulis Hangeul dengan Partikel Subjek-Objek-Tempat'),
    sem1: [
      { babTitle: 'Bab 1: Aksara Hangeul (Vokal Tunggal-Ganda, Konsonan & Batchim)', lingkupMateri: '24 Huruf Dasar Hangeul, Vokal Gabungan, Konsonan Rangkap, Konsonan Akhir (Batchim), dan Salam Sopan (Annyeonghaseyo)', elementName: 'Menulis', tpName: 'Membaca dan menuliskan suku kata serta kata dalam aksara Hangeul termasuk batchim dengan pelafalan benar.' },
      { babTitle: 'Bab 2: Jagi Sogae (Memperkenalkan Diri, Kewarganegaraan & Pekerjaan)', lingkupMateri: 'Partikel Topik [은/는], Partikel Subjek [이/가], Kopula [이에요/예요], dan Ungkapan Perkenalan Formal/Informal Sopan', elementName: 'Berbicara', tpName: 'Memperkenalkan diri, asal negara, dan status pelajar dalam bahasa Korea tingkat kesantunan sopan.' },
      { babTitle: 'Bab 3: Mulgeon-gwa Jangso (Benda Sekitar, Lokasi & Sistem Angka)', lingkupMateri: 'Igeot/Geugeot/Jeogeot, Eksistensi [있어요/없어요], Posisi Lokasi [에], Angka Asli Korea vs Sino-Korea', elementName: 'Menyimak', tpName: 'Menanyakan keberadaan benda serta menyebutkan lokasi ruangan menggunakan partikel tempat dan angka yang sesuai.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Ilsang Saenghwal (Rutinitas Harian, Jam & Konjugasi -아/어요)', lingkupMateri: 'Aturan Konjugasi Verba Bentuk Sopan [-아/어요], Partikel Objek [을/를], Tempat Aktivitas [에서], dan Hari-Jam', elementName: 'Membaca', tpName: 'Membaca dan menulis catatan jadwal kegiatan harian dalam bahasa Korea menggunakan konjugasi -아/어요.' },
      { babTitle: 'Bab 5: Eumsik-gwa Syoping (Kuliner Korea-Indonesia & Berbelanja)', lingkupMateri: 'Memesan Makanan [주세요], Menghitung Satuan Barang (개, 잔, 병), Kata Sifat Makanan (맛있다/맵다), dan Harga Won/Rupiah', elementName: 'Berbicara', tpName: 'Mempraktikkan dialog pemesanan makanan serta tawar-menawar harga secara santun.' },
      { babTitle: 'Bab 6: Chwimi-wa Jumal (Hobi, Kesukaan & Rencana Akhir Pekan)', lingkupMateri: 'Partikel Penghubung [-고 / -지만], Pola Ajakan [-(으)ㄹ까요?], Kosakata Hobi, dan Budaya Waktu Luang Remaja Korea', elementName: 'Menulis', tpName: 'Menulis paragraf pendek tentang hobi serta menyusun percakapan mengajak teman beraktivitas akhir pekan.' },
    ],
  },
  {
    subject: 'Bahasa Korea', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Korea Fase F (Kelas 12): Menguasai tata bahasa setara TOPIK I level 2 (bentuk lampau -았/었어요, rencana -(으)ㄹ 거예요, kehormatan -(으)시-, alasan -아/어서), transportasi, kesehatan, dan komunikasi budaya.',
    elements: makeLangElements('Bahasa Korea', 'Menyimak Percakapan Wisata, Cuaca & Kesantunan', 'Berbicara Rencana Masa Depan, Arah & Honorifik', 'Membaca Artikel Budaya, Surat & Pengumuman Korea', 'Menulis Diari Lampau, Surat Sopan & Esai Pendek'),
    sem1: [
      { babTitle: 'Bab 1: Gyejeol-gwa Nalssi (Cuaca, Empat Musim & Bentuk Lampau -았/었어요)', lingkupMateri: 'Konjugasi Lampau [-았/었어요], Kosakata Musim-Cuaca, Kalimat Perbandingan [-보다 더], dan Cerita Pengalaman Kemarin', elementName: 'Menulis', tpName: 'Menulis catatan harian pengalaman masa lalu dan mendeskripsikan perbandingan cuaca antarmusim.' },
      { babTitle: 'Bab 2: Gyotong-gwa Gil Chatgi (Transportasi Umum & Penunjuk Arah)', lingkupMateri: 'Moda Transportasi [-(으)로], Durasi Perjalanan [걸리다], Arah Jalan, dan Pola Larangan [-(으)면 안 되다]', elementName: 'Berbicara', tpName: 'Menjelaskan rute transportasi umum dan menanyakan arah perjalanan menuju tempat wisata.' },
      { babTitle: 'Bab 3: Geon-gang-gwa Yaksok (Kesehatan, Janji & Alasan -아/어서)', lingkupMateri: 'Menyatakan Sebab-Alasan [-아/어서] & [-(으)니까], Keluhan Sakit, dan Membuat/Menolak Janji Secara Sopan', elementName: 'Menyimak', tpName: 'Memahami dialog membuat janji serta alasan ketidakhadiran menggunakan konjungsi alasan bahasa Korea.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Hanguk-ui Yejeol-gwa Nopimmal (Etika Sosial & Bahasa Kehormatan)', lingkupMateri: 'Akhiran Honorifik [-(으)시-], Kosakata Kehormatan (잡수시다, 계시다, 주무시다), dan Tata Krama Budaya Korea-Indonesia', elementName: 'Membaca', tpName: 'Membaca teks etika sosial Korea dan menerapkan ragam bahasa kehormatan ketika berbicara dengan orang yang lebih tua.' },
      { babTitle: 'Bab 5: Mirae-ui Kkum-gwa Jillo (Cita-Cita & Rencana Masa Depan)', lingkupMateri: 'Pola Rencana Masa Depan [-(으)ㄹ 거예요], Keinginan [-고 싶다], Pengalaman [-아/어 본 적이 있다], dan Surat Elektronik', elementName: 'Menulis', tpName: 'Menulis esai singkat dan e-mail pribadi tentang cita-cita karier serta rencana setelah lulus SMA.' },
      { babTitle: 'Bab 6: Proyek Budaya K-Culture & Nusantara (Presentasi Akhir SMA)', lingkupMateri: 'Membandingkan Tradisi Hanbok-Batik, Kuliner Fermentasi Kimchi-Tempe, dan Presentasi Multimedia Berbahasa Korea', elementName: 'Berbicara', tpName: 'Mempresentasikan perbandingan nilai budaya positif Indonesia dan Korea dalam bahasa Korea komunikatif.' },
    ],
  },

  // BAHASA MANDARIN (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Mandarin', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Mandarin Fase F (Kelas 11): Menguasai sistem fonetik Hanyu Pinyin dan empat nada (Shengdiao), kaidah penulisan guratan Hanzi dasar (HSK 1), perkenalan, keluarga, waktu, sekolah, dan belanja.',
    elements: makeLangElements('Bahasa Mandarin', 'Pelafalan 4 Nada Pinyin & Dialog Dasar HSK 1', 'Interaksi Sapaan, Angka, Waktu & Harga', 'Membaca Kalimat Hanzi Sederhana & Pinyin', 'Menulis Urutan Guratan (Bishun) & Hanzi Dasar'),
    sem1: [
      { babTitle: 'Bab 1: Hanyu Pinyin, Empat Nada (Shengdiao) & Salam (Wènhòu)', lingkupMateri: 'Konsonan Awal (Shengmu), Vokal (Yunmu), 4 Nada Dasar + Nada Netral, Nǐ hǎo / Xièxie, dan Aturan Penulisan Guratan Hanzi', elementName: 'Menyimak', tpName: 'Melafalkan suku kata Hanyu Pinyin dengan ketepatan empat nada dan menyapa dalam bahasa Mandarin santun.' },
      { babTitle: 'Bab 2: Zìwǒ Jièshào & Jiātíng (Perkenalan Diri, Angka & Keluarga)', lingkupMateri: 'Pola [Wǒ jiào... / Wǒ shì...], Kata Tanya [shéi, nǎ, duōshao], Angka 1–100, dan Anggota Keluarga Inti (Bàba, Māma)', elementName: 'Berbicara', tpName: 'Memperkenalkan identitas diri dan menceritakan anggota keluarga menggunakan kata penggolong (Liangci) dasar.' },
      { babTitle: 'Bab 3: Shíjiān, Rìqī & Xuéxiào Shēnghuó (Waktu, Tanggal & Sekolah)', lingkupMateri: 'Menyebutkan Tanggal (Yuè, Hào), Hari (Xīngqī), Jam (Diǎn, Fēn), Mata Pelajaran, dan Kalimat Urutan Waktu Mandarin', elementName: 'Membaca', tpName: 'Membaca informasi waktu, tanggal lahir, dan jadwal kegiatan sekolah dalam aksara Hanzi dan Pinyin.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Rìcháng Huódòng & Àihào (Aktivitas Harian & Hobi)', lingkupMateri: 'Kata Kerja Aktivitas Harian, Pola Kesukaan [Xǐhuan], Kemampuan [Huì / Néng], dan Penulisan 30+ Hanzi Tema Aktivitas', elementName: 'Menulis', tpName: 'Menulis kalimat tentang aktivitas sehari-hari dan kegemaran menggunakan urutan guratan Hanzi yang benar.' },
      { babTitle: 'Bab 5: Yǐnshí & Mǎi Dōngxi (Makanan-Minuman & Transaksi Belanja)', lingkupMateri: 'Kosakata Kuliner Populer, Pola [Wǒ xiǎng mǎi/chī...], Mata Uang (Kuài/Máo), dan Dialog Menawar Harga di Toko', elementName: 'Berbicara', tpName: 'Mempraktikkan dialog memesan makanan dan menanyakan harga barang secara santun dalam bahasa Mandarin.' },
      { babTitle: 'Bab 6: Tiānqì & Jiàqī (Cuaca & Pengenalan Budaya Tionghoa-Nusantara)', lingkupMateri: 'Ungkapan Cuaca (Lěng, Rè, Xiàyǔ), Derajat Keterangan [Hěn, Tài...le], serta Budaya Imlek & Akulturasi Peranakan Indonesia', elementName: 'Membaca', tpName: 'Membaca teks pendek tentang cuaca serta memahami nilai budaya akulturasi Nusantara.' },
    ],
  },
  {
    subject: 'Bahasa Mandarin', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Mandarin Fase F (Kelas 12): Menguasai kompetensi komunikatif setara HSK 2 mengenai arah-lokasi, transportasi, pengalaman lampau (le/guo), kesehatan, perbandingan (Bǐ), dan rencana studi/karier.',
    elements: makeLangElements('Bahasa Mandarin', 'Menyimak Percakapan Arah, Cuaca & Pengalaman', 'Berbicara Perbandingan, Saran & Rencana Masa Depan', 'Membaca Artikel Pendek 150+ Hanzi (HSK 2)', 'Menulis Catatan Harian, Surat & Poster Budaya Mandarin'),
    sem1: [
      { babTitle: 'Bab 1: Wèizhi, Fāngwèi & Jiāotōng (Lokasi, Arah Jalan & Transportasi)', lingkupMateri: 'Kata Arah (Qiánbiān, Hòubiān, Zuǒbiān, Yòubiān), Verba [Zài], Moda Transportasi [Zuò... Qù], dan Menanyakan Rute', elementName: 'Berbicara', tpName: 'Menjelaskan posisi lokasi benda atau tempat dan memberikan petunjuk arah perjalanan sederhana.' },
      { babTitle: 'Bab 2: Jīnglì & Lǚyóu (Pengalaman Wisata dengan Partikel Le dan Guo)', lingkupMateri: 'Aspek Penyelesaian [了 le], Pengalaman Pernah [过 guo], Konstruksi [Shì... de] untuk Waktu-Tempat Lampau, dan Cerita Liburan', elementName: 'Menulis', tpName: 'Menulis cerita pengalaman perjalanan wisata menggunakan partikel aspek lampau (le dan guo) dengan tepat.' },
      { babTitle: 'Bab 3: Bǐjiào & Shēnghuó Xíguàn (Membandingkan dengan Kalimat Bǐ)', lingkupMateri: 'Struktur Kalimat Perbandingan [A bǐ B + Adj], Persamaan [Gēn... Yīyàng], Membandingkan Kota, Harga, dan Iklim', elementName: 'Membaca', tpName: 'Membaca dan menyusun kalimat perbandingan mengenai kota, musim, dan kebiasaan masyarakat.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: Jiànkāng & Jiànyì (Kesehatan, Keluhan Sakit & Memberi Saran)', lingkupMateri: 'Kosakata Gejala Sakit, Kalimat Sebab-Akibat [Yīnwèi... Suǒyǐ...], serta Pola Saran [Yīnggāi / Duō chī / Duō hē]', elementName: 'Menyimak', tpName: 'Memahami dialog keluhan kesehatan dan menyampaikan nasihat menjaga kebugaran menggunakan pola sebab-akibat.' },
      { babTitle: 'Bab 5: Mèngxiǎng & Wèilái Jìhuà (Cita-Cita, Profesi & Rencana Kuliah)', lingkupMateri: 'Kosakata Bidang Studi & Profesi Modern, Pola Rencana [Dǎsuàn / Yào / Zhǔnbèi], dan Penulisan Surat Pribadi', elementName: 'Menulis', tpName: 'Menulis surat pribadi atau paragraf pendek berbahasa Mandarin tentang rencana studi dan profesi masa depan.' },
      { babTitle: 'Bab 6: Wénhuà Jiāoliú & Xiàngmù Zhǎnshì (Proyek Pertukaran Budaya Akhir)', lingkupMateri: 'Presentasi Destinasi Wisata/Kuliner Indonesia dalam Bahasa Mandarin serta Pembuatan Video/Brosur Dwibahasa', elementName: 'Berbicara', tpName: 'Mempresentasikan proyek promosi wisata atau budaya lokal dalam bahasa Mandarin secara lancar dan komunikatif.' },
    ],
  },

  // BAHASA PRANCIS (Fase F Kelas 11 & 12)
  {
    subject: 'Bahasa Prancis', grade: 11,
    cpSummary: 'BSKAP 046/2025 Bahasa Prancis Fase F (Kelas 11): Mencapai kompetensi komunikatif setara DELF A1 mengenai sapaan (Les Salutations), identitas diri, keluarga, kehidupan sekolah, waktu luang, dan kuliner sehari-hari.',
    elements: makeLangElements('Bahasa Prancis', 'Compréhension de l’Oral Dialog Harian (A1)', 'Production Orale Se Présenter & Hobi', 'Compréhension des Écrits Kartu Profil, Jadwal & Menu', 'Production Écrite Formulir, Kartu Pos & Kalimat Présent'),
    sem1: [
      { babTitle: 'Bab 1: Bonjour! Les Salutations & Se Présenter (Sapaan & Identitas)', lingkupMateri: 'Tu vs Vous, Pelafalan Fonetik Prancis (Aksen é, è, ê, ç), Verba être-s’appeler-habiter (Présent), dan Angka 0–100', elementName: 'Berbicara', tpName: 'Menyapa secara formal/informal dan memperkenalkan identitas diri beserta kewarganegaraan dalam bahasa Prancis.' },
      { babTitle: 'Bab 2: Ma Famille, Mes Amis & Les Goûts (Keluarga & Kegemaran)', lingkupMateri: 'Artikel Définis-Indéfinis (le/la/les, un/une/des), Kata Ganti Kepemilikan (mon/ma/mes), Verba Kelompok -er (aimer, adorer, détester)', elementName: 'Membaca', tpName: 'Membaca teks profil keluarga dan kegemaran serta mengungkapkan rasa suka dan tidak suka.' },
      { babTitle: 'Bab 3: Au Lycée & L’Emploi du Temps (Kehidupan Sekolah & Waktu)', lingkupMateri: 'Verba avoir & aller, Hari-Bulan-Jam (Quelle heure est-il?), Mata Pelajaran SMA, dan Kalimat Negatif (ne... pas)', elementName: 'Menyimak', tpName: 'Memahami dialog tentang jadwal pelajaran dan aktivitas harian di sekolah dalam bahasa Prancis.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: La Vie Quotidienne & Les Loisirs (Rutinitas & Waktu Luang)', lingkupMateri: 'Verba Pronominaux (se réveiller, se lever), Verba faire + de/à untuk Olahraga-Musik, dan Rencana Akhir Pekan (Futur Proche)', elementName: 'Menulis', tpName: 'Menulis paragraf mengenai rutinitas harian dan rencana kegiatan akhir pekan menggunakan Futur Proche.' },
      { babTitle: 'Bab 5: À Table & Faire les Courses (Makanan, Minuman & Belanja)', lingkupMateri: 'Articles Partitifs (du, de la, de l’, des), Verba prendre-boire-manger-vouloir, dan Dialog Pemesanan di Kafe/Pasar', elementName: 'Berbicara', tpName: 'Melakukan transaksi pemesanan makanan dan belanja bahan pokok menggunakan artikel partitif dan ungkapan sopan.' },
      { babTitle: 'Bab 6: Ma Ville, Ma Maison & Cultures Francophones (Rumah, Kota & Budaya)', lingkupMateri: 'Preposisi Tempat, Mendeskripsikan Rumah/Kamar, serta Mengenal Negara-Negara Francophonie di Dunia', elementName: 'Membaca', tpName: 'Mendeskripsikan letak ruangan atau fasilitas kota serta mengenal keragaman budaya dunia berbahasa Prancis.' },
    ],
  },
  {
    subject: 'Bahasa Prancis', grade: 12,
    cpSummary: 'BSKAP 046/2025 Bahasa Prancis Fase F (Kelas 12): Mencapai kompetensi komunikatif setara DELF A1+/A2 awal tentang perjalanan wisata (Passé Composé & Imparfait dasar), orientasi kota, kesehatan, lingkungan, dan proyek masa depan.',
    elements: makeLangElements('Bahasa Prancis', 'Compréhension de l’Oral Pengumuman Wisata & Wawancara', 'Production Orale Arah Kota, Opini & Rencana Studi', 'Compréhension des Écrits Artikel Majalah & Ulasan Wisata', 'Production Écrite Cerita Lampau (Passé Composé) & Surat'),
    sem1: [
      { babTitle: 'Bab 1: Les Voyages & Les Souvenirs (Perjalanan Wisata & Passé Composé)', lingkupMateri: 'Pembentukan Passé Composé dengan avoir dan être (Accord Participe Passé), Moda Transportasi, dan Cerita Liburan Lalu', elementName: 'Menulis', tpName: 'Menulis dan menceritakan pengalaman perjalanan masa lampau secara runtut menggunakan Passé Composé.' },
      { babTitle: 'Bab 2: S’Orienter en Ville & Les Services Publics (Arah Jalan & Layanan Kota)', lingkupMateri: 'Kalimat Perintah (Impératif), Preposisi Gerak (à gauche, tout droit, en face de), serta Memesan Tiket Kereta/Hotel', elementName: 'Berbicara', tpName: 'Memberikan instruksi petunjuk arah dan melakukan reservasi perjalanan sederhana dalam bahasa Prancis.' },
      { babTitle: 'Bab 3: La Santé, Le Corps & Les Conseils (Kesehatan & Gaya Hidup)', lingkupMateri: 'Ungkapan [Avoir mal à + bagian tubuh], Modalverben (devoir, pouvoir, falloir: il faut), dan Imparfait Sederhana Kebiasaan Dulu', elementName: 'Menyimak', tpName: 'Memahami dialog keluhan kesehatan serta memberikan saran pola hidup sehat menggunakan il faut dan devoir.' },
    ],
    sem2: [
      { babTitle: 'Bab 4: L’Environnement & Le Monde Numérique (Ekologi & Media Digital)', lingkupMateri: 'Perbandingan (plus/moins/aussi... que), Kosakata Pelestarian Bumi, etika media digital, dan Opini Singkat [Je pense que...]', elementName: 'Membaca', tpName: 'Membaca artikel pendek tentang isu lingkungan atau digital lalu menuliskan pendapat singkat secara logis.' },
      { babTitle: 'Bab 5: Les Études, Les Métiers & L’Avenir (Rencana Studi & Karier)', lingkupMateri: 'Futur Simple Dasar, Kosakata Bidang Studi-Profesi, Kalimat Sebab-Tujuan (parce que, pour), dan Surat Motivasi Singkat', elementName: 'Menulis', tpName: 'Menyusun surat motivasi sederhana atau profil rencana studi serta karier masa depan dalam bahasa Prancis.' },
      { babTitle: 'Bab 6: Projet Culturel Indonésie–Francophonie (Presentasi Akhir SMA)', lingkupMateri: 'Promosi Warisan Budaya & Pariwisata Indonesia bagi Wisatawan Berbahasa Prancis (Brosur & Presentasi Lisan)', elementName: 'Berbicara', tpName: 'Mempresentasikan kekayaan budaya lokal Indonesia secara komunikatif dan percaya diri dalam bahasa Prancis.' },
    ],
  },
];

export const OFFICIAL_BSKAP_FOREIGN_LANG_PRESETS: SubjectPreset[] = FOREIGN_LANG_SPECS.map((s) => {
  const phase = resolvePhaseByLevelAndGrade('SMA', s.grade);
  const jpPerWeek = 5;
  const totalHoursPerYear = jpPerWeek * 36;
  const totalItems = s.sem1.length + s.sem2.length;
  const hoursPerItem = Math.round(totalHoursPerYear / Math.max(1, totalItems));

  return {
    subject: s.subject,
    level: 'SMA' as SchoolLevel,
    grade: s.grade,
    phase,
    totalHoursPerYear,
    jpPerWeek,
    cpSummary: s.cpSummary,
    elements: s.elements.map((el) => ({
      name: el.name,
      description: el.description,
      competencies: [`Memahami wacana lisan-tulis ${s.subject}`, `Berkomunikasi aktif dan santun dalam ${s.subject}`],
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
      assessmentStrategy: 'Asesmen Formatif, Praktik Dialog/Pelafalan & Pemahaman Teks',
      deepLearningMethod: `Mindful & Meaningful: Melatih kepekaan komunikasi dan pemahaman budaya dalam ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')}.`,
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
      assessmentStrategy: 'Asesmen Sumatif, Unjuk Kerja Komunikasi & Portofolio Tulis',
      deepLearningMethod: `Meaningful & Joyful: Mempraktikkan ${c.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} secara komunikatif dan lintas budaya.`,
    })),
  };
});
