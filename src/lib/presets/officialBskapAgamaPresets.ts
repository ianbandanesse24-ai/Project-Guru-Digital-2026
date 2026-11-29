import { SubjectPreset } from './smaPresets';
import { SchoolLevel } from '../../types';
import { resolvePhaseByLevelAndGrade } from '../curriculumLevels';

interface ReligionCPBlueprint {
  subject: string;
  elements: Array<{
    name: string;
    descriptionByPhase: Record<'A' | 'B' | 'C' | 'D' | 'E' | 'F', string>;
  }>;
  phases: Record<
    'A' | 'B' | 'C' | 'D' | 'E' | 'F',
    {
      cpSummary: string;
      gradeTopics: Record<
        number,
        {
          sem1: Array<{ babTitle: string; lingkupMateri: string; elementName: string; tpName: string; assessment?: string; deepLearning?: string }>;
          sem2: Array<{ babTitle: string; lingkupMateri: string; elementName: string; tpName: string; assessment?: string; deepLearning?: string }>;
        }
      >;
    }
  >;
}

function getPhaseCode(phase: string): 'A' | 'B' | 'C' | 'D' | 'E' | 'F' {
  const m = phase.match(/Fase\s*([A-F])/i);
  return ((m ? m[1].toUpperCase() : 'E') as 'A' | 'B' | 'C' | 'D' | 'E' | 'F');
}

const AGAMA_020_DATA: ReligionCPBlueprint[] = [
  {
    subject: 'Pendidikan Agama Islam & Budi Pekerti',
    elements: [
      {
        name: 'Al-Qur’an dan Hadis',
        descriptionByPhase: {
          A: 'Memahami huruf hijaiah bersambung, surah-surah pendek (Al-Fatihah, Al-Ikhlas, An-Nas, Al-Falaq), dan hadis tentang kebersihan serta kasih sayang.',
          B: 'Membaca, menghafal, dan memahami pesan pokok QS Al-Hujurat ayat 13, QS Al-Ma’un, dan QS At-Tin beserta hadis tentang keragaman dan persaudaraan.',
          C: 'Membaca dengan tajwid (mim sukun, idzhar, ikhfa), memahami pesan QS Al-Ma’idah ayat 2, QS Al-Hujurat ayat 10-12, serta hadis tentang anak saleh dan halal-haram.',
          D: 'Memahami ayat Al-Qur’an dan hadis tentang pentingnya iman, takwa, toleransi, cinta tanah air, semangat keilmuan, dan pelestarian alam.',
          E: 'Menganalisis ayat Al-Qur’an dan hadis tentang perintah berkompetisi dalam kebaikan (QS Al-Ma’idah/5:48), etos kerja, serta menjauhi pergaulan bebas dan zina (QS Al-Isra’/17:32).',
          F: 'Menganalisis ayat Al-Qur’an dan hadis tentang berpikir kritis dan mencintai iptek (QS Ali Imran/3:190-191), musyawarah (QS Asy-Syura/42:38), serta larangan khamr, judi, dan penyalahgunaan narkoba.',
        },
      },
      {
        name: 'Akidah',
        descriptionByPhase: {
          A: 'Memahami rukun iman, iman kepada Allah SWT melalui asmaulhusna (Ar-Rahman, Ar-Rahim, Al-Malik, Al-Quddus), dan mengenal malaikat.',
          B: 'Memahami iman kepada Allah melalui asmaulhusna (Al-Aziz, Al-Qawi, Al-Qayyum), kitab-kitab Allah, serta nabi dan rasul.',
          C: 'Memahami makna asmaulhusna (Al-Muhyi, Al-Mumit, Al-Ba’its), iman kepada hari akhir, serta qada dan qadar.',
          D: 'Memahami enam rukun iman secara utuh, sifat wajib-mustahil-jaiz Allah, serta iman kepada kitab suci, rasul, hari akhir, dan takdir.',
          E: 'Menganalisis makna syu’abul iman (cabang-cabang iman) dalam kehidupan sehari-hari dan hakikat menjaga keikhlasan beribadah.',
          F: 'Menganalisis keimanan yang kokoh di era digital, makna iman kepada hari akhir dalam tanggung jawab moral, dan cabang-cabang iman sosial.',
        },
      },
      {
        name: 'Akhlak',
        descriptionByPhase: {
          A: 'Membiasakan perilaku terpuji: basmalah, hamdalah, jujur, berterima kasih, hormat kepada orang tua dan guru, serta menyayangi sesama.',
          B: 'Memahami perilaku menghormati keragaman, amanah, rendah hati, gemar menolong, dan menyayangi tumbuhan serta hewan.',
          C: 'Memahami makna saling menghormati, pemaaf, menghindari ghibah, menumbuhkan sikap toleran, dan peduli lingkungan (ekoteologi).',
          D: 'Memahami ikhlas, sabar, pemaaf, jujur, amanah, adil, empati, serta menjauhi gibah, fitnah, dan perundungan di ruang nyata maupun digital.',
          E: 'Menganalisis akhlak mahmudah (mujahadah an-nafs, husnuzan, ukhuwah) dan menghindari akhlak mazmumah (berfoya-foya, riya, sum’ah, takabur, hasad).',
          F: 'Menganalisis etika pergaulan bermartabat, tanggung jawab menjaga perdamaian, mencegah ekstremisme, serta adab menggunakan teknologi dan AI.',
        },
      },
      {
        name: 'Fikih',
        descriptionByPhase: {
          A: 'Memahami rukun Islam, tata cara bersuci (wudu dan tayamum), azan, ikamah, dan gerakan serta bacaan salat fardu.',
          B: 'Memahami tata cara salat Jumat, salat duha, salat tahajud, ketentuan puasa wajib dan sunah, serta usia balig.',
          C: 'Memahami zakat fitrah, zakat mal, infak, sedekah, kurban, ibadah haji, serta ketentuan makanan dan minuman halal-haram.',
          D: 'Memahami ketentuan bersuci dari hadas kecil dan besar, salat berjamaah, salat jamak-qasar, sujud syukur/sahwi/tilawah, zakat, dan penyembelihan hewan.',
          E: 'Menganalisis prinsip dan ketentuan fikih muamalah (asuransi syariah, perbankan syariah, koperasi syariah) dan pengurusan jenazah.',
          F: 'Menganalisis fikih muamalah kontemporer, ketentuan pernikahan dalam Islam (munakahat), serta hukum waris (faraid) dan kepemilikan.',
        },
      },
      {
        name: 'Sejarah Peradaban Islam',
        descriptionByPhase: {
          A: 'Mengenal kisah keteladanan Nabi Adam a.s., Nabi Nuh a.s., Nabi Ibrahim a.s., Nabi Ismail a.s., dan masa kecil Nabi Muhammad SAW.',
          B: 'Memahami kisah keteladanan Nabi Muhammad SAW membangun masyarakat Madinah, peristiwa Hijrah, Fathu Makkah, dan kisah Nabi Musa a.s.',
          C: 'Memahami kisah keteladanan Khulafaurasyidin (Abu Bakar, Umar bin Khattab, Utsman bin Affan, Ali bin Abi Thalib).',
          D: 'Memahami sejarah peradaban Bani Umayyah, Bani Abbasiyah (Baitul Hikmah), serta peran ilmuwan muslim dan masuknya Islam di Nusantara.',
          E: 'Menganalisis sejarah dan strategi dakwah Wali Songo serta tokoh ulama Nusantara dalam menyebarkan Islam secara damai dan berbudaya.',
          F: 'Menganalisis sejarah perkembangan peradaban Islam modern, gerakan pembaruan dunia Islam, dan kontribusi ulama bagi kemerdekaan Indonesia.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik memahami huruf hijaiah, surah Al-Fatihah dan surah pendek, rukun iman dan asmaulhusna, akhlak hormat kepada orang tua, rukun Islam, wudu dan salat fardu, serta kisah keteladanan para nabi.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Aku Cinta Al-Qur’an (Huruf Hijaiah & QS Al-Fatihah)', lingkupMateri: 'Huruf Hijaiah dan Harakat Dasar; Lafal dan Hafalan QS Al-Fatihah serta Adab Membaca Al-Qur’an', elementName: 'Al-Qur’an dan Hadis', tpName: 'Melafalkan huruf hijaiah berharakat serta menghafal QS Al-Fatihah dengan tartil.' },
              { babTitle: 'Bab 2: Mengenal Rukun Iman & Allah Yang Maha Pengasih', lingkupMateri: 'Enam Rukun Iman; Mengenal Allah SWT melalui Asmaulhusna Ar-Rahman dan Ar-Rahim', elementName: 'Akidah', tpName: 'Menyebutkan rukun iman serta meneladani sifat kasih sayang Allah Ar-Rahman dan Ar-Rahim.' },
              { babTitle: 'Bab 3: Aku Anak Saleh (Basmalah, Hamdalah, Santun & Bersih)', lingkupMateri: 'Pembiasaan Basmalah, Hamdalah, Terima Kasih; Hidup Bersih dan Rapi; Hormat kepada Orang Tua dan Guru', elementName: 'Akhlak', tpName: 'Membiasakan ucapan basmalah, hamdalah, menjaga kebersihan, dan berbakti kepada orang tua.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Mengenal Rukun Islam & Tata Cara Bersuci (Wudu)', lingkupMateri: 'Lima Rukun Islam dan Dua Kalimat Syahadat; Tata Cara Wudu dan Tayamum yang Benar', elementName: 'Fikih', tpName: 'Mempraktikkan tata cara wudu serta melafalkan dua kalimat syahadat dengan benar.' },
              { babTitle: 'Bab 5: Surah Al-Ikhlas & Iman Kepada Malaikat Allah', lingkupMateri: 'Hafalan dan Pesan Pokok QS Al-Ikhlas; Mengenal Malaikat Allah dan Tugasnya', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menghafal QS Al-Ikhlas dan mengenal tugas malaikat sebagai bentuk keimanan.' },
              { babTitle: 'Bab 6: Keteladanan Nabi Adam, Nuh, dan Nabi Muhammad SAW Kecil', lingkupMateri: 'Kisah Keteladanan Nabi Adam a.s., Nabi Nuh a.s., dan Kasih Sayang Nabi Muhammad SAW', elementName: 'Sejarah Peradaban Islam', tpName: 'Menceritakan kembali kisah keteladanan Nabi Adam a.s. dan kasih sayang Nabi Muhammad SAW.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Ayo Belajar Al-Qur’an (Huruf Bersambung & QS An-Nas/Al-Falaq)', lingkupMateri: 'Menulis & Membaca Huruf Hijaiah Bersambung; Hafalan dan Pesan Pokok QS An-Nas dan QS Al-Falaq', elementName: 'Al-Qur’an dan Hadis', tpName: 'Membaca huruf hijaiah bersambung serta menghafal QS An-Nas dan Al-Falaq.' },
              { babTitle: 'Bab 2: Asmaulhusna Al-Hafiz, Al-Wali, Al-Alim, dan Al-Khabir', lingkupMateri: 'Mengenal Sifat Allah Maha Pemelihara, Pelindung, Maha Mengetahui; Sikap Tawakal dan Jujur', elementName: 'Akidah', tpName: 'Memahami makna Al-Hafiz, Al-Wali, Al-Alim, dan Al-Khabir dalam kehidupan harian.' },
              { babTitle: 'Bab 3: Akhlak Terpuji: Sayang Sesama, Empati, dan Bertutur Lembut', lingkupMateri: 'Menyayangi Sesama Teman, Bertutur Kata Lembut, Jujur, dan Adab Bertamu serta Berbicara', elementName: 'Akhlak', tpName: 'Menunjukkan sikap empati, jujur, dan bertutur kata lembut kepada keluarga dan teman.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Azan, Ikamah, dan Praktik Salat Fardu Lima Waktu', lingkupMateri: 'Lafal Azan dan Ikamah; Tata Cara Gerakan dan Bacaan Salat Fardu Lima Waktu Secara Tertib', elementName: 'Fikih', tpName: 'Mempraktikkan lafal azan, ikamah, serta gerakan dan bacaan salat fardu secara tertib.' },
              { babTitle: 'Bab 5: Hadis Tentang Kebersihan & Surah Al-Asr / Al-Kautsar', lingkupMateri: 'Hafalan Hadis Kebersihan Sebagian dari Iman; Pesan Disiplin Waktu pada QS Al-Asr', elementName: 'Al-Qur’an dan Hadis', tpName: 'Memahami hadis kebersihan dan pesan menghargai waktu dalam QS Al-Asr.' },
              { babTitle: 'Bab 6: Keteladanan Nabi Ibrahim, Nabi Ismail, dan Nabi Musa Kecil', lingkupMateri: 'Kisah Keteladanan Ketaatan Nabi Ibrahim a.s. dan Nabi Ismail a.s. dalam Keluarga', elementName: 'Sejarah Peradaban Islam', tpName: 'Meneladani kesabaran, keberanian, dan ketaatan Nabi Ibrahim a.s. serta Nabi Ismail a.s.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik membaca dan memahami pesan pokok QS Al-Hujurat/49:13, QS At-Tin, QS Al-Ma’un, hadis keragaman; asmaulhusna Al-Malik/Al-Aziz/Al-Quddus/Al-Qawi; iman kepada kitab dan rasul; perilaku hormat dalam keberagaman; salat Jumat, duha, puasa, balig; serta kisah Hijrah dan Fathu Makkah.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Asyiknya Belajar QS Al-Alaq Ayat 1–5 & Hadis Menuntut Ilmu', lingkupMateri: 'Bacaan, Hafalan, dan Pesan Pokok QS Al-Alaq: 1–5; Hadis Semangat Membaca dan Menuntut Ilmu', elementName: 'Al-Qur’an dan Hadis', tpName: 'Membaca dan memahami pesan belajar sepanjang hayat dalam QS Al-Alaq: 1–5.' },
              { babTitle: 'Bab 2: Sifat Wajib Allah & Iman Kepada Kitab-Kitab Allah SWT', lingkupMateri: 'Sifat Wajib Allah (Wujud, Qidam, Baqa); Mengenal Empat Kitab Suci Allah (Taurat, Zabur, Injil, Al-Qur’an)', elementName: 'Akidah', tpName: 'Memahami sifat wajib Allah dan nama-nama kitab suci yang diturunkan kepada para rasul.' },
              { babTitle: 'Bab 3: Perilaku Mandiri, Hormat, dan Berbakti Kepada Orang Tua & Guru', lingkupMateri: 'Akhlak Berbakti kepada Orang Tua dan Guru; Sikap Mandiri, Amanah, dan Rendah Hati', elementName: 'Akhlak', tpName: 'Membiasakan sikap berbakti, amanah, dan hormat kepada guru serta orang tua.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Ketentuan Puasa Ramadan & Hikmah Ibadah Puasa', lingkupMateri: 'Syarat Wajib, Syarat Sah, Rukun Puasa, Hal yang Membatalkan Puasa, dan Hikmah Puasa Ramadan', elementName: 'Fikih', tpName: 'Menjelaskan syarat, rukun, dan hikmah ibadah puasa wajib maupun sunah.' },
              { babTitle: 'Bab 5: Salat Rawatib & Kalimat Tayyibah (Subhanallah, Masyaallah)', lingkupMateri: 'Ketentuan Salat Sunah Rawatib; Membiasakan Kalimat Tayyibah dalam Keseharian', elementName: 'Fikih', tpName: 'Mempraktikkan salat sunah rawatib dan membiasakan kalimat tayyibah.' },
              { babTitle: 'Bab 6: Sejarah Pra-Kenabian hingga Wahyu Pertama Nabi Muhammad SAW', lingkupMateri: 'Masa Muda Nabi Muhammad SAW (Al-Amin) dan Peristiwa Turunnya Wahyu Pertama di Gua Hira', elementName: 'Sejarah Peradaban Islam', tpName: 'Menceritakan keteladanan jujur Al-Amin dan peristiwa turunnya wahyu di Gua Hira.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Mari Mengaji & Mengkaji QS Al-Hujurat/49: 13 dan Hadis Keragaman', lingkupMateri: 'Bacaan, Arti, dan Pesan Pokok QS Al-Hujurat: 13 tentang Saling Mengenal dalam Keragaman', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis pesan toleransi dan persaudaraan kemanusiaan pada QS Al-Hujurat: 13.' },
              { babTitle: 'Bab 2: Teladan Mulia Asmaulhusna & Iman Kepada Rasul-Rasul Allah', lingkupMateri: 'Asmaulhusna Al-Malik, Al-Aziz, Al-Quddus, As-Salam, Al-Mu’min; Sifat Wajib Rasul (Siddiq, Amanah, Tabligh, Fatanah)', elementName: 'Akidah', tpName: 'Mengimplementasikan nilai asmaulhusna dan empat sifat utama rasul Allah dalam pergaulan.' },
              { babTitle: 'Bab 3: Indahnya Saling Menghargai dalam Keragaman & Salam', lingkupMateri: 'Toleransi Antarumat Beragama dan Budaya; Menebarkan Salam, Tolong-Menolong, dan Menjaga Alam', elementName: 'Akhlak', tpName: 'Menunjukkan sikap menghargai keragaman suku, budaya, dan agama di lingkungan sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Menyambut Usia Balig, Salat Jumat, Salat Duha, dan Tahajud', lingkupMateri: 'Tanda-Tanda Usia Balig Secara Fikih dan Biologi; Tata Cara Salat Jumat, Duha, dan Tahajud', elementName: 'Fikih', tpName: 'Memahami tanggung jawab mukalaf pada usia balig serta tata cara salat Jumat dan salat sunah.' },
              { babTitle: 'Bab 5: Kajian QS At-Tin & Hadis Silaturahmi', lingkupMateri: 'Hafalan dan Kandungan QS At-Tin tentang Penciptaan Manusia Terbaik; Keutamaan Silaturahmi', elementName: 'Al-Qur’an dan Hadis', tpName: 'Memahami isi kandungan QS At-Tin dan membiasakan silaturahmi.' },
              { babTitle: 'Bab 6: Kisah Hijrah Nabi Muhammad SAW ke Madinah & Membangun Masjid', lingkupMateri: 'Sebab dan Peristiwa Hijrah ke Madinah, Persaudaraan Muhajirin-Ansar, dan Pembangunan Masjid Nabawi', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis hikmah peristiwa Hijrah Nabi Muhammad SAW dan persaudaraan di Madinah.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami tajwid serta QS Al-Ma’un, Ad-Duha, Al-A’la, Ali Imran: 64, Al-Baqarah: 256; asmaulhusna Al-Qawi/Al-Qayyum/Al-Muhyi/Al-Ba’its, iman kepada hari akhir dan qada-qadar; akhlak peduli anak yatim, toleransi, dan ekoteologi; zakat, infak, sedekah, kurban, haji, halal-haram; serta kisah Fathu Makkah dan Khulafaurasyidin.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Menyayangi Anak Yatim dalam QS Al-Ma’un & Hadisnya', lingkupMateri: 'Hukum Mim Sukun (Ikhfa Syafawi, Idgham Mimi, Idzhar Syafawi); Pesan Sosial QS Al-Ma’un dan Hadis Menyantuni Yatim', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menerapkan hukum mim sukun dan menganalisis kepedulian sosial dalam QS Al-Ma’un.' },
              { babTitle: 'Bab 2: Lebih Dekat dengan Asmaulhusna (Al-Qawi, Al-Qayyum, Al-Muhyi, Al-Mumit, Al-Ba’its)', lingkupMateri: 'Makna Asmaulhusna dan Iman Kepada Hari Akhir sebagai Penggerak Tanggung Jawab Moral', elementName: 'Akidah', tpName: 'Menghubungkan makna Al-Qawi, Al-Qayyum, dan hari akhir dengan perilaku mandiri dan bertanggung jawab.' },
              { babTitle: 'Bab 3: Indahnya Saling Menghargai & Khalifah di Muka Bumi', lingkupMateri: 'Manusia Sebagai Khalifah Penjaga Perdamaian dan Ekoteologi (Merawat Alam Ciptaan Allah)', elementName: 'Akhlak', tpName: 'Menunjukkan sikap saling menghormati serta aksi merawat lingkungan sebagai tugas khalifah.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Hidup Lapang dengan Berbagi (Zakat, Infak, Sedekah, Hadiah)', lingkupMateri: 'Ketentuan Zakat Fitrah dan Zakat Mal, Infak, Sedekah, Mustahik Zakat, serta Ibadah Kurban dan Haji', elementName: 'Fikih', tpName: 'Menganalisis ketentuan zakat, infak, sedekah, serta makna kurban dan haji.' },
              { babTitle: 'Bab 5: Teladan QS Ali Imran/3: 64 & QS Al-Baqarah/2: 256 Tentang Toleransi', lingkupMateri: 'Membaca Tartil dan Memaknai Kalimatun Sawa serta Kebebasan Beragama tanpa Paksaan', elementName: 'Al-Qur’an dan Hadis', tpName: 'Memahami ajaran dialog dan toleransi dalam QS Ali Imran: 64 dan Al-Baqarah: 256.' },
              { babTitle: 'Bab 6: Meneladani Perjuangan Rasulullah (Fathu Makkah & Haji Wada) dan Abu Bakar-Umar', lingkupMateri: 'Peristiwa Fathu Makkah Tanpa Dendam, Khutbah Haji Wada, dan Keteladanan Abu Bakar serta Umar bin Khattab', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis keteladanan pemaaf pada Fathu Makkah dan kepemimpinan Khulafaurasyidin awal.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Belajar Al-Qur’an & Hadis: QS Ad-Duha dan QS Al-A’la', lingkupMateri: 'Tajwid Mad Thabi’i dan Qalqalah; Pesan Optimisme dalam QS Ad-Duha dan Tasbih pada QS Al-A’la', elementName: 'Al-Qur’an dan Hadis', tpName: 'Membaca dengan tajwid serta mengamalkan pesan optimisme dan syukur dari QS Ad-Duha.' },
              { babTitle: 'Bab 2: Allah Maha Mengabulkan Doa & Iman Kepada Qada dan Qadar', lingkupMateri: 'Asmaulhusna Al-Gaffar, Al-Afuww, Al-Wahid, As-Samad; Makna Takdir Mubram dan Muallaq serta Ikhtiar', elementName: 'Akidah', tpName: 'Membedakan qada-qadar dan menghubungkannya dengan sikap ikhtiar, tawakal, dan sabar.' },
              { babTitle: 'Bab 3: Hidup Damai dengan Saling Memaafkan & Menjaga Ekosistem', lingkupMateri: 'Menyatakan Penyesalan dan Memaafkan; Menghindari Ghibah; Ekoteologi Menjaga Kelestarian Lingkungan', elementName: 'Akhlak', tpName: 'Mempraktikkan sikap pemaaf, menjaga lisan dari ghibah, dan kepedulian ekoteologi.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Hukum Halal dan Haram (Makanan, Minuman, dan Perilaku)', lingkupMateri: 'Kriteria Makanan & Minuman Halal-Haram, Sebab Keharaman, serta Penerapannya dalam Jajanan Sehat', elementName: 'Fikih', tpName: 'Menganalisis ketentuan halal dan haram dalam memilih konsumsi dan aktivitas harian.' },
              { babTitle: 'Bab 5: Hadis Tentang Amal Jariyah, Anak Saleh, dan Ilmu Bermanfaat', lingkupMateri: 'Memahami Tiga Amal yang Tidak Putus Pahalanya serta Perencanaan Kontribusi Kebaikan Siswa', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menerapkan pesan hadis amal jariyah dan bakti anak saleh kepada orang tua.' },
              { babTitle: 'Bab 6: Jasa Khulafaurasyidin (Utsman bin Affan & Ali bin Abi Thalib)', lingkupMateri: 'Kodifikasi Al-Qur’an Masa Utsman bin Affan dan Kecerdasan Ilmu serta Keberanian Ali bin Abi Thalib', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis jasa peradaban Khalifah Utsman bin Affan dan Ali bin Abi Thalib.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik memahami ayat Al-Qur’an dan hadis tentang pentingnya iman, takwa, toleransi, cinta tanah air, ilmu pengetahuan, dan pelestarian alam; enam rukun iman; ikhlas, amanah, adil, empati, dan etika digital anti-gibah/bullying; fikih taharah, salat berjamaah, jamak-qasar, sujud, zakat, puasa, penyembelihan; serta peradaban Bani Umayyah, Abbasiyah, dan Islam di Nusantara.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Al-Qur’an dan Sunah Sebagai Pedoman Hidup (QS An-Nisa/4: 59 & QS An-Nahl/16: 64)', lingkupMateri: 'Hukum Bacaan Alif Lam Syamsiyah dan Qamariyah; Kedudukan Al-Qur’an dan Hadis; Semangat Mencintai Ilmu', elementName: 'Al-Qur’an dan Hadis', tpName: 'Membaca tartil dengan hukum alif lam dan menjadikan Al-Qur’an serta hadis pedoman utama hidup.' },
              { babTitle: 'Bab 2: Meneladani Asmaulhusna (Al-Alim, Al-Khabir, As-Sami, Al-Basir) & Hakikat Iman', lingkupMateri: 'Menghayati Kemahatahuan Allah SWT dan Hubungannya dengan Kejujuran, Ketelitian, dan Pengawasan Diri', elementName: 'Akidah', tpName: 'Menghubungkan sifat Al-Alim, Al-Khabir, As-Sami, Al-Basir dengan perilaku jujur dan bertanggung jawab.' },
              { babTitle: 'Bab 3: Menghadirkan Salat dan Zikir dalam Kehidupan (Taharah & Salat Berjamaah)', lingkupMateri: 'Ketentuan Bersuci (Taharah) dari Hadas Kecil/Besar, Salat Fardu Berjamaah, dan Hikmah Zikir', elementName: 'Fikih', tpName: 'Mempraktikkan taharah hadas besar/kecil dan salat berjamaah secara tertib.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Sujud Syukur, Sujud Sahwi, dan Sujud Tilawah', lingkupMateri: 'Sebab, Bacaan, dan Tata Cara Pelaksanaan Sujud Syukur, Sahwi, dan Tilawah dalam Ibadah', elementName: 'Fikih', tpName: 'Mempraktikkan sujud syukur, sujud sahwi, dan sujud tilawah sesuai ketentuan fikih.' },
              { babTitle: 'Bab 5: Membangun Harmoni: Mawas Diri, Menghindari Gibah, dan Tabayun', lingkupMateri: 'Etika Bermedia Sosial, Pencegahan Perundungan/Gibah, serta Prinsip Tabayun atas Berita (QS Al-Hujurat: 6)', elementName: 'Akhlak', tpName: 'Menerapkan etika tabayun dan menjauhi gibah serta perundungan di sekolah dan media sosial.' },
              { babTitle: 'Bab 6: Sejarah Peradaban Islam Masa Bani Umayyah di Damaskus & Andalusia', lingkupMateri: 'Kemajuan Ilmu Pengetahuan, Arsitektur, dan Tata Pemerintahan Bani Umayyah di Damaskus dan Andalusia', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis perkembangan ilmu dan peradaban Islam pada masa Bani Umayyah.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Inspirasi Al-Qur’an: Melestarikan Alam & Menjaga Lingkungan (QS Ar-Rum/30: 41 & QS Az-Zukhruf)', lingkupMateri: 'Hukum Bacaan Ra dan Lam Jalalah; Kerusakan Ekosistem Akibat Ulah Manusia dan Tanggung Jawab Konservasi', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis pesan pelestarian alam dalam QS Ar-Rum: 41 serta hukum bacaan ra dan lam jalalah.' },
              { babTitle: 'Bab 2: Meyakini Kitab-Kitab Allah dan Menjadi Generasi Qur’ani Toleran', lingkupMateri: 'Iman kepada Kitab Allah SWT (Taurat, Zabur, Injil, Al-Qur’an) dan Sikap Moderat Antarumat Beragama', elementName: 'Akidah', tpName: 'Menjelaskan hakikat iman kepada kitab-kitab Allah serta penerapannya dalam toleransi beragama.' },
              { babTitle: 'Bab 3: Menjadi Pribadi Berintegritas dengan Sifat Amanah, Jujur, dan Adil', lingkupMateri: 'Makna Amanah dan Jujur dalam Belajar serta Berorganisasi; Menghindari Perilaku Curang dan Korupsi Dini', elementName: 'Akhlak', tpName: 'Menerapkan sikap amanah dan jujur sebagai fondasi integritas pelajar.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Ibadah Salat Gerhana, Istiska, dan Salat Jenazah', lingkupMateri: 'Ketentuan dan Tata Cara Salat Sunah Kusuf/Khusuf, Istiska, dan Kepedulian Salat Jenazah', elementName: 'Fikih', tpName: 'Mempraktikkan tata cara salat gerhana, istiska, dan salat jenazah dengan tertib.' },
              { babTitle: 'Bab 5: Menumbuhkan Empati, Puasa Sunah, dan Salat Jamak-Qasar', lingkupMateri: 'Rukhsah Salat Jamak dan Qasar dalam Perjalanan; Puasa Sunah Senin-Kamis, Arafah, Asyura', elementName: 'Fikih', tpName: 'Menerapkan ketentuan rukhsah salat jamak-qasar dan hikmah puasa sunah.' },
              { babTitle: 'Bab 6: Masa Keemasan Bani Abbasiyah (Baitul Hikmah & Ilmuwan Muslim)', lingkupMateri: 'Pusat Literasi Baitul Hikmah Baghdad, Ilmuwan Muslim (Al-Khawarizmi, Ibnu Sina, Al-Biruni), dan Inspirasi Riset', elementName: 'Sejarah Peradaban Islam', tpName: 'Mengevaluasi kontribusi ilmuwan muslim masa Bani Abbasiyah bagi peradaban sains dunia.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Al-Qur’an Menginspirasi Semangat Keilmuan (QS Al-Mujadalah/58: 11 & Az-Zumar/39: 9)', lingkupMateri: 'Hukum Waqaf dan Mad; Derajat Orang Beriman dan Berilmu serta Hadis Kewajiban Menuntut Ilmu', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis kemuliaan penuntut ilmu dalam QS Al-Mujadalah: 11 dan hukum bacaan mad/waqaf.' },
              { babTitle: 'Bab 2: Meyakini Hari Akhir, Qada dan Qadar dengan Etos Kerja Optimal', lingkupMateri: 'Fase Perjalanan Akhirat (Yaumul Ba’ats, Hisab, Mizan); Harmoni Takdir dan Ikhtiar Manusia', elementName: 'Akidah', tpName: 'Menghubungkan keimanan kepada hari akhir serta qada-qadar dengan optimisme dan etos kerja.' },
              { babTitle: 'Bab 3: Etika Pergaulan Remaja, Cinta Tanah Air, dan Moderasi Beragama', lingkupMateri: 'Etika Pergaulan Bermartabat, Hubbul Wathan Minal Iman, dan Dialog Harmonis Kebhinekaan', elementName: 'Akhlak', tpName: 'Menerapkan etika pergaulan santun, cinta tanah air, dan sikap moderat.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Fikih Penyembelihan Hewan, Kurban, Akikah, dan Muamalah Dasar', lingkupMateri: 'Syarat Penyembelihan Halal, Ketentuan Kurban dan Akikah, serta Etika Jual Beli Halal Tanpa Riba', elementName: 'Fikih', tpName: 'Menganalisis tata cara penyembelihan halal, kurban, akikah, dan akad jual beli yang sah.' },
              { babTitle: 'Bab 5: Peradaban Islam di Nusantara (Samudera Pasai, Demak, Mataram, Gowa-Tallo, Ternate)', lingkupMateri: 'Saluran Islamisasi Damai (Perdagangan, Pendidikan Pesantren, Seni Budaya) dan Kerajaan Islam Nusantara', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis perkembangan kerajaan dan tradisi Islam yang damai di Nusantara.' },
              { babTitle: 'Bab 6: Kearifan Lokal Bernapas Islam & Proyek Pelayanan Masyarakat', lingkupMateri: 'Akulturasi Seni Budaya Nusantara (Wayang, Sekaten, Grebeg) dan Aksi Sosial Kebajikan Remaja', elementName: 'Sejarah Peradaban Islam', tpName: 'Merefleksikan kearifan lokal Nusantara bernuansa Islam melalui proyek sosial kreatif.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis ayat Al-Qur’an dan hadis tentang kompetisi kebaikan (QS Al-Ma’idah:48), etos kerja, menjauhi pergaulan bebas dan zina (QS Al-Isra’:32); menganalisis syu’abul iman; menghindari sifat berfoya-foya, riya, sum’ah, takabur, dan hasad; fikih muamalah (asuransi, bank, koperasi syariah); serta sejarah dakwah ulama Nusantara.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Kompetisi Kebaikan & Etos Kerja (QS Al-Ma’idah/5: 48 & QS At-Taubah/9: 105)', lingkupMateri: 'Fastabiqul Khairat, Etos Kerja Islami, Tajwid Nun Sukun/Tanwin & Mim Sukun, dan Aktualisasi Prestasi', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis makna fastabiqul khairat dan etos kerja pada QS Al-Ma’idah: 48 dan At-Taubah: 105.' },
              { babTitle: 'Bab 2: Memahami Hakikat dan Mewujudkan Cabang-Cabang Iman (Syu’abul Iman)', lingkupMateri: 'Dimensi Niat Hati (Ma’rifatul Qalbi), Lisan (Iqrar bil Lisan), dan Perbuatan (Amal bil Arkan) dalam Syu’abul Iman', elementName: 'Akidah', tpName: 'Menganalisis implementasi cabang-cabang iman dalam integritas pribadi dan sosial.' },
              { babTitle: 'Bab 3: Menjauhi Pergaulan Bebas & Zina serta Penyakit Hati (Riya, Takabur, Hasad)', lingkupMateri: 'Kandungan QS Al-Isra’/17: 32, Pengendalian Diri Remaja, dan Terapi Menghindari Riya, Sum’ah, dan Hasad', elementName: 'Akhlak', tpName: 'Mengevaluasi bahaya zina serta penyakit hati riya, takabur, dan hasad bagi masa depan generasi.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Fikih Muamalah: Asuransi, Perbankan, dan Koperasi Syariah', lingkupMateri: 'Prinsip Keadilan Ekonomi Islam, Akad Mudharabah/Musyarakah/Murabahah, Takaful, dan Bebas Riba/Gharar/Maysir', elementName: 'Fikih', tpName: 'Menganalisis ketentuan akad asuransi, perbankan, dan koperasi syariah di era ekonomi digital.' },
              { babTitle: 'Bab 5: Meneladani Dakwah Wali Songo & Ulama Penyebar Islam di Nusantara', lingkupMateri: 'Strategi Dakwah Kultural Wali Songo, Kesenian Tradisional, Pesantren, dan Tokoh Ulama Awal Nusantara', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis strategi dakwah kultural damai para Wali Songo dan tokoh ulama Nusantara.' },
              { babTitle: 'Bab 6: Menerapkan Prinsip Kepemimpinan Amanah & Toleransi Berbangsa', lingkupMateri: 'Ukhuwah Islamiyah, Ukhuwah Wathaniyah, dan Etika Bermedia Sosial Berdasarkan Nilai Kejujuran', elementName: 'Akhlak', tpName: 'Menyajikan proyek kampanye toleransi, persaudaraan kebangsaan, dan adab digital.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis QS Ali Imran:190-191 dan Asy-Syura:38 tentang berpikir kritis, iptek, dan musyawarah; larangan khamr/narkoba/judi; cabang iman di era digital dan tanggung jawab hari akhir; etika perdamaian, pencegahan ekstremisme, dan pemanfaatan teknologi; fikih pengurusan jenazah, khutbah/tablig/dakwah, munakahat, dan mawaris; serta peradaban Islam modern dan peran ulama kemerdekaan.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Berpikir Kritis, Mencintai Iptek & Demokrasi Musyawarah (QS Ali Imran: 190-191)', lingkupMateri: 'Tafsir Ulil Albab, Integrasi Iman dan Ilmu Pengetahuan, serta Etika Musyawarah dan Anti-Hoaks (Tabayyun)', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis konsep berpikir kritis Ulil Albab dalam merespons perkembangan sains dan teknologi.' },
              { babTitle: 'Bab 2: Memenuhi Janji, Mensyukuri Nikmat, Menjaga Lisan & Menutup Aib Sesama', lingkupMateri: 'Etika Komitmen dan Integritas Sosial, Menjaga Privasi Orang Lain di Ruang Digital, dan Syukur Nikmat', elementName: 'Akidah', tpName: 'Menghubungkan keimanan dengan komitmen menepati janji serta menjaga lisan dan privasi sesama.' },
              { babTitle: 'Bab 3: Menghindari Perkelahian Pelajar, Khamr, Narkoba, dan Judi Online', lingkupMateri: 'Kajian QS Al-Ma’idah/5: 90-91 tentang Bahaya Khamr/Maysir, Pencegahan Perundungan, dan Rehabilitasi Moral', elementName: 'Akhlak', tpName: 'Menganalisis dampak destruktif narkoba, khamr, dan judi serta merancang langkah pencegahannya.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Fikih Khutbah, Tablig, Dakwah & Pengurusan Jenazah', lingkupMateri: 'Rukun dan Tata Cara Khutbah Jumat, Etika Tablig dan Dakwah Rahmatan lil Alamin, serta Fardhu Kifayah Jenazah', elementName: 'Fikih', tpName: 'Mempraktikkan tata cara khutbah, dakwah santun, dan ketentuan pengurusan jenazah.' },
              { babTitle: 'Bab 5: Peran Tokoh Ulama Nusantara & Gerakan Pembaruan Islam Modern', lingkupMateri: 'Jejak Pemikiran Syaikh Ahmad Khatib, KH Ahmad Dahlan, KH Hasyim Asy’ari, dan Peran Kebangsaan Ulama', elementName: 'Sejarah Peradaban Islam', tpName: 'Menganalisis peran organisasi dan tokoh ulama dalam kebangkitan pendidikan dan kemerdekaan Indonesia.' },
              { babTitle: 'Bab 6: Moderasi Beragama & Etika Pemanfaatan Kecerdasan Artifisial', lingkupMateri: 'Prinsip Wasathiyah Islam (Tawassuth, Tawazun, I’tidal, Tasamuh) dan Etika AI dalam Kehidupan Modern', elementName: 'Akhlak', tpName: 'Menerapkan nilai moderasi beragama dan etika tanggung jawab dalam memanfaatkan teknologi AI.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Sabar Menghadapi Musibah & Melestarikan Lingkungan (QS Al-Baqarah: 155-156)', lingkupMateri: 'Keteguhan Iman Menghadapi Ujian, Mitigasi Bencana Berbasis Solidaritas, dan Ekoteologi Islam', elementName: 'Al-Qur’an dan Hadis', tpName: 'Menganalisis pesan kesabaran, ketangguhan mental, dan kepedulian ekologis dalam Al-Qur’an.' },
              { babTitle: 'Bab 2: Inovasi dan Etika Berorganisasi serta Etos Keunggulan Beriman', lingkupMateri: 'Keseimbangan Ilmu, Iman, dan Amal Saleh; Menjauhi Sikap Munafik, Keras Hati, dan Keras Kepala', elementName: 'Akidah', tpName: 'Menganalisis peran iman dan inovasi amal saleh dalam membangun peradaban unggul.' },
              { babTitle: 'Bab 3: Etika Pergaulan Berkeadaban & Kerja Keras Meraih Kesuksesan Halalan Thayyiban', lingkupMateri: 'Integritas Profesi, Etika Kepemimpinan Muda, dan Tanggung Jawab Sosial Menjaga Perdamaian Dunia', elementName: 'Akhlak', tpName: 'Merumuskan komitmen etika profesi dan kepemimpinan yang adil serta anti-kekerasan.' },
            ],
            sem2: [
              { babTitle: 'Bab 4: Fikih Munakahat (Pernikahan) & Hukum Waris (Mawaris / Faraid)', lingkupMateri: 'Tujuan, Rukun, dan Hikmah Pernikahan dalam Islam; Keadilan Pembagian Harta Waris dan Kesejahteraan Keluarga', elementName: 'Fikih', tpName: 'Menganalisis ketentuan fikih munakahat dan prinsip keadilan dalam pembagian mawaris.' },
              { babTitle: 'Bab 5: Peradaban Islam Dunia Modern & Kontribusi Intelektual Kontemporer', lingkupMateri: 'Perkembangan Dunia Islam di Berbagai Benua, Organisasi Kerja Sama Islam, dan Tantangan Globalisasi', elementName: 'Sejarah Peradaban Islam', tpName: 'Mengevaluasi dinamika peradaban Islam kontemporer dan peluang kontribusi pelajar global.' },
              { babTitle: 'Bab 6: Proyek Pengabdian Komunitas Berbasis Ekoteologi & Moderasi', lingkupMateri: 'Desain Aksi Nyata Kepedulian Sosial, Filantropi Remaja, dan Pelestarian Lingkungan Sekolah/Masyarakat', elementName: 'Akhlak', tpName: 'Menyajikan laporan proyek pengabdian masyarakat berbasis moderasi dan ekoteologi.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Agama Kristen & Budi Pekerti',
    elements: [
      {
        name: 'Allah Berkarya',
        descriptionByPhase: {
          A: 'Mengenal Allah sebagai Pencipta dan Pemelihara seluruh alam, manusia, keluarga, serta mengucap syukur melalui doa dan pujian.',
          B: 'Memahami karya Allah yang menciptakan, memelihara, menyelamatkan melalui Yesus Kristus, dan membaharui melalui Roh Kudus.',
          C: 'Menganalisis karya Allah Pencipta, Pemelihara, Penyelamat, dan Pembaharu serta peran Allah dalam sejarah keselamatan.',
          D: 'Memahami karya Allah dalam sejarah umat manusia, pengampunan dosa, penyelamatan dalam Yesus Kristus, serta pemeliharaan Roh Kudus.',
          E: 'Menganalisis karya Allah yang memelihara dan membaharui kehidupan remaja, gereja, ilmu pengetahuan, dan teknologi.',
          F: 'Menganalisis karya Allah sebagai Pembaharu dalam kehidupan keluarga Kristen, demokrasi, HAM, keadilan, dan perdamaian dunia.',
        },
      },
      {
        name: 'Manusia dan Nilai-Nilai Kristiani',
        descriptionByPhase: {
          A: 'Memahami diri sebagai ciptaan Tuhan yang istimewa, merawat tubuh, bersikap jujur, taat kepada orang tua, dan mengasihi sesama.',
          B: 'Memahami nilai kasih, pengampunan, kerendahan hati, kejujuran, dan tanggung jawab terhadap sesama serta diri sendiri.',
          C: 'Mempraktikkan nilai-nilai Kristiani (buah Roh: kasih, sukacita, damai sejahtera, kesabaran, kemurahan) dan hidup berdisiplin.',
          D: 'Memahami tanggung jawab remaja Kristen bertumbuh menjadi dewasa, hidup berpengharapan, setia beribadah, dan berintegritas moral.',
          E: 'Menganalisis kedewasaan iman, identitas diri remaja Kristen, pergaulan sehat, serta nilai kasih dalam keluarga dan sekolah.',
          F: 'Menganalisis tanggung jawab orang percaya terhadap panggilan hidup berkeluarga, etika profesi, dan integritas moral di era digital.',
        },
      },
      {
        name: 'Gereja dan Masyarakat Majemuk',
        descriptionByPhase: {
          A: 'Mengenal gereja sebagai persekutuan yang beribadah dan hidup rukun dengan teman yang berbeda latar belakang.',
          B: 'Memahami tugas gereja dalam melayani sesama serta membangun kerukunan di tengah keragaman suku dan agama.',
          C: 'Menganalisis peran gereja yang inklusif, melayani sesama yang menderita, dan membangun toleransi di masyarakat majemuk.',
          D: 'Memahami gereja yang hidup, melayani, bersaksi, dan berperan aktif mewujudkan moderasi beragama serta solidaritas sosial.',
          E: 'Menganalisis peran gereja dan pemuda Kristen sebagai pembawa damai di tengah masyarakat majemuk Indonesia.',
          F: 'Menganalisis panggilan gereja memperjuangkan keadilan sosial, demokrasi, HAM, dan dialog lintas iman dalam masyarakat majemuk.',
        },
      },
      {
        name: 'Alam dan Lingkungan Hidup',
        descriptionByPhase: {
          A: 'Mengagumi keindahan alam ciptaan Tuhan dan mempraktikkan tindakan sederhana merawat tanaman, hewan, dan kebersihan.',
          B: 'Memahami tanggung jawab manusia menjaga kelestarian alam ciptaan Tuhan agar tetap bersih dan lestari.',
          C: 'Menganalisis penyebab kerusakan alam serta merancang aksi nyata pelestarian lingkungan hidup sebagai mandat Allah.',
          D: 'Mengevaluasi sikap manusia terhadap alam dan melaksanakan aksi nyata konservasi lingkungan hidup di sekolah dan rumah.',
          E: 'Menganalisis tanggung jawab ekologis remaja Kristen dalam mengatasi krisis iklim dan gaya hidup ramah lingkungan.',
          F: 'Merancang proyek kepedulian lingkungan berkelanjutan sebagai wujud ketaatan terhadap mandat pemeliharaan ciptaan Tuhan.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal Allah sebagai Pencipta dan Pemelihara, memahami diri sebagai ciptaan istimewa, menghormati orang tua, hidup rukun dengan teman berbeda latar belakang, dan merawat alam ciptaan Tuhan.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Aku Ciptaan Allah yang Istimewa (Anggota Tubuh & Rasa Syukur)', lingkupMateri: 'Allah Pencipta Manusia; Mengenal Panca Indra dan Anggota Tubuh; Merawat Kebersihan Tubuh Sebagai Syukur', elementName: 'Allah Berkarya', tpName: 'Mengenal diri sebagai ciptaan Allah yang berharga dan bersyukur atas anggota tubuh.' },
              { babTitle: 'Bab 2: Kasih Allah Melalui Keluarga & Hormat kepada Orang Tua', lingkupMateri: 'Peran Ayah, Ibu, Kakak, Adik; Membiasakan Ketaatan, Ucapan Terima Kasih, dan Doa Keluarga', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menunjukkan rasa hormat, ketaatan, dan kasih sayang kepada anggota keluarga.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengenal Rumah Ibadah & Hidup Rukun dengan Semua Teman', lingkupMateri: 'Kebiasaan Berdoa dan Memuji Tuhan; Kerukunan Bermain Bersama Teman Tanpa Membeda-bedakan', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Mempraktikkan doa sederhana dan hidup rukun dengan teman di kelas.' },
              { babTitle: 'Bab 4: Alam Ciptaan Allah yang Indah & Cara Merawatnya', lingkupMateri: 'Matahari, Bulan, Bintang, Tumbuhan, dan Hewan Ciptaan Allah; Menyiram Tanaman dan Tidak Membuang Sampah', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Menyebutkan ciptaan Tuhan dan mempraktikkan cara merawat tanaman serta kebersihan.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Allah Pemelihara Hidupku & Penolong dalam Kesusahan', lingkupMateri: 'Pemeliharaan Allah atas Keluarga, Kesehatan, dan Kebutuhan Sehari-hari; Sikap Percaya dan Bersyukur', elementName: 'Allah Berkarya', tpName: 'Menceritakan bukti pemeliharaan Allah dalam kehidupan sehari-hari.' },
              { babTitle: 'Bab 2: Jujur, Disiplin, dan Saling Mengampuni di Rumah & Sekolah', lingkupMateri: 'Kisah Teladan Kejujuran, Meminta Maaf dan Memberi Maaf, serta Disiplin Belajar', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Membiasakan sikap jujur, disiplin, dan mau memaafkan teman.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Aku Rajin Beribadah & Mengasihi Tetangga yang Berbeda', lingkupMateri: 'Makna Kebersamaan di Sekolah Minggu/Gereja dan Sikap Ramah terhadap Tetangga Berbeda Agama', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menunjukkan sikap ramah dan tolong-menolong kepada tetangga dan teman berbeda agama.' },
              { babTitle: 'Bab 4: Menjaga Kebersihan Sungai, Taman, dan Menyayangi Hewan', lingkupMateri: 'Tanggung Jawab Menjaga Alam Ciptaan Allah dari Pencemaran dan Aksi Merawat Hewan/Tumbuhan', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Melakukan aksi nyata menjaga kebersihan lingkungan sekolah dan merawat tumbuhan.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami karya Allah yang menciptakan, menyelamatkan, dan membaharui; mempraktikkan kasih, pengampunan, kerendahan hati; memahami tugas gereja melayani sesama dalam keberagaman; dan menjaga kelestarian alam.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Allah Pencipta Langit, Bumi, dan Keragaman Suku Bangsa', lingkupMateri: 'Kisah Penciptaan dalam Kitab Kejadian; Menghargai Keberagaman Suku, Bahasa, dan Talenta Teman', elementName: 'Allah Berkarya', tpName: 'Menghargai karya penciptaan Allah dalam keragaman manusia dan alam.' },
              { babTitle: 'Bab 2: Kasih dan Pengampunan dalam Pergaulan Sehari-hari', lingkupMateri: 'Ajaran Yesus tentang Mengasihi Sesama dan Mengampuni Tanpa Dendam; Hidup Rukun di Kelas', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Mempraktikkan sikap kasih dan pengampunan kepada sesama.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Melayani Tuhan dan Sesama di Tengah Keberagaman', lingkupMateri: 'Makna Melayani dengan Sukacita, Membantu Teman yang Kesulitan, dan Toleransi di Sekolah', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menunjukkan tindakan pelayanan sederhana kepada teman yang membutuhkan.' },
              { babTitle: 'Bab 4: Pemeliharaan Allah atas Ekosistem & Tanggung Jawabku', lingkupMateri: 'Hemat Air dan Listrik, Merawat Tanaman Peneduh, dan Menjaga Kebersihan Alam', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Menerapkan kebiasaan hemat sumber daya dan menjaga kebersihan lingkungan.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Karya Penyelamatan Allah dalam Yesus Kristus & Pembaharuan Roh Kudus', lingkupMateri: 'Makna Kasih Allah Menyelamatkan Manusia, Mukjizat Yesus, dan Pertumbuhan Iman Anak', elementName: 'Allah Berkarya', tpName: 'Memahami karya penyelamatan Allah dalam Yesus Kristus bagi manusia.' },
              { babTitle: 'Bab 2: Kerendahan Hati, Kejujuran, dan Ketaatan Berdasarkan Nilai Kristiani', lingkupMateri: 'Menghindari Kesombongan, Membiasakan Amanah dan Kejujuran, serta Tanggung Jawab Belajar', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menerapkan kerendahan hati dan kejujuran dalam kehidupan harian.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Gereja yang Melayani & Membangun Persaudaraan Lintas Agama', lingkupMateri: 'Tugas Pelayanan Diakonia Gereja, Empati bagi Korban Bencana, dan Harmoni Masyarakat Majemuk', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menjelaskan peran gereja melayani sesama dan membangun persaudaraan lintas iman.' },
              { babTitle: 'Bab 4: Mengelola Sampah dan Menjaga Keutuhan Alam Ciptaan', lingkupMateri: 'Dampak Pencemaran Plastik, Praktik 3R (Reduce, Reuse, Recycle), dan Penghijauan Sekolah', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Melaksanakan aksi nyata pengelolaan sampah dan penghijauan di lingkungan sekolah.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik menganalisis karya Allah Pencipta, Pemelihara, Penyelamat, dan Pembaharu; mempraktikkan buah Roh dan hidup berdisiplin; menganalisis peran gereja yang inklusif dalam masyarakat majemuk; serta merancang aksi nyata pelestarian lingkungan hidup.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Allah Pemelihara & Penyelamat dalam Pergumulan Hidup', lingkupMateri: 'Kisah Pemeliharaan Allah dalam Alkitab dan Kesaksian Hidup Sehari-hari; Hidup Berpengharapan', elementName: 'Allah Berkarya', tpName: 'Menganalisis bentuk pemeliharaan dan penyelamatan Allah dalam kehidupan sehari-hari.' },
              { babTitle: 'Bab 2: Mengalami Pembaharuan Hidup & Berbuah dalam Roh Kudus', lingkupMateri: 'Sembilan Buah Roh (Kasih, Sukacita, Damai Sejahtera, Kesabaran, Kemurahan, Kebaikan, Kesetiaan, Kelemahlembutan, Penguasaan Diri)', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Mempraktikkan karakter buah Roh Kudus dalam pergaulan di rumah dan sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Gereja yang Inklusif, Toleran, dan Peduli Sesama', lingkupMateri: 'Makna Persahabatan Lintas Suku dan Agama, Anti-Perundungan, dan Pelayanan Kasih', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menunjukkan sikap inklusif dan menolak perundungan dalam masyarakat majemuk.' },
              { babTitle: 'Bab 4: Manusia Mitra Allah Memelihara Keutuhan Ciptaan', lingkupMateri: 'Analisis Dampak Kerusakan Hutan dan Air serta Proyek Pelestarian Alam Sekolah', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Merancang aksi nyata konservasi lingkungan sebagai mitra pemeliharaan ciptaan Allah.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Ibadah yang Sejati & Karya Allah Membaharui Manusia', lingkupMateri: 'Makna Ibadah dalam Kejujuran Hidup dan Pelayanan Kasih (Roma 12: 1-2); Pertumbuhan Iman', elementName: 'Allah Berkarya', tpName: 'Menghubungkan ibadah ritual dengan kesalehan sosial dan pembaharuan hidup.' },
              { babTitle: 'Bab 2: Disiplin, Tanggung Jawab, dan Mengatasi Tantangan Era Digital', lingkupMateri: 'Integritas Pelajar, Etika Menggunakan Gawai dan Media Sosial secara Bijak, serta Mempersiapkan Transisi ke SMP', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menerapkan disiplin diri dan etika Kristiani dalam memanfaatkan media digital.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Saling Melayani & Membangun Perdamaian di Tengah Perbedaan', lingkupMateri: 'Dialog Harmonis, Solidaritas Sosial bagi Sesama yang Rentan, dan Cinta Tanah Air', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Berperan aktif membangun perdamaian dan solidaritas sosial di komunitas sekolah.' },
              { babTitle: 'Bab 4: Tanggung Jawab Ekologis Menghadapi Perubahan Iklim', lingkupMateri: 'Aksi Konservasi Energi, Pengurangan Jejak Plastik, dan Kampanye Cinta Alam Ciptaan Tuhan', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Melaksanakan proyek kampanye pelestarian alam menghadapi perubahan iklim.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik memahami karya Allah dalam pengampunan dosa, penyelamatan dalam Yesus Kristus, dan karya Roh Kudus; tanggung jawab remaja bertumbuh dewasa dan berintegritas; gereja yang hidup melayani dalam moderasi beragama; serta konservasi lingkungan hidup.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Allah Terus Berkarya Menciptakan dan Memelihara Alam & Manusia', lingkupMateri: 'Makna Allah Mencipta dan Memelihara Alam Semesta serta Ketergantungan Manusia pada Karya Allah', elementName: 'Allah Berkarya', tpName: 'Menganalisis bukti pemeliharaan Allah dalam hidup pribadi dan sejarah umat manusia.' },
              { babTitle: 'Bab 2: Pengampunan Allah & Nilai Kerendahan Hati Remaja Kristen', lingkupMateri: 'Anugerah Pengampunan dalam Yesus Kristus; Praktik Mengampuni, Kerendahan Hati, dan Hati Nurani', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Mempraktikkan pengampunan dan suara hati yang benar dalam kehidupan remaja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Solidaritas Sosial & Hidup Toleran dalam Masyarakat Majemuk', lingkupMateri: 'Kisah Orang Samaria yang Murah Hati; Solidaritas Lintas Iman dan Anti-Diskriminasi di Sekolah', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menerapkan solidaritas kemanusiaan dan sikap toleran tanpa membeda-bedakan latar belakang.' },
              { babTitle: 'Bab 4: Menjaga Kelestarian Alam Sebagai Wujud Syukur kepada Sang Pencipta', lingkupMateri: 'Mandat Budaya (Kejadian 1:28 & 2:15) untuk Mengusahakan dan Memelihara Bumi secara Lestari', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Melakukan aksi konservasi air, tanah, dan tanaman di lingkungan sekitar.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Yesus Kristus Teladan Hidup & Karya Roh Kudus Membaharui Remaja', lingkupMateri: 'Peran Roh Kudus Menuntun Remaja Bertumbuh dalam Iman, Pengharapan, dan Kasih', elementName: 'Allah Berkarya', tpName: 'Menganalisis karya Roh Kudus yang memberi kekuatan dalam menghadapi pergumulan remaja.' },
              { babTitle: 'Bab 2: Hidup Berpengharapan, Disiplin, dan Setia Beribadah di Era Digital', lingkupMateri: 'Mengatasi Rasa Putus Asa dengan Pengharapan Iman; Disiplin Rohani dan Etika Pergaulan Remaja', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menunjukkan sikap hidup berpengharapan, berdoa, dan berintegritas di era digital.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Gereja yang Hidup, Bersaksi, dan Melayani Sesama', lingkupMateri: 'Panggilan Gereja (Koinonia, Marturia, Diakonia) serta Peran Remaja dalam Pelayanan Masyarakat', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Berpartisipasi aktif dalam kegiatan pelayanan sosial gereja dan masyarakat.' },
              { babTitle: 'Bab 4: Etika Ekologis: Mengatasi Pencemaran & Gaya Hidup Berkelanjutan', lingkupMateri: 'Evaluasi Gaya Hidup Konsumtif terhadap Kerusakan Alam dan Aksi Ramah Lingkungan', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Merancang proyek perubahan gaya hidup ramah lingkungan di komunitas sekolah.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Makna Gereja yang Membaharui & Pemeliharaan Allah Sepanjang Masa', lingkupMateri: 'Karya Allah Membaharui Umat Percaya dan Harapan Masa Depan dalam Rencana Allah', elementName: 'Allah Berkarya', tpName: 'Mengevaluasi karya pembaharuan Allah dalam diri, gereja, dan masyarakat.' },
              { babTitle: 'Bab 2: Bertumbuh Menjadi Remaja Dewasa, Jujur, dan Bertanggung Jawab', lingkupMateri: 'Ciri Kedewasaan Fisik, Emosional, Intelektual, dan Spiritual; Menghindari Kenakalan Remaja dan Narkoba', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menunjukkan kedewasaan iman, emosi, dan tanggung jawab moral sebagai pelajar.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Moderasi Beragama & Peran Pelajar Kristen dalam Kerukunan Bangsa', lingkupMateri: 'Dialog Antarumat Beragama, Anti-Intoleransi, dan Kontribusi Pemuda Membangun Perdamaian', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menerapkan prinsip moderasi beragama dalam pergaulan masyarakat majemuk.' },
              { babTitle: 'Bab 4: Tanggung Jawab Generasi Muda Menjaga Keberlanjutan Bumi', lingkupMateri: 'Proyek Pelestarian Ekosistem Lokal dan Advokasi Lingkungan Bersih', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Melaksanakan proyek advokasi dan aksi nyata pelestarian lingkungan sekolah.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis karya Allah memelihara dan membaharui kehidupan remaja, gereja, ilmu pengetahuan, dan teknologi; kedewasaan iman, identitas diri, dan pergaulan sehat; peran pemuda Kristen sebagai pembawa damai dalam masyarakat majemuk; serta tanggung jawab ekologis mengatasi krisis iklim.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Karya Allah Membaharui Kehidupan & Pertumbuhan Iman Menuju Dewasa', lingkupMateri: 'Makna Dewasa dalam Iman, Emosi, Intelektual, dan Spiritual; Panggilan Allah atas Hidup Remaja', elementName: 'Allah Berkarya', tpName: 'Menganalisis ciri kedewasaan diri menyeluruh berdasarkan nilai-nilai iman Kristen.' },
              { babTitle: 'Bab 2: Identitas Remaja Kristen, Kesetiaan, dan Pergaulan Sehat Bermartabat', lingkupMateri: 'Membangun Identitas Diri yang Sehat, Nilai Kesetiaan, Keadilan, dan Batas Sehat Pergaulan Remaja', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menerapkan prinsip kesetiaan, kasih, dan etika pergaulan sehat dalam kehidupan SMA.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Roh Kudus Membaharui Gereja & Pemuda Pembawa Damai di Masyarakat Majemuk', lingkupMateri: 'Peran Roh Kudus dalam Gereja; Menjadi Agen Perdamaian dan Kebhinekaan di Indonesia', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Merancang aksi dialog dan persaudaraan pemuda lintas iman di sekolah.' },
              { babTitle: 'Bab 4: Iman, Ilmu Pengetahuan, Teknologi, dan Tanggung Jawab Krisis Iklim', lingkupMateri: 'Sikap Kritis terhadap Iptek dan AI; Gaya Hidup Ramah Lingkungan Mengatasi Perubahan Iklim', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Mengevaluasi pemanfaatan teknologi secara etis dan melakukan aksi mitigasi krisis iklim.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis karya Allah Pembaharu dalam keluarga Kristen, demokrasi, HAM, keadilan, dan perdamaian dunia; tanggung jawab panggilan hidup berkeluarga dan etika profesi era digital; panggilan gereja memperjuangkan keadilan sosial dan dialog lintas iman; serta proyek kepedulian lingkungan berkelanjutan.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Allah Pembaharu Keluarga Kristen & Pendidikan Karakter dalam Keluarga', lingkupMateri: 'Fondasi Pernikahan dan Keluarga Kristen Menurut Alkitab; Peran Orang Tua dan Anak di Era Digital', elementName: 'Allah Berkarya', tpName: 'Menganalisis peran keluarga sebagai gereja mini dan tempat bertumbuhnya nilai-nilai Kristiani.' },
              { babTitle: 'Bab 2: Hubungan Iman, Kebudayaan, Ilmu Pengetahuan, dan Etika Digital', lingkupMateri: 'Sikap Kristen terhadap Perkembangan Kebudayaan dan Sains; Etika Berkomunikasi di Ruang Siber', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Mengevaluasi interaksi antara iman, kebudayaan, ilmu pengetahuan, dan etika digital.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Gereja, Demokrasi, dan Solidaritas Kemanusiaan', lingkupMateri: 'Nilai Demokrasi Berdasarkan Prinsip Kesetaraan Ciptaan Allah; Pelayanan bagi Kelompok Rentan', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menganalisis kontribusi gereja dan warga Kristen dalam kehidupan berdemokrasi yang bermartabat.' },
              { babTitle: 'Bab 4: Tanggung Jawab Ekologis dalam Pembangunan Berkelanjutan', lingkupMateri: 'Keseimbangan Kemajuan Ekonomi dan Kelestarian Ekosistem Alam Sebagai Wujud Iman', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Merancang solusi ekologis untuk pembangunan berkelanjutan di komunitas lokal.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Karya Allah dalam Penegakan Keadilan, Hak Asasi Manusia (HAM), dan Demokrasi', lingkupMateri: 'Perspektif Iman Kristen tentang Martabat Manusia, HAM, Anti-Diskriminasi, dan Keadilan Sosial', elementName: 'Allah Berkarya', tpName: 'Menganalisis landasan teologis penegakan HAM, keadilan, dan demokrasi di Indonesia.' },
              { babTitle: 'Bab 2: Panggilan Profesi, Integritas Kerja, dan Persiapan Masa Depan', lingkupMateri: 'Etika Profesi, Anti-Korupsi, Kejujuran Akademik, dan Panggilan Pengabdian di Dunia Kerja/Kampus', elementName: 'Manusia dan Nilai-Nilai Kristiani', tpName: 'Menyusun rencana panggilan hidup dan komitmen etika profesi yang berintegritas.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pembawa Damai Sejahtera (Shalom) & Dialog Lintas Iman Global', lingkupMateri: 'Membangun Perdamaian Dunia, Resolusi Konflik Nir-Kekerasan, dan Persahabatan Lintas Iman', elementName: 'Gereja dan Masyarakat Majemuk', tpName: 'Menerapkan strategi resolusi konflik damai dan dialog lintas iman dalam masyarakat.' },
              { babTitle: 'Bab 4: Proyek Kepedulian Lingkungan Berkelanjutan & Pelayanan Masyarakat', lingkupMateri: 'Implementasi Proyek Kolaboratif Konservasi Lingkungan dan Bakti Sosial Masyarakat', elementName: 'Alam dan Lingkungan Hidup', tpName: 'Menyajikan laporan proyek pelayanan sosial dan pelestarian alam berkelanjutan.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Agama Katolik & Budi Pekerti',
    elements: [
      {
        name: 'Pribadi Peserta Didik',
        descriptionByPhase: {
          A: 'Mengenal diri sebagai pribadi yang unik, bersyukur atas tubuh dan keluarga, serta berkembang dalam kasih Tuhan.',
          B: 'Memahami keunikan diri sebagai citra Allah (Imago Dei) dengan segala bakat dan keterbatasan untuk dikembangkan.',
          C: 'Memahami diri sebagai laki-laki atau perempuan yang bermartabat setara, dipanggil mengembangkan talenta bersama sesama.',
          D: 'Memahami jati diri sebagai remaja Katolik yang bermartabat citra Allah, bertanggung jawab dalam pergaulan dan cita-cita.',
          E: 'Menganalisis keunikan diri, kesetaraan gender, suara hati yang benar, dan sikap kritis terhadap media massa/digital.',
          F: 'Menganalisis panggilan hidup pribadi dalam membangun masa depan, pilihan profesi/perkawinan/imamat, dan integritas moral.',
        },
      },
      {
        name: 'Yesus Kristus',
        descriptionByPhase: {
          A: 'Mengenal kisah kelahiran, karya kasih, wafat, dan kebangkitan Yesus sebagai Sahabat dan Juru Selamat.',
          B: 'Memahami karya keselamatan Allah dalam Perjanjian Lama (Abraham, Musa, Daud) yang berpuncak pada Yesus Kristus.',
          C: 'Memahami karya Yesus mewartakan Kerajaan Allah melalui perumpamaan, mukjizat, sengsara, wafat, dan kebangkitan-Nya.',
          D: 'Memahami Yesus Kristus sebagai Allah yang menjelma menjadi manusia, Sang Juru Selamat, dan teladan kasih yang mengampuni.',
          E: 'Menganalisis Kitab Suci dan Tradisi Suci sebagai sumber iman serta pribadi Yesus sebagai sahabat sejati dan pembebas.',
          F: 'Menganalisis Kerajaan Allah yang diperjuangkan Yesus dan penerapannya dalam gerakan kasih serta pembelaan martabat manusia.',
        },
      },
      {
        name: 'Gereja',
        descriptionByPhase: {
          A: 'Mengenal kebiasaan berdoa (Tanda Salib, Bapa Kami, Salam Maria) serta hidup rukun bersama umat dan teman.',
          B: 'Memahami sakramen inisiasi (Baptis, Ekaristi, Krisma) serta tugas gereja mewartakan sukacita Injil.',
          C: 'Memahami ciri-ciri Gereja (Satu, Kudus, Katolik, Apostolik) dan karya pelayanan Gereja bagi kaum kecil dan miskin.',
          D: 'Memahami Gereja sebagai paguyuban umat beriman dengan panca tugasnya (Liturgia, Kerygma, Diakonia, Koinonia, Martyria).',
          E: 'Menganalisis Gereja sebagai Umat Allah dan Persekutuan Terbuka dengan Hierarki, kaum awam, dan tarekat hidup bakti.',
          F: 'Menganalisis Ajaran Sosial Gereja (ASG), peran kaum awam dalam dunia modern, dan sifat Gereja yang dialogis dan misioner.',
        },
      },
      {
        name: 'Masyarakat',
        descriptionByPhase: {
          A: 'Membiasakan sikap jujur, rukun, tolong-menolong di rumah dan sekolah, serta merawat alam sekitar.',
          B: 'Mempraktikkan sepuluh perintah Allah dan ajaran kasih dalam membangun kerukunan dengan sesama berbeda agama.',
          C: 'Menganalisis tantangan masyarakat dan mewujudkan keadilan, kejujuran, toleransi, dan pelestarian lingkungan hidup.',
          D: 'Mewujudkan sikap toleransi, cinta tanah air, kejujuran, dan kepedulian ekologis sesuai ajaran Gereja dan Pancasila.',
          E: 'Menganalisis persoalan etika kontemporer remaja dan membangun solidaritas kemanusiaan di tengah masyarakat majemuk.',
          F: 'Menganalisis keterlibatan umat Katolik membangun bangsa: HAM, keadilan sosial, moderasi beragama, dan keutuhan ciptaan.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal diri sebagai ciptaan Tuhan yang dikasihi, mengenal kelahiran-wafat-kebangkitan Yesus, membiasakan doa dasar Katolik (Tanda Salib, Bapa Kami, Salam Maria), dan berbuat baik kepada sesama serta alam.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Aku Pribadi yang Unik & Dikasihi Tuhan Bersama Keluargaku', lingkupMateri: 'Keunikan Diri dan Anggota Tubuh Ciptaan Tuhan; Kasih Orang Tua dan Bersyukur Melalui Doa', elementName: 'Pribadi Peserta Didik', tpName: 'Mengenal diri sebagai ciptaan Tuhan yang unik dan bersyukur atas keluarga.' },
              { babTitle: 'Bab 2: Mengenal Tanda Salib, Doa Bapa Kami, dan Doa Salam Maria', lingkupMateri: 'Makna Tanda Salib, Doa Harian Sebelum Belajar dan Makan, serta Sikap Berdoa yang Hormat', elementName: 'Gereja', tpName: 'Mempraktikkan Tanda Salib serta mendaraskan doa Bapa Kami dan Salam Maria.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kabar Gembira Kelahiran Yesus & Kasih Yesus Kepada Anak-Anak', lingkupMateri: 'Kisah Natal Kelahiran Yesus di Betlehem, Gembala, dan Yesus Sahabat Anak-Anak', elementName: 'Yesus Kristus', tpName: 'Menceritakan kisah kelahiran Yesus dan kasih-Nya kepada anak-anak.' },
              { babTitle: 'Bab 4: Hidup Rukun, Jujur, dan Merawat Lingkungan Ciptaan Tuhan', lingkupMateri: 'Berbagi dengan Teman, Meminta Maaf, Menyayangi Hewan dan Tanaman di Sekitar Sekolah', elementName: 'Masyarakat', tpName: 'Membiasakan sikap rukun, berbagi, dan merawat tanaman sekitar.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Bertumbuh dalam Kasih Keluarga, Tetangga, dan Teman Sekolah', lingkupMateri: 'Keterlibatan dalam Tugas Rumah, Menghormati Guru, dan Bersahabat Tanpa Memilih-milih', elementName: 'Pribadi Peserta Didik', tpName: 'Menunjukkan sikap hormat dan kerja sama dengan keluarga serta teman.' },
              { babTitle: 'Bab 2: Perjalanan Iman Abraham & Karya Kasih Yesus Mengajar dan Menyembuhkan', lingkupMateri: 'Ketaatan Bapa Abraham dan Teladan Kasih Yesus Membantu Orang yang Menderita', elementName: 'Yesus Kristus', tpName: 'Meneladani iman Abraham dan tindakan kasih Yesus terhadap sesama.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Iman, Harapan, dan Kasih dalam Kebersamaan Gereja', lingkupMateri: 'Kebiasaan Mengikuti Perayaan Ekaristi/Ibadah Minggu dan Saling Mendoakan dalam Gereja', elementName: 'Gereja', tpName: 'Menunjukkan keterlibatan gembira dalam doa dan perayaan iman bersama gereja.' },
              { babTitle: 'Bab 4: Bertanggung Jawab Merawat Bumi & Rukun di Tengah Keberagaman', lingkupMateri: 'Menjaga Kebersihan Rumah-Sekolah, Hemat Air, dan Ramah kepada Teman Berbeda Agama', elementName: 'Masyarakat', tpName: 'Melakukan tindakan merawat lingkungan dan bersikap ramah lintas agama.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami diri sebagai citra Allah (Imago Dei), kisah keselamatan Perjanjian Lama menuju Yesus Kristus, sakramen inisiasi dan perayaan iman Gereja, serta mengamalkan Sepuluh Perintah Allah.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Aku Citra Allah yang Mampu Berkembang Bersama Sesama', lingkupMateri: 'Mengenal Kemampuan dan Keterbatasan Diri Sebagai Citra Allah serta Bersyukur atas Bakat', elementName: 'Pribadi Peserta Didik', tpName: 'Mengembangkan bakat diri sebagai ungkapan syukur atas citra Allah.' },
              { babTitle: 'Bab 2: Tokoh-Tokoh Perjanjian Lama (Musa, Yusuf, Yohanes Pembaptis)', lingkupMateri: 'Kisah Musa Membebaskan Bangsa Israel, Pengampunan Yusuf, dan Kesaksian Yohanes Pembaptis', elementName: 'Yesus Kristus', tpName: 'Menceritakan keteladanan iman tokoh-tokoh Perjanjian Lama.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengenal Sakramen Baptis, Tobat, dan Ekaristi dalam Gereja', lingkupMateri: 'Makna Sakramen Baptis, Pengampunan dalam Sakramen Tobat, dan Perayaan Ekaristi', elementName: 'Gereja', tpName: 'Menjelaskan makna sakramen inisiasi dan pertobatan dalam hidup beriman.' },
              { babTitle: 'Bab 4: Melestarikan Alam, Tradisi Budaya, dan Kerukunan Tetangga', lingkupMateri: 'Menghargai Kekayaan Budaya Nusantara dan Menjaga Lingkungan Hidup Bersih', elementName: 'Masyarakat', tpName: 'Mempraktikkan penghargaan atas keragaman budaya dan lingkungan.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Pribadi Laki-Laki dan Perempuan Sederajat Sebagai Citra Allah', lingkupMateri: 'Keunikan dan Kesetaraan Martabat Laki-Laki dan Perempuan; Saling Menghormati dalam Pergaulan', elementName: 'Pribadi Peserta Didik', tpName: 'Menghargai keunikan dan kesetaraan diri serta teman sebagai citra Allah.' },
              { babTitle: 'Bab 2: Sepuluh Perintah Allah & Ajaran Yesus Mengasihi Allah dan Sesama', lingkupMateri: 'Makna Dasa Firman Allah serta Perintah Kasih Tertinggi dalam Injil Yesus Kristus', elementName: 'Yesus Kristus', tpName: 'Menjelaskan isi Sepuluh Perintah Allah dan hukum kasih dalam kehidupan sehari-hari.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Cara Hidup Jemaat Perdana & Doa Sebagai Nafas Iman Orang Beriman', lingkupMateri: 'Kebersamaan Jemaat Perdana dalam Doa, Berbagi, dan Perayaan Liturgi Gereja', elementName: 'Gereja', tpName: 'Meneladani cara hidup jemaat perdana yang saling berbagi dan setia berdoa.' },
              { babTitle: 'Bab 4: Menghormati Sesama, Menjaga Kedamaian, dan Cinta Tanah Air', lingkupMateri: 'Sikap Jujur, Adil, Toleran terhadap Sesama Berbeda Keyakinan, dan Cinta Lingkungan', elementName: 'Masyarakat', tpName: 'Menerapkan keadilan, kejujuran, dan toleransi di tengah masyarakat.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami panggilan mengembangkan talenta laki-laki dan perempuan, karya Yesus mewartakan Kerajaan Allah hingga wafat dan kebangkitan-Nya, ciri Gereja dan pelayanan sosial, serta kepedulian terhadap lingkungan hidup dan keadilan.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Terpanggil Mengembangkan Talenta Sebagai Citra Allah', lingkupMateri: 'Perumpamaan tentang Talenta, Tanggung Jawab Mengembangkan Diri, dan Saling Melengkapi', elementName: 'Pribadi Peserta Didik', tpName: 'Merancang upaya pengembangan talenta diri demi kebaikan sesama.' },
              { babTitle: 'Bab 2: Tokoh Israel (Daud, Salomo, Ester) & Yesus Taat Kepada Allah', lingkupMateri: 'Kebijaksanaan Salomo, Keberanian Daud-Ester, dan Kisah Yesus Menghadapi Pencobaan serta Mengajar', elementName: 'Yesus Kristus', tpName: 'Meneladani kebijaksanaan dan keberanian tokoh Alkitab serta kesetiaan Yesus.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Roh Kudus Menguatkan Gereja dalam Berkarya dan Melayani', lingkupMateri: 'Peristiwa Pentakosta, Karunia Roh Kudus, dan Pelayanan Sosial Gereja bagi Kaum Lemah', elementName: 'Gereja', tpName: 'Memahami karya Roh Kudus yang menggerakkan umat beriman melayani sesama.' },
              { babTitle: 'Bab 4: Kejujuran, Keadilan, dan Menjaga Kelestarian Lingkungan Hidup', lingkupMateri: 'Tindakan Keadilan Sosial di Sekolah, Tolak Perundungan, dan Pelestarian Alam (Laudato Si)', elementName: 'Masyarakat', tpName: 'Mempraktikkan kejujuran, keadilan, dan aksi merawat bumi.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Bangga Menjadi Anak Indonesia yang Beragam & Bermartabat', lingkupMateri: 'Syukur Atas Keberagaman Suku, Agama, Budaya Nusantara, dan Tanggung Jawab Menuju Kedewasaan', elementName: 'Pribadi Peserta Didik', tpName: 'Menghayati martabat diri sebagai warga negara Indonesia yang beriman dan berbudaya.' },
              { babTitle: 'Bab 2: Yesus Mewartakan Kerajaan Allah dengan Sabda, Tindakan, dan Kebangkitan', lingkupMateri: 'Makna Kerajaan Allah, Mukjizat Kasih, Sengsara, Wafat, dan Kebangkitan Kristus', elementName: 'Yesus Kristus', tpName: 'Menganalisis makna Kerajaan Allah yang diwartakan Yesus melalui sabda dan tindakan kasih.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Ciri Gereja (Satu, Kudus, Katolik, Apostolik) & Karya Pelayanan Dunia', lingkupMateri: 'Empat Sifat Gereja, Pelayanan Pendidikan-Kesehatan-Sosial, serta Menghormati Para Nabi', elementName: 'Gereja', tpName: 'Menjelaskan empat ciri Gereja dan wujud karya pelayanannya di masyarakat.' },
              { babTitle: 'Bab 4: Hati Nurani, Keadilan, dan Tanggung Jawab Mengatasi Krisis Ekologi', lingkupMateri: 'Mendengarkan Suara Hati yang Benar, Solidaritas Kemanusiaan, dan Gerakan Merawat Bumi', elementName: 'Masyarakat', tpName: 'Menerapkan pertimbangan hati nurani dalam tindakan sosial dan pelestarian lingkungan.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik memahami jati diri remaja Katolik bermartabat citra Allah, Yesus Kristus sebagai Allah dan manusia serta teladan pengampunan, Gereja sebagai paguyuban umat beriman dengan panca tugasnya, serta toleransi, cinta tanah air, dan ekologi integral.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Aku Citra Allah yang Unik & Dipanggil Memelihara Ciptaan', lingkupMateri: 'Keunikan Diri Remaja, Tugas Pemeliharaan Alam (Kejadian 1:26-28), serta Kemampuan dan Keterbatasan', elementName: 'Pribadi Peserta Didik', tpName: 'Menganalisis martabat diri sebagai citra Allah yang bertanggung jawab memelihara ciptaan.' },
              { babTitle: 'Bab 2: Yesus Kristus Pembawa Damai & Pengampunan Tanpa Batas', lingkupMateri: 'Sikap Yesus yang Berbelas Kasih, Mengampuni Tanpa Syarat, dan Membangun Pergaulan Sehat', elementName: 'Yesus Kristus', tpName: 'Meneladani kasih dan belas kasihan Yesus dalam pergaulan remaja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kebebasan Anak-Anak Allah & Kehidupan Gereja sebagai Paguyuban', lingkupMateri: 'Makna Kebebasan yang Bertanggung Jawab; Sabda Bahagia (Matius 5) sebagai Kompas Hidup', elementName: 'Gereja', tpName: 'Menghubungkan makna kebebasan sejati dengan Sabda Bahagia Yesus Kristus.' },
              { babTitle: 'Bab 4: Membangun Persahabatan Sejati & Kepedulian Ekologis Remaja', lingkupMateri: 'Etika Persahabatan, Kesetaraan Gender, dan Aksi Nyata Sekolah Bebas Sampah Plastik', elementName: 'Masyarakat', tpName: 'Mempraktikkan persahabatan sejati dan aksi kepedulian ekologis di lingkungan.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Yesus Kristus Pemenuhan Janji Allah (Allah dan Manusia Sejati)', lingkupMateri: 'Makna Inkarnasi, Karya Penyelamatan Sengsara-Wafat-Kebangkitan Yesus, dan Pengutusan Roh Kudus', elementName: 'Yesus Kristus', tpName: 'Menganalisis makna Yesus Kristus sebagai Juru Selamat dan pengutusan Roh Kudus.' },
              { babTitle: 'Bab 2: Sakramen Inisiasi, Sakramen Tobat, dan Pertumbuhan Iman Remaja', lingkupMateri: 'Pemahaman Mendalam Sakramen Baptis, Ekaristi, Krisma, serta Pemulihan Relasi dalam Tobat', elementName: 'Gereja', tpName: 'Menjelaskan peran sakramen-sakramen Gereja dalam menguatkan iman remaja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Panca Tugas Gereja (Liturgia, Kerygma, Diakonia, Koinonia, Martyria)', lingkupMateri: 'Bentuk Nyata Keterlibatan Remaja dalam Liturgi, Pewartaan, Pelayanan Sosial, dan Kesaksian Hidup', elementName: 'Gereja', tpName: 'Merancang keterlibatan nyata dalam panca tugas Gereja di paroki dan sekolah.' },
              { babTitle: 'Bab 4: Hati Nurani Remaja, Keadilan, dan Solidaritas Antarumat Beragama', lingkupMateri: 'Membentuk Suara Hati yang Kritis dan Membangun Dialog Damai Lintas Iman', elementName: 'Masyarakat', tpName: 'Menerapkan keputusan berbasis hati nurani yang jujur dan sikap toleran lintas iman.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Allah Sumber Keselamatan & Cita-Cita Masa Depan Remaja Katolik', lingkupMateri: 'Allah Sebagai Sumber Pengharapan Sejati, Menata Cita-Cita, dan Ketekunan Meraih Masa Depan', elementName: 'Pribadi Peserta Didik', tpName: 'Menghubungkan pengharapan kepada Allah dengan perencanaan cita-cita masa depan.' },
              { babTitle: 'Bab 2: Agama sebagai Sarana Keselamatan & Sikap Toleran Antarumat Beragama', lingkupMateri: 'Pandangan Gereja Katolik (Nostra Aetate) tentang Hormat dan Kerja Sama dengan Agama Lain', elementName: 'Gereja', tpName: 'Menganalisis ajaran Gereja tentang dialog dan kerja sama antarumat beragama.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Membela Kehidupan, Kejujuran, dan Keadilan Sosial di Masyarakat', lingkupMateri: 'Menghormati Keluhuran Martabat Hidup Manusia, Kejujuran Akademik, dan Kepedulian pada Kaum Miskin', elementName: 'Masyarakat', tpName: 'Mewujudkan tindakan membela kehidupan, kejujuran, dan keadilan dalam komunitas.' },
              { babTitle: 'Bab 4: Pelestarian Alam Sebagai Wujud Ekologi Integral (Laudato Si)', lingkupMateri: 'Keterkaitan Krisis Lingkungan dan Krisis Sosial serta Proyek Aksi Hijau Kelulusan', elementName: 'Masyarakat', tpName: 'Melaksanakan proyek ekologi integral bersama komunitas sekolah dan masyarakat.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis keunikan diri, kesetaraan gender, suara hati, dan sikap kritis terhadap media digital; Kitab Suci dan Tradisi Suci serta Yesus Kristus sebagai sahabat dan pembebas; Gereja Umat Allah dan Persekutuan Terbuka; serta etika kontemporer dan solidaritas kemanusiaan.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Aku Pribadi yang Unik, Kesetaraan Laki-Laki & Perempuan, serta Suara Hati', lingkupMateri: 'Mengenal Kemampuan-Keterbatasan Diri, Keluhuran Martabat Manusia, dan Pembinaan Suara Hati Benar', elementName: 'Pribadi Peserta Didik', tpName: 'Menganalisis kesetaraan martabat manusia dan peran suara hati dalam mengambil keputusan.' },
              { babTitle: 'Bab 2: Bersikap Kritis Terhadap Media Massa, Gaya Hidup Digital & Ideologi Populer', lingkupMateri: 'Literasi Media Berbasis Nilai Injil, Mengatasi Konsumerisme Digital, dan Etika Bermedia Sosial', elementName: 'Masyarakat', tpName: 'Mengevaluasi pengaruh media digital dan tren gaya hidup secara kritis berlandaskan nilai iman.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kitab Suci, Tradisi Suci, dan Pribadi Yesus Sahabat Sejati & Pembebas', lingkupMateri: 'Kedudukan Kitab Suci dan Tradisi Gereja serta Karya Pembebasan Yesus atas Sengsara Manusia', elementName: 'Yesus Kristus', tpName: 'Menganalisis hubungan Kitab Suci dan Tradisi Suci dalam mengenal Yesus Sang Pembebas.' },
              { babTitle: 'Bab 4: Yesus Sang Pembaru & Gereja yang Terbuka Berdialog dengan Dunia', lingkupMateri: 'Makna Kebangkitan, Perutusan Roh Kudus, dan Keterlibatan Pemuda dalam Karya Pastoral Gereja', elementName: 'Gereja', tpName: 'Menjelaskan karya Gereja yang terbuka dan melayani masyarakat majemuk.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis panggilan hidup pribadi (berkeluarga, membiara, profesi), Kerajaan Allah yang diperjuangkan Yesus, Ajaran Sosial Gereja (ASG) dan sifat Gereja yang dialogis-misioner, serta keterlibatan membangun HAM, keadilan, perdamaian, moderasi beragama, dan keutuhan ciptaan.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Gereja Sebagai Umat Allah & Persekutuan yang Terbuka (Hierarki, Awam, Biarawan)', lingkupMateri: 'Eklesiologi Konsili Vatikan II: Umat Allah, Tugas Awam di Tengah Dunia, serta Panggilan Biarawan/wati', elementName: 'Gereja', tpName: 'Menganalisis peran kaum awam, hierarki, dan hidup bakti dalam Gereja sebagai Umat Allah.' },
              { babTitle: 'Bab 2: Sifat-Sifat Gereja (Satu, Kudus, Katolik, Apostolik) & Panca Tugas Gereja', lingkupMateri: 'Aktualisasi Empat Ciri Gereja dan Pelaksanaan Liturgi, Pewartaan, Paguyuban, Diakonia, Kesaksian', elementName: 'Gereja', tpName: 'Mengevaluasi perwujudan sifat dan panca tugas Gereja dalam kehidupan paroki dan masyarakat.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Gereja dan Dunia: Ajaran Sosial Gereja (ASG) serta Hak Asasi Manusia', lingkupMateri: 'Prinsip ASG (Martabat Manusia, Kebaikan Umum, Solidaritas, Subsidiaritas, Option for the Poor) & HAM', elementName: 'Masyarakat', tpName: 'Menganalisis prinsip Ajaran Sosial Gereja dalam membela HAM dan kesejahteraan umum.' },
              { babTitle: 'Bab 4: Menghargai Budaya Kehidupan & Keterlibatan Membangun Bangsa', lingkupMateri: 'Etika Melindungi Kehidupan Manusia, Perdamaian Sosial, dan Tanggung Jawab Ekologis', elementName: 'Masyarakat', tpName: 'Merancang aksi solidaritas membela martabat kehidupan dan kelestarian alam.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Panggilan Hidup Manusia: Perkawinan, Hidup Membiara, dan Profesi Mulia', lingkupMateri: 'Sifat Perkawinan Katolik (Monogam & Tak Terceraikan), Panggilan Imamat/Membiara, dan Etika Profesi Kerja', elementName: 'Pribadi Peserta Didik', tpName: 'Menganalisis aneka panggilan hidup manusia sebagai sarana pengabdian kepada Allah dan sesama.' },
              { babTitle: 'Bab 2: Kerajaan Allah, Sabda Bahagia, dan Perjuangan Keadilan serta Kejujuran', lingkupMateri: 'Komitmen Menegakkan Kebenaran, Anti-Korupsi, Keadilan Ekonomi, dan Kesejahteraan Bersama', elementName: 'Yesus Kristus', tpName: 'Menerapkan nilai keadilan dan kejujuran dalam persiapan memasuki dunia perguruan tinggi/kerja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Dialog Lintas Agama & Perdamaian Masyarakat Majemuk Indonesia', lingkupMateri: 'Empat Pilar Dialog (Kehidupan, Karya, Teologis, Pengalaman Iman) dan Moderasi Beragama Pancasila', elementName: 'Gereja', tpName: 'Merumuskan strategi dialog dan kerja sama harmonis antarumat beragama di Indonesia.' },
              { babTitle: 'Bab 4: Proyek Kepedulian Sosial & Ekologi Integral (Laudato Si) untuk Negeri', lingkupMateri: 'Desain Aksi Nyata Kepedulian kepada Kelompok Rentan dan Pelestarian Lingkungan Berkelanjutan', elementName: 'Masyarakat', tpName: 'Menyajikan proyek pengabdian masyarakat berbasis ekologi integral dan solidaritas.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Agama Hindu & Budi Pekerti',
    elements: [
      {
        name: 'Kitab Suci Weda',
        descriptionByPhase: {
          A: 'Mengenal kitab suci Weda, kisah Ramayana dan Mahabharata, serta pelafalan mantram dan doa harian.',
          B: 'Memahami pembagian Catur Weda (Rg, Sama, Yajur, Atharwa), Upanisad, dan nilai dharma dalam Itihasa.',
          C: 'Memahami kodifikasi Weda (Sruti dan Smrti) serta ajaran kepemimpinan dan etika dharma dalam Ramayana-Mahabharata.',
          D: 'Memahami kedudukan Upaveda, Wedangga, ajaran Bhagawadgita, dan Sarasamuccaya dalam kehidupan remaja.',
          E: 'Menganalisis sumber hukum Hindu (Dharmasastra), ajaran Upanisad tentang Brahman-Atman, dan penerapan Weda di era modern.',
          F: 'Menganalisis filsafat Darsana (Sad Darsana), Bhagawadgita (Karma, Bhakti, Jnana, Raja Yoga), dan relevansi kitab suci dalam masyarakat global.',
        },
      },
      {
        name: 'Sraddha dan Bhakti',
        descriptionByPhase: {
          A: 'Memahami Sang Hyang Widhi Wasa sebagai Pencipta alam dan membiasakan sikap bhakti melalui Tri Sandhya.',
          B: 'Memahami Panca Sraddha dan manifestasi Sang Hyang Widhi dalam Tri Murti (Brahma, Wisnu, Siwa) serta Catur Guru.',
          C: 'Memahami Panca Sraddha secara utuh (Brahman, Atman, Karmaphala, Punarbhawa, Moksa) dan hubungannya dengan Tri Hita Karana.',
          D: 'Memahami Panca Maha Bhuta, Atma sebagai sumber hidup, Asta Aiswarya, dan hukum Karmaphala dalam membentuk karakter.',
          E: 'Menganalisis hakikat Moksa, Punarbhawa, dan ajaran Catur Marga Yoga (Bhakti, Karma, Jnana, Raja Yoga).',
          F: 'Menganalisis konsep Moksa, Brahmavidya, dan penghayatan Panca Sraddha dalam menghadapi tantangan iptek dan kemanusiaan.',
        },
      },
      {
        name: 'Susila',
        descriptionByPhase: {
          A: 'Membiasakan ajaran Tri Kaya Parisudha (berpikir, berkata, dan berbuat yang baik dan benar) dalam keseharian.',
          B: 'Mempraktikkan ajaran Catur Paramita, Tri Mala, dan hormat kepada Catur Guru.',
          C: 'Memahami ajaran Panca Yama Brata, Panca Niyama Brata, dan pengendalian Sad Ripu dalam pergaulan.',
          D: 'Menerapkan ajaran Panca Sradha dalam pengendalian Sad Atatayi, Sad Ripu, dan etika pergaulan Tri Hita Karana.',
          E: 'Menganalisis ajaran Catur Purusa Artha, Catur Warna, Catur Asrama, dan etika pergaulan remaja.',
          F: 'Menganalisis Wiwaha Samskara (perkawinan Hindu), Dharma Agama & Dharma Negara, serta kepemimpinan Asta Brata.',
        },
      },
      {
        name: 'Acara',
        descriptionByPhase: {
          A: 'Mengenal tempat suci (Pura), sarana persembahyangan, hari raya suci, serta praktik Puja Tri Sandhya.',
          B: 'Memahami makna dan praktik Panca Yadnya sederhana serta hari suci berdasarkan Pawukon dan Sasih.',
          C: 'Memahami pelaksanaan Panca Yadnya (Dewa, Rsi, Pitra, Manusa, Bhuta Yadnya) dan seni sakral keagamaan.',
          D: 'Memahami hakikat pelaksanaan Yadnya berdasarkan kualitas Satwika, hari raya Nyepi/Galungan/Saraswati, dan kidung suci.',
          E: 'Menganalisis makna filosofis upacara Manusa Yadnya, Bhuta Yadnya (Tawur Kesanga), serta yadnya di era modern.',
          F: 'Menganalisis pelaksanaan yadnya dalam Dharma Tula, seni budaya sakral Nusantara, dan pelestarian tradisi Hindu yang moderat.',
        },
      },
      {
        name: 'Sejarah',
        descriptionByPhase: {
          A: 'Mengenal kisah teladan tokoh bijak dan asal-usul tempat suci Hindu di Indonesia.',
          B: 'Memahami sejarah perkembangan agama Hindu di Indonesia (Kutai, Tarumanegara, Mataram Kuno) dan warisan candinya.',
          C: 'Memahami kejayaan kerajaan Hindu Nusantara (Singhasari, Majapahit, Bali) serta kontribusinya bagi Bhinneka Tunggal Ika.',
          D: 'Menganalisis sejarah perkembangan agama Hindu di Asia dan Nusantara serta nilai toleransi dalam sejarah.',
          E: 'Menganalisis warisan kebudayaan, sastra kakawin, dan nilai persatuan Nusantara dari peradaban Hindu.',
          F: 'Menganalisis sejarah kebangkitan umat Hindu Indonesia modern dan peran tokoh-tokoh Hindu dalam pembangunan bangsa.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal Sang Hyang Widhi Wasa Pencipta, kisah Ramayana-Mahabharata, membiasakan Tri Kaya Parisudha, Puja Tri Sandhya dan Kramaning Sembah, serta mengenal tokoh bijak Hindu.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Kitab Suci Weda & Kisah Teladan Ramayana', lingkupMateri: 'Pengenalan Kitab Suci Weda, Tokoh Dharma dalam Ramayana, dan Sikap Taat kepada Orang Tua', elementName: 'Kitab Suci Weda', tpName: 'Mengenal Weda sebagai kitab suci dan meneladani tokoh dharma dalam Ramayana.' },
              { babTitle: 'Bab 2: Sang Hyang Widhi Wasa Pencipta Alam & Tri Kaya Parisudha', lingkupMateri: 'Keagungan Sang Hyang Widhi, Menyanyikan Lagu Kerohanian, serta Berpikir, Berkata, dan Berbuat Baik', elementName: 'Sraddha dan Bhakti', tpName: 'Membiasakan Tri Kaya Parisudha dan bersyukur atas alam ciptaan Sang Hyang Widhi.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengenal Pura, Sarana Sembahyang & Puja Tri Sandhya', lingkupMateri: 'Sikap Asanas, Pranayama, Cara Merangkai Bunga/Canang Sederhana, dan Melafalkan Mantra Gayatri', elementName: 'Acara', tpName: 'Mempraktikkan sikap asanas dan doa sebelum beraktivitas dengan tertib.' },
              { babTitle: 'Bab 4: Kisah Kerajaan Hindu Tertua & Hidup Rukun Bersama Teman', lingkupMateri: 'Pengenalan Kerajaan Kutai dan Candi Prambanan; Sikap Ramah dan Cinta Lingkungan', elementName: 'Sejarah', tpName: 'Menceritakan peninggalan Hindu Indonesia secara sederhana dan hidup rukun.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Ajaran Dharma dalam Mahabharata (Pandawa Lima) & Mantram Harian', lingkupMateri: 'Keteladanan Yudhistira, Bima, Arjuna, Nakula-Sadewa serta Pelafalan Doa Makan dan Belajar', elementName: 'Kitab Suci Weda', tpName: 'Meneladani sifat jujur, berani, dan bijaksana Pandawa dalam kehidupan sehari-hari.' },
              { babTitle: 'Bab 2: Atma sebagai Sumber Hidup & Hormat Kepada Catur Guru', lingkupMateri: 'Mengenal Atman pada Makhluk Hidup dan Bakti kepada Guru Rupaka, Pengajian, Wisesa, Swadhyaya', elementName: 'Sraddha dan Bhakti', tpName: 'Memahami adanya Atman dan mempraktikkan bakti kepada Catur Guru.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Tri Kaya Parisudha dalam Pergaulan & Praktik Kramaning Sembah', lingkupMateri: 'Penerapan Tri Kaya Parisudha di Sekolah serta Tata Urutan Puja Tri Sandhya dan Kramaning Sembah', elementName: 'Susila', tpName: 'Mempraktikkan Puja Tri Sandhya dan perilaku Tri Kaya Parisudha setiap hari.' },
              { babTitle: 'Bab 4: Mengenal Hari Suci Hindu (Galungan, Kuningan, Saraswati) & Candi Nusantara', lingkupMateri: 'Makna Kemenangan Dharma atas Adharma serta Menjaga Kebersihan Tempat Suci dan Lingkungan', elementName: 'Acara', tpName: 'Menyebutkan makna hari raya suci Hindu dan menjaga kebersihan tempat suci.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami Catur Weda, Panca Sraddha dan Tri Murti, mempraktikkan Catur Paramita dan pengendalian Tri Mala, Panca Yadnya sederhana, serta sejarah kerajaan Hindu Nusantara.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Catur Weda & Nilai Dharma dalam Itihasa', lingkupMateri: 'Pembagian Rgweda, Samaweda, Yajurweda, Atharwaweda serta Nilai Kejujuran dan Pengorbanan Suci', elementName: 'Kitab Suci Weda', tpName: 'Menjelaskan pembagian Catur Weda sebagai sumber utama ajaran Hindu.' },
              { babTitle: 'Bab 2: Tri Murti (Brahma, Wisnu, Siwa) & Panca Sraddha Awal', lingkupMateri: 'Kemahakuasaan Sang Hyang Widhi dalam Tri Murti sebagai Utpatti, Sthiti, Pralina Alam Semesta', elementName: 'Sraddha dan Bhakti', tpName: 'Memahami fungsi Tri Murti dan menumbuhkan rasa bhakti kepada Tuhan.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengamalkan Catur Paramita & Menghindari Tri Mala', lingkupMateri: 'Maitri, Karuna, Mudita, Upeksa dalam Persahabatan serta Menghindari Pikiran, Perkataan, dan Perbuatan Buruk', elementName: 'Susila', tpName: 'Menerapkan empat sifat luhur Catur Paramita di lingkungan sekolah.' },
              { babTitle: 'Bab 4: Mengenal Hari Suci Berdasarkan Pawukon-Sasih & Panca Yadnya Dasar', lingkupMateri: 'Pengertian Panca Yadnya, Hari Suci Saraswati dan Pagerwesi, serta Sejarah Kutai-Tarumanegara', elementName: 'Acara', tpName: 'Menjelaskan pelaksanaan Panca Yadnya sederhana dan sejarah awal Hindu Indonesia.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Ajaran Upanisad Tentang Keagungan Tuhan & Kitab Sarasamuccaya', lingkupMateri: 'Nilai Luhur Manusia Lahir dengan Akal Budi (Sarasamuccaya 2-4) untuk Memilih Dharma', elementName: 'Kitab Suci Weda', tpName: 'Menganalisis keistimewaan manusia berakal budi dalam menjalankan dharma.' },
              { babTitle: 'Bab 2: Panca Sraddha & Penerapan Tri Hita Karana dalam Kehidupan', lingkupMateri: 'Hubungan Harmonis dengan Tuhan (Parahyangan), Sesama (Pawongan), dan Alam (Palemahan)', elementName: 'Sraddha dan Bhakti', tpName: 'Menerapkan keharmonisan Tri Hita Karana di rumah, sekolah, dan masyarakat.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengendalikan Sad Ripu & Hormat Kepada Catur Guru', lingkupMateri: 'Mengenal Enam Musuh Dalam Diri (Kama, Lobha, Krodha, Moha, Mada, Matsarya) dan Cara Mengendalikannya', elementName: 'Susila', tpName: 'Mempraktikkan pengendalian emosi diri dan bakti kepada orang tua serta guru.' },
              { babTitle: 'Bab 4: Pelaksanaan Panca Yadnya & Kejayaan Kerajaan Mataram Kuno-Majapahit', lingkupMateri: 'Rangkaian Yadnya dalam Masyarakat Hindu dan Warisan Toleransi Candi Prambanan-Majapahit', elementName: 'Sejarah', tpName: 'Menghubungkan tradisi yadnya dan warisan sejarah kerajaan Hindu dengan Bhinneka Tunggal Ika.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami Sruti dan Smrti, Panca Sraddha utuh dan Tri Hita Karana, Panca Yama-Niyama Brata, Panca Yadnya dan seni sakral, serta kejayaan Majapahit dan semboyan Bhinneka Tunggal Ika.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Kodifikasi Weda (Sruti & Smrti) serta Ajaran Bhagawadgita Sederhana', lingkupMateri: 'Perbedaan Kitab Sruti dan Smrti serta Ajaran Bekerja Tulus Tanpa Pamrih (Karma Yoga)', elementName: 'Kitab Suci Weda', tpName: 'Membedakan Weda Sruti dan Smrti serta meneladani semangat bekerja tulus tanpa pamrih.' },
              { babTitle: 'Bab 2: Memahami Panca Sraddha: Karmaphala, Punarbhawa, dan Moksa', lingkupMateri: 'Hukum Sebab-Akibat (Karmaphala), Siklus Kelahiran Kembali, dan Tujuan Tertinggi Moksa', elementName: 'Sraddha dan Bhakti', tpName: 'Menganalisis hukum Karmaphala dalam mendorong perilaku jujur dan bertanggung jawab.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Panca Yama Brata dan Panca Niyama Brata sebagai Disiplin Diri', lingkupMateri: 'Prinsip Ahimsa (Anti-Kekerasan), Satya (Kejujuran), Asteya (Tidak Mencuri), serta Disiplin Kebersihan Sauca', elementName: 'Susila', tpName: 'Menerapkan ajaran Ahimsa, Satya, dan Sauca dalam mencegah perundungan dan menjaga alam.' },
              { babTitle: 'Bab 4: Seni Sakral Keagamaan & Peran Majapahit dalam Persatuan Nusantara', lingkupMateri: 'Makna Seni Tari/Tabuh Sakral (Wali-Bebali) dalam Yadnya serta Semboyan Bhinneka Tunggal Ika Empu Tantular', elementName: 'Sejarah', tpName: 'Mengapresiasi seni sakral Hindu dan nilai persatuan Nusantara warisan Empu Tantular.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Ajaran Kepemimpinan & Etika Dharma dalam Itihasa dan Nitishastra', lingkupMateri: 'Sifat Pemimpin Jujur, Pelindung Rakyat, dan Ajaran Etika Pergaulan dalam Kitab Smrti', elementName: 'Kitab Suci Weda', tpName: 'Menganalisis teladan kepemimpinan dharma dan etika pergaulan mulia.' },
              { babTitle: 'Bab 2: Penghayatan Brahman, Atman, dan Tri Hita Karana dalam Ekoteologi', lingkupMateri: 'Kesadaran Kehadiran Tuhan dalam Alam Semesta (Vasudhaiva Kutumbakam) dan Pelestarian Alam', elementName: 'Sraddha dan Bhakti', tpName: 'Menghubungkan ajaran ketuhanan Hindu dengan kepedulian ekologis menjaga bumi.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pengamalan Panca Yadnya & Sarana Upakara dalam Kehidupan', lingkupMateri: 'Makna Simbolis Upakara Yadnya yang Sederhana, Tulus, dan Ramah Lingkungan', elementName: 'Acara', tpName: 'Menjelaskan makna filosofis pelaksanaan Panca Yadnya yang ramah lingkungan.' },
              { babTitle: 'Bab 4: Peninggalan Sejarah Hindu di Indonesia & Moderasi Beragama', lingkupMateri: 'Menjaga Cagar Budaya Hindu serta Mempraktikkan Kerukunan Hidup Antarumat Beragama', elementName: 'Sejarah', tpName: 'Merumuskan aksi menjaga cagar budaya dan sikap moderat di tengah keberagaman.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik memahami Upaveda, Wedangga, Bhagawadgita, dan Sarasamuccaya; Panca Maha Bhuta dan Asta Aiswarya; pengendalian Sad Atatayi dan Sad Ripu; kualitas Satwika Yadnya dan kidung suci; serta perkembangan Hindu di Asia dan Nusantara.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Upaveda & Bhagawadgita sebagai Tuntunan Remaja', lingkupMateri: 'Kelompok Kitab Upaveda (Itihasa, Purana, Arthasastra, Ayurweda, Gandharvaveda) & Nilai Dharma Bhagawadgita', elementName: 'Kitab Suci Weda', tpName: 'Mengidentifikasi bagian-bagian Upaveda dan menerapkan ajaran kesehatan Ayurweda serta dharma.' },
              { babTitle: 'Bab 2: Asta Aiswarya (Delapan Kemahakuasaan Tuhan) & Panca Maha Bhuta', lingkupMateri: 'Delapan Sifat Kemahakuasaan Sang Hyang Widhi serta Lima Unsur Alam Pembentuk Bhuana Agung & Alit', elementName: 'Sraddha dan Bhakti', tpName: 'Menganalisis hubungan Panca Maha Bhuta dalam tubuh manusia dengan keseimbangan alam semesta.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Membangun Karakter Remaja Bebas dari Sad Atatayi & Sad Ripu', lingkupMateri: 'Bahaya Kekerasan, Fitnah, dan Kemarahan serta Cara Mengatasi Enam Musuh Internal Remaja', elementName: 'Susila', tpName: 'Menerapkan pengendalian diri untuk mencegah kekerasan dan perundungan di sekolah.' },
              { babTitle: 'Bab 4: Kualitas Yadnya Satwika & Sejarah Masuknya Hindu di Nusantara', lingkupMateri: 'Syarat Yadnya Satwika dalam Bhagawadgita XVII serta Teori dan Jalur Masuknya Hindu di Indonesia', elementName: 'Acara', tpName: 'Mengevaluasi pelaksanaan yadnya yang tulus, sederhana, dan sesuai sastra Weda.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Wedangga & Kitab Sarasamuccaya dalam Membentuk Kesadaran Moral', lingkupMateri: 'Enam Bagian Wedangga (Siksa, Wyakarana, Chanda, Nirukta, Jyotisa, Kalpa) & Etika Hidup dalam Sarasamuccaya', elementName: 'Kitab Suci Weda', tpName: 'Menjelaskan peran ilmu bantu Wedangga dan sloka moral Sarasamuccaya bagi pelajar.' },
              { babTitle: 'Bab 2: Tri Purusa, Atma dalam Tubuh, & Pendalaman Hukum Karmaphala', lingkupMateri: 'Sifat-Sifat Atman dalam Bhagawadgita II; Jenis Sancita, Prarabda, dan Kriyamana Karmaphala', elementName: 'Sraddha dan Bhakti', tpName: 'Menganalisis tiga jenis Karmaphala untuk membangun sikap bertanggung jawab atas perbuatan.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Etika Pergaulan Remaja Berdasarkan Tri Hita Karana & Dasa Yama-Niyama Brata', lingkupMateri: 'Sepuluh Pengendalian Diri Jasmani dan Rohani dalam Pergaulan Sehat dan Media Sosial', elementName: 'Susila', tpName: 'Menerapkan ajaran Dasa Yama dan Dasa Niyama Brata dalam pergaulan era digital.' },
              { babTitle: 'Bab 4: Dharmagita (Kidung Suci), Hari Suci Nyepi & Peradaban Hindu Asia', lingkupMateri: 'Melantunkan Sloka/Kidung Suci, Filosofi Catur Brata Penyepian bagi Lingkungan, dan Sejarah Hindu Asia', elementName: 'Acara', tpName: 'Menjelaskan nilai ekologis Catur Brata Penyepian dan melantunkan kidung keagamaan.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Ramayana & Mahabharata dalam Tinjauan Etika, Kepemimpinan, dan Kebangsaan', lingkupMateri: 'Pancasila Moral dalam Niti Sastra dan Ajaran Kepemimpinan Asta Brata bagi Pemuda', elementName: 'Kitab Suci Weda', tpName: 'Menganalisis nilai kepemimpinan Asta Brata dalam kehidupan berorganisasi pelajar.' },
              { babTitle: 'Bab 2: Panca Sraddha Mendalam: Jalan Menuju Keharmonisan Moksa dan Dharma', lingkupMateri: 'Integrasi keyakinan Sraddha, Catur Marga Yoga, dan Kesalehan Sosial di Masyarakat', elementName: 'Sraddha dan Bhakti', tpName: 'Menghubungkan jalan Bhakti, Karma, Jnana, dan Raja Yoga dalam kehidupan remaja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Tata Krama Pergaulan, Anti-Narkoba, & Cinta Tanah Air (Dharma Negara)', lingkupMateri: 'Keseimbangan Dharma Agama dan Dharma Negara; Pencegahan Penyalahgunaan Narkoba dan Judi', elementName: 'Susila', tpName: 'Menyajikan komitmen menjalankan Dharma Agama dan Dharma Negara secara selaras.' },
              { babTitle: 'Bab 4: Pelaksanaan Manusa Yadnya & Peninggalan Hindu dalam Budaya Nusantara', lingkupMateri: 'Makna Upacara Samskara (Kelahiran hingga Remaja) dan Pelestarian Warisan Budaya Hindu', elementName: 'Sejarah', tpName: 'Menganalisis nilai pendidikan karakter dalam upacara Manusa Yadnya dan tradisi Nusantara.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis sumber hukum Hindu (Dharmasastra) dan Upanisad; hakikat Moksa, Punarbhawa, dan Catur Marga Yoga; Catur Purusa Artha, Catur Warna, dan Catur Asrama; makna filosofis Yadnya di era modern; serta warisan sastra dan kebudayaan Hindu Nusantara.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Sumber Hukum Hindu (Weda Dharmasastra) & Kajian Upanisad', lingkupMateri: 'Sumber Hukum Hindu Menurut Manawa Dharmasastra (Sruti, Smrti, Sila, Acara, Atmanastusti) & Ajaran Tat Twam Asi', elementName: 'Kitab Suci Weda', tpName: 'Menganalisis hierarki sumber hukum Hindu dan relevansi ajaran kemanusiaan Tat Twam Asi.' },
              { babTitle: 'Bab 2: Hakikat Punarbhawa, Moksa, & Empat Jalan Catur Marga Yoga', lingkupMateri: 'Pengamalan Bhakti, Karma, Jnana, dan Raja Yoga dalam Mencapai Kebahagiaan Lahir Batin (Jagadhita & Moksa)', elementName: 'Sraddha dan Bhakti', tpName: 'Mengimplementasikan jalan Catur Marga Yoga sesuai potensi dan profesi pelajar.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Catur Purusa Artha, Catur Warna, dan Catur Asrama dalam Masyarakat Modern', lingkupMateri: 'Tujuan Hidup (Dharma, Artha, Kama, Moksa), Profesionalisme Berbasis Bakat (Warna), dan Tahapan Hidup', elementName: 'Susila', tpName: 'Menganalisis penerapan Catur Purusa Artha dan Catur Warna secara objektif dalam era modern.' },
              { babTitle: 'Bab 4: Makna Filosofis Bhuta Yadnya (Tawur) & Warisan Sastra Kakawin Nusantara', lingkupMateri: 'Harmonisasi Alam Menuju Hari Suci Nyepi dan Nilai Persatuan dalam Sastra Kakawin Sutasoma', elementName: 'Acara', tpName: 'Mengevaluasi nilai ekologis Tawur Kesanga dan kearifan lokal Nusantara.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis Sad Darsana dan filsafat Bhagawadgita; konsep Moksa dan Brahmavidya menghadapi iptek; Wiwaha Samskara, Dharma Negara, dan Asta Brata; Dharma Tula dan pelestarian tradisi Hindu moderat; serta kebangkitan Hindu Indonesia modern.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Filsafat Hindu (Sad Darsana) & Epistemologi Ilmu dalam Pramana', lingkupMateri: 'Nyaya, Waisesika, Samkhya, Yoga, Mimamsa, Wedanta serta Metode Pencarian Kebenaran (Tri Pramana)', elementName: 'Kitab Suci Weda', tpName: 'Menganalisis enam aliran filsafat Hindu (Sad Darsana) dan metode ilmiah Tri Pramana.' },
              { babTitle: 'Bab 2: Brahmavidya (Teologi Hindu), Nirguna-Saguna Brahman & Sains Modern', lingkupMateri: 'Konsep Ketuhanan Advaita-Dvaita Wedanta dan Dialognya dengan Fisika dan Kosmologi Modern', elementName: 'Sraddha dan Bhakti', tpName: 'Mengkaji konsep teologi Hindu dalam dialog dengan perkembangan ilmu pengetahuan modern.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Yoga Asanas & Meditasi untuk Kesehatan Mental-Spiritual Remaja', lingkupMateri: 'Astangga Yoga Patanjali (Yama hingga Samadhi) dan Pengelolaan Stres Pelajar di Era Digital', elementName: 'Susila', tpName: 'Mempraktikkan teknik dasar Yoga dan meditasi kesadaran penuh untuk kesehatan mental.' },
              { babTitle: 'Bab 4: Dharma Tula, Seni Budaya Hindu & Kebangkitan Umat Hindu Nusantara', lingkupMateri: 'Praktik Diskusi Keagamaan (Dharma Tula) serta Perkembangan Gerakan Pendidikan dan Sosial Hindu', elementName: 'Sejarah', tpName: 'Menganalisis peran lembaga keumatan dan tradisi dialog Dharma Tula di Indonesia.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Niti Sastra & Kepemimpinan Asta Brata dalam Pelayanan Publik', lingkupMateri: 'Delapan Sifat Kepemimpinan Berintegritas (Indra, Yama, Surya, Candra, Bayu, Kuwera, Baruna, Agni)', elementName: 'Kitab Suci Weda', tpName: 'Mengevaluasi model kepemimpinan ideal Asta Brata dalam konteks pemerintahan dan organisasi modern.' },
              { babTitle: 'Bab 2: Puncak Spiritual Moksa & Makna Keluarga Sukinah (Wiwaha Samskara)', lingkupMateri: 'Syarat, Tujuan, dan Hukum Perkawinan Hindu (Wiwaha) Menuju Keluarga Harmonis (Grahasta Asrama)', elementName: 'Susila', tpName: 'Menganalisis tanggung jawab berkeluarga yang harmonis, setara, dan bermartabat.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Dharma Agama, Dharma Negara, & Moderasi Beragama Masyarakat Majemuk', lingkupMateri: 'Ajaran Vasudhaiva Kutumbakam, Pencegahan Ekstremisme, dan Dialog Kerukunan Nasional-Global', elementName: 'Acara', tpName: 'Menerapkan ajaran persaudaraan semesta dalam memelihara persatuan bangsa.' },
              { babTitle: 'Bab 4: Proyek Pelestarian Ekosistem Tri Hita Karana & Pengabdian Masyarakat', lingkupMateri: 'Implementasi Nyata Pelestarian Lingkungan Alam dan Bakti Sosial Berbasis Seva (Pelayanan Tulus)', elementName: 'Sejarah', tpName: 'Menyajikan karya proyek pengabdian masyarakat berbasis Tri Hita Karana.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Agama Buddha & Budi Pekerti',
    elements: [
      {
        name: 'Sejarah',
        descriptionByPhase: {
          A: 'Mengenal riwayat Pangeran Siddharta, peristiwa Trisuci Waisak secara sederhana, dan kisah siswa utama Buddha.',
          B: 'Memahami kisah teladan Bodhisattwa dalam Jataka, pembabaran Dharma pertama (Dhammacakkappavattana), dan masuknya Buddha ke Indonesia.',
          C: 'Memahami sejarah perkembangan agama Buddha di Indonesia (Sriwijaya, Syailendra/Borobudur, Majapahit) serta peran tokoh Buddhis.',
          D: 'Menganalisis riwayat lengkap Buddha Gotama, konsili-konsili Buddhis, dan perkembangan tradisi Theravada-Mahayana-Vajrayana di Indonesia.',
          E: 'Menganalisis sejarah penyebaran agama Buddha di Asia dan Nusantara serta nilai kerukunan Sutasoma.',
          F: 'Menganalisis sejarah kebangkitan agama Buddha Indonesia modern dan kontribusi tokoh Buddhis bagi kemerdekaan dan perdamaian dunia.',
        },
      },
      {
        name: 'Ritual',
        descriptionByPhase: {
          A: 'Mengenal Vihara, altar Buddha, sarana puja (lilin, dupa, air, bunga), dan membiasakan namaskara serta Paritta/Sutra/Mantra harian.',
          B: 'Memahami makna simbolik sarana puja, tata cara puja bakti, serta hari raya Waisak, Asadha, Kathina, dan Magha Puja.',
          C: 'Mempraktikkan puja bakti, meditasi dasar (Anapanasati & Metta Bhavana), dan memahami makna upacara tradisional Buddhis.',
          D: 'Memahami makna tempat suci Buddhis dunia (Lumbini, Bodhgaya, Sarnath, Kusinara), tata ibadah, dan pengembangan batin Samatha-Vipassana.',
          E: 'Menganalisis makna filosofis hari suci Buddhis, doa pelimpahan jasa, dan penerapan meditasi kesadaran penuh dalam kehidupan remaja.',
          F: 'Menganalisis nilai spiritual puja bakti lintas mazhab dan praktik meditasi Vipassana sebagai penguatan kesehatan mental dan kebijaksanaan.',
        },
      },
      {
        name: 'Etika',
        descriptionByPhase: {
          A: 'Membiasakan Pancasila Buddhis secara sederhana, sikap hormat kepada orang tua dan guru, jujur, serta menyayangi semua makhluk.',
          B: 'Mempraktikkan Pancasila Buddhis, Panca Dhamma, Brahmavihara (Metta, Karuna, Mudita, Upekkha), dan kasih sayang kepada alam.',
          C: 'Menganalisis ajaran Hukum Karma dan Kelahiran Kembali, Empat Kesunyataan Mulia, dan Jalan Mulia Berunsur Delapan dalam etika hidup.',
          D: 'Menerapkan Hukum Kamma, Punarbhava, Panca Sila, Panca Dhamma, dan Sigalovada Sutta dalam etika pergaulan dan pelestarian alam.',
          E: 'Menganalisis Pancasila Buddhis dan Brahmavihara dalam menghadapi isu pergaulan remaja, etika digital, dan kepedulian sosial.',
          F: 'Menganalisis etika profesi, kepemimpinan Dasa Raja Dhamma, keluarga harmonis, moderasi beragama, dan etika lingkungan berkelanjutan.',
        },
      },
      {
        name: 'Kitab Suci',
        descriptionByPhase: {
          A: 'Mengenal nama kitab suci Tripitaka/Tipitaka secara sederhana serta cerita perumpamaan bijak dalam Dhammapada/Jataka.',
          B: 'Memahami tiga keranjang Tipitaka (Vinaya, Sutta, Abhidhamma Pitaka) serta pesan moral syair-syair Dhammapada.',
          C: 'Memahami ajaran Mangala Sutta (38 Berkah Utama), Karaniya Metta Sutta, dan Sigalovada Sutta dalam kehidupan.',
          D: 'Menganalisis ajaran Buddha tentang Hukum Sebab Akibat (Paticcasamuppada), Tilakkhana, dan Empat Kebenaran Mulia dalam Sutta Pitaka.',
          E: 'Menganalisis ajaran Kalama Sutta tentang berpikir kritis dalam berkeyakinan, serta toleransi dalam Prasasti Raja Asoka.',
          F: 'Menganalisis ajaran Parabhava Sutta, Vyagghapajja Sutta, dan nilai perdamaian dunia dalam kitab suci Tipitaka.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal riwayat Pangeran Siddharta dan Trisuci Waisak, membiasakan namaskara dan doa di Vihara, mempraktikkan Pancasila Buddhis dan kasih sayang kepada makhluk hidup, serta mengenal cerita Jataka dan Tipitaka.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Pangeran Siddharta & Keluarga yang Saling Menyayangi', lingkupMateri: 'Masa Kecil Pangeran Siddharta yang Penyayang Makhluk Hidup; Sikap Hormat kepada Orang Tua dan Guru', elementName: 'Sejarah', tpName: 'Menceritakan kasih sayang Pangeran Siddharta kepada makhluk hidup dan meneladaninya.' },
              { babTitle: 'Bab 2: Namaskara, Puja Sederhana & Doa di Vihara/Rumah', lingkupMateri: 'Mengenal Altar dan Sarana Puja (Bunga, Lilin, Dupa, Air), Sikap Anjali dan Namaskara dengan Hormat', elementName: 'Ritual', tpName: 'Mempraktikkan sikap anjali, namaskara, dan doa harian Buddhis secara tertib.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Lima Latihan Moral (Pancasila Buddhis) & Menyangi Alam', lingkupMateri: 'Tidak Menyakiti Makhluk Hidup, Tidak Mencuri, Berbicara Jujur, serta Merawat Tanaman dan Hewan', elementName: 'Etika', tpName: 'Membiasakan perilaku tidak menyakiti, jujur, dan menyayangi tumbuhan serta hewan.' },
              { babTitle: 'Bab 4: Mengenal Kitab Suci Tipitaka & Dongeng Bijak Jataka', lingkupMateri: 'Cerita Jataka tentang Persahabatan Satwa yang Tolong-Menolong dan Kerukunan Bersama Teman', elementName: 'Kitab Suci', tpName: 'Menyebutkan pesan moral cerita Jataka dan bersikap ramah kepada semua teman.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Empat Peristiwa Penting & Trisuci Waisak', lingkupMateri: 'Kelahiran Pangeran Siddharta, Pencapaian Penerangan Agung, dan Wafatnya Buddha dalam Perayaan Waisak', elementName: 'Sejarah', tpName: 'Menjelaskan tiga peristiwa suci yang diperingati pada Hari Raya Waisak.' },
              { babTitle: 'Bab 2: Makna Tiratana (Buddha, Dhamma, Sangha) & Puja Bakti', lingkupMateri: 'Berlindung kepada Buddha, Dhamma, Sangha; Menghafal Paritta/Mantra Puja Sehari-hari', elementName: 'Ritual', tpName: 'Melafalkan syair berlindung kepada Tiratana dan mengikuti puja bakti dengan khidmat.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengembangkan Cinta Kasih (Metta) & Belas Kasihan (Karuna)', lingkupMateri: 'Menolong Teman Kesusahan, Berbagi Bekal, Meminta Maaf, dan Menjaga Kebersihan Lingkungan', elementName: 'Etika', tpName: 'Menunjukkan sikap cinta kasih dan suka menolong kepada sesama makhluk.' },
              { babTitle: 'Bab 4: Syair Kebijaksanaan Dhammapada & Toleransi Bermain', lingkupMateri: 'Menghayati Syair Dhammapada Tentang Pikiran Baik dan Kerukunan Bermain Bersama Teman Berbeda Agama', elementName: 'Kitab Suci', tpName: 'Menerapkan pesan syair Dhammapada dalam berbicara santun dan menjaga kerukunan.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami pembabaran Dhamma pertama, hari raya Waisak-Asadha-Kathina-Magha Puja, Pancasila Buddhis & Brahmavihara, serta tiga bagian Tipitaka (Vinaya, Sutta, Abhidhamma).',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Pelepasan Agung hingga Pembabaran Dhamma Pertama (Asadha)', lingkupMateri: 'Perjuangan Petapa Siddharta, Kemenangan atas Mara, dan Khotbah Pertama kepada Lima Pertapa', elementName: 'Sejarah', tpName: 'Menceritakan kisah pencapaian Penerangan Agung dan pembabaran Dhamma pertama.' },
              { babTitle: 'Bab 2: Empat Hari Suci Agama Buddha (Waisak, Asadha, Kathina, Magha)', lingkupMateri: 'Makna dan Tradisi Perayaan Empat Hari Besar Umat Buddha serta Makna Simbolik Sarana Puja', elementName: 'Ritual', tpName: 'Menjelaskan makna keempat hari suci umat Buddha beserta simbol sarana puja.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Melatih Empat Sikap Luhur (Brahmavihara) & Panca Dhamma', lingkupMateri: 'Kasih Sayang (Metta), Welas Asih (Karuna), Simpati (Mudita), Keseimbangan Batin (Upekkha)', elementName: 'Etika', tpName: 'Mempraktikkan empat sikap luhur Brahmavihara dalam pergaulan di sekolah.' },
              { babTitle: 'Bab 4: Mengenal Pembagian Kitab Suci Tipitaka', lingkupMateri: 'Pengenalan Vinaya Pitaka, Sutta Pitaka, dan Abhidhamma Pitaka beserta Ajaran Moralnya', elementName: 'Kitab Suci', tpName: 'Membedakan tiga bagian utama kitab suci Tipitaka secara tepat.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Masa Kecil hingga Pematangan Karakter Siswa Utama Buddha', lingkupMateri: 'Keteladanan Y.A. Sariputta, Moggallana, Ananda, dan Peran Bakti Kepada Guru dan Orang Tua', elementName: 'Sejarah', tpName: 'Meneladani ketekunan belajar dan kesetiaan para siswa utama Buddha.' },
              { babTitle: 'Bab 2: Mengenal Meditasi Pernapasan (Anapanasati) untuk Ketenangan Batin', lingkupMateri: 'Praktik Duduk Meditasi Sadar Napas Sebelum Belajar agar Fokus, Tenang, dan Bahagia', elementName: 'Ritual', tpName: 'Mempraktikkan latihan kesadaran pernapasan untuk ketenangan dan konsentrasi belajar.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sifat Dana Paramita (Kemurahan Hati) & Peduli Lingkungan', lingkupMateri: 'Berbagi dengan Ketulusan (Dana), Menjaga Kelestarian Hewan dan Tumbuhan, serta Toleransi', elementName: 'Etika', tpName: 'Menerapkan kemurahan hati dan kepedulian merawat lingkungan sekitar.' },
              { babTitle: 'Bab 4: Ajaran dalam Sigalovada Sutta tentang Hormat Kepada Orang Tua & Guru', lingkupMateri: 'Lima Kewajiban Anak kepada Orang Tua dan Lima Kewajiban Murid kepada Guru', elementName: 'Kitab Suci', tpName: 'Melaksanakan kewajiban bakti kepada orang tua dan guru sesuai Sigalovada Sutta.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami sejarah Buddha Nusantara (Sriwijaya, Borobudur), puja bakti dan meditasi Metta Bhavana, Hukum Karma dan Empat Kebenaran Mulia, serta Mangala Sutta dan Karaniya Metta Sutta.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Kejayaan Agama Buddha di Sriwijaya & Candi Borobudur (Syailendra)', lingkupMateri: 'Pusat Pembelajaran Buddha Nusantara (Sakyakirti di Sriwijaya, Dharmapala, dan Relief Candi Borobudur)', elementName: 'Sejarah', tpName: 'Menganalisis warisan keilmuan Sriwijaya dan pesan moral relief Candi Borobudur.' },
              { babTitle: 'Bab 2: Meditasi Cinta Kasih (Metta Bhavana) & Tradisi Puja Bakti', lingkupMateri: 'Mengembangkan Pancaran Cinta Kasih kepada Diri Sendiri, Keluarga, Semua Makhluk Tanpa Batas', elementName: 'Ritual', tpName: 'Mempraktikkan meditasi Metta Bhavana dan puja bakti secara khidmat.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Memahami Hukum Karma & Kelahiran Kembali dalam Kehidupan', lingkupMateri: 'Perbuatan Baik dan Buruk Melalui Pikiran, Ucapan, Perbuatan serta Tanggung Jawab Diri', elementName: 'Etika', tpName: 'Menganalisis cara kerja Hukum Karma dalam mendorong perilaku jujur dan penuh kasih.' },
              { babTitle: 'Bab 4: Menghayati 38 Berkah Utama dalam Mangala Sutta', lingkupMateri: 'Berkah Bergaul dengan Orang Bijaksana, Berbakti pada Orang Tua, Hidup Jujur, dan Berbudi Luhur', elementName: 'Kitab Suci', tpName: 'Menerapkan isi ajaran Mangala Sutta dalam membangun kebiasaan hidup positif.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Agungnya Sejarah Parinibbana Buddha & Kerukunan di Era Majapahit', lingkupMateri: 'Pesan Terakhir Buddha (Appamadena Sampadetha), Semangat Kewaspadaan, dan Harmoni Siwa-Buddha Majapahit', elementName: 'Sejarah', tpName: 'Menghubungkan semangat kewaspadaan dan kerukunan Siwa-Buddha dengan toleransi bangsa.' },
              { babTitle: 'Bab 2: Makna Empat Kebenaran Mulia (Cattari Ariya Saccani)', lingkupMateri: 'Memahami Hakikat Dukkha, Sebabnya, Terhentinya, dan Jalan Mulia Berunsur Delapan', elementName: 'Kitab Suci', tpName: 'Menjelaskan Empat Kebenaran Mulia dan Jalan Mulia Berunsur Delapan secara sederhana.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Karaniya Metta Sutta & Tanggung Jawab Melestarikan Alam', lingkupMateri: 'Kajian Karaniya Metta Sutta tentang Cinta Kasih Universal dan Aksi Konservasi Lingkungan', elementName: 'Etika', tpName: 'Menerapkan cinta kasih universal untuk mencegah perundungan dan menjaga kelestarian alam.' },
              { babTitle: 'Bab 4: Pelaksanaan Upacara Kathina, Pelimpahan Jasa & Moderasi Beragama', lingkupMateri: 'Makna Pengabdian Kathina, Tradisi Pelimpahan Jasa (Pattidana), dan Dialog Damai Antarumat', elementName: 'Ritual', tpName: 'Memahami makna upacara Buddhis dan mempraktikkan moderasi beragama.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik menganalisis riwayat Buddha, konsili dan tradisi Buddhis di Indonesia; tempat suci Buddhis dan pengembangan batin Samatha-Vipassana; Hukum Kamma, Panca Sila-Panca Dhamma, dan Sigalovada Sutta; serta Paticcasamuppada dan Tilakkhana.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Konsili Buddhis & Perkembangan Tradisi Buddhis di Indonesia', lingkupMateri: 'Sejarah Pesamuan Agung (Sangha Samaya) I–IV, Mazhab Theravada, Mahayana, Tantrayana di Indonesia', elementName: 'Sejarah', tpName: 'Menganalisis sejarah konsili dan keragaman tradisi Buddhis yang harmonis di Indonesia.' },
              { babTitle: 'Bab 2: Mengenal Kitab Suci Tripitaka Secara Mendalam & Tilakkhana', lingkupMateri: 'Struktur Tripitaka Pali/Sansekerta dan Tiga Corak Umum Eksistensi (Anicca, Dukkha, Anatta)', elementName: 'Kitab Suci', tpName: 'Memahami hukum ketidakkekalan (Anicca) sebagai kunci kebijaksanaan menghadapi perubahan.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Etika Panca Sila, Panca Dhamma & Pencegahan Perundungan Remaja', lingkupMateri: 'Pengamalan Lima Aturan Moral dan Lima Kebajikan (Metta, Samma Ajiva, Santutthi, Sacca, Sati-Sampajanna)', elementName: 'Etika', tpName: 'Menerapkan Panca Sila dan Panca Dhamma dalam etika pergaulan dan media sosial.' },
              { babTitle: 'Bab 4: Meditasi Samatha Bhavana & Ziarah Tempat Suci Dhammayatra', lingkupMateri: 'Makna Empat Tempat Suci (Lumbini, Bodhgaya, Sarnath, Kusinara) dan Latihan Ketenangan Batin', elementName: 'Ritual', tpName: 'Mempraktikkan meditasi Samatha Bhavana dan memahami makna tempat suci Buddhis.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Penjabaran Mendalam Jalan Mulia Berunsur Delapan (Ariya Atthangika Magga)', lingkupMateri: 'Tiga Kelompok Latihan: Panna (Kebijaksanaan), Sila (Kemoralan), dan Samadhi (Konsentrasi)', elementName: 'Kitab Suci', tpName: 'Menganalisis penerapan delapan unsur jalan mulia dalam kehidupan pelajar SMP.' },
              { babTitle: 'Bab 2: Hukum Karma (Kamma) & Kelahiran Kembali (Punarbhava) dalam Etika Hidup', lingkupMateri: 'Jenis-Jenis Kamma Menurut Cara Berbuah dan Perannya dalam Membangun Tanggung Jawab Pribadi', elementName: 'Etika', tpName: 'Mengevaluasi pilihan tindakan harian berdasarkan pemahaman hukum Kamma.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pergaulan Sehat dalam Sigalovada Sutta (Enam Arah Hubungan Sosial)', lingkupMateri: 'Kewajiban Timbal Balik Orang Tua-Anak, Guru-Murid, Sahabat, dan Tokoh Rohani-Perumah Tangga', elementName: 'Etika', tpName: 'Menerapkan prinsip etika sosial Sigalovada Sutta dalam keluarga, sekolah, dan masyarakat.' },
              { babTitle: 'Bab 4: Pengembangan Batin Vipassana & Kepedulian Lingkungan Berbasis Dhamma', lingkupMateri: 'Pengamatan Pikiran dan Perasaan (Satipatthana) serta Aksi Pelestarian Ekosistem Sekolah', elementName: 'Ritual', tpName: 'Mempraktikkan kesadaran penuh Vipassana sederhana dan proyek pelestarian alam.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Hukum Sebab-Akibat yang Saling Bergantungan (Paticcasamuppada)', lingkupMateri: 'Dua Belas Rantai Sebab Akibat dan Cara Memutus Akar Ketidaktahuan (Avijja) dan Keserakahan', elementName: 'Kitab Suci', tpName: 'Menganalisis keterkaitan sebab-akibat fenomena kehidupan dalam Paticcasamuppada.' },
              { babTitle: 'Bab 2: Nilai Kerukunan dalam Prasasti Raja Asoka & Sejarah Buddhis Modern', lingkupMateri: 'Kebijakan Toleransi Raja Asoka, Candi-Candi Buddhis Nusantara, dan Kebangkitan Buddhis Indonesia', elementName: 'Sejarah', tpName: 'Mengapresiasi prinsip kerukunan lintas agama warisan Raja Asoka dan Nusantara.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Etika Anti-Narkoba, Anti-Judi, & Karakter Pemuda Buddhis Berintegritas', lingkupMateri: 'Sebab Kemunduran dalam Parabhava Sutta dan Sikap Menolak Narkoba, Miras, dan Judi Online', elementName: 'Etika', tpName: 'Menyajikan komitmen etis menolak pergaulan berisiko berdasarkan Parabhava Sutta.' },
              { babTitle: 'Bab 4: Peranan Puja Bakti dalam Moderasi Beragama & Bakti Sosial Komunitas', lingkupMateri: 'Keterbukaan Vihara dalam Pelayanan Kemanusiaan dan Aksi Pelestarian Alam Lintas Iman', elementName: 'Ritual', tpName: 'Melaksanakan kegiatan pelayanan sosial yang mencerminkan cinta kasih universal.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis Kalama Sutta tentang berpikir kritis, Pancasila Buddhis & Brahmavihara pada isu remaja dan etika digital, sejarah penyebaran Buddha di Asia-Nusantara & nilai Sutasoma, serta meditasi kesadaran penuh.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Berpikir Kritis & Rasionalitas Iman dalam Kalama Sutta', lingkupMateri: 'Sepuluh Kriteria Kalama Sutta dalam Menilai Kebenaran, Sains, dan Menghindari Hoaks Digital', elementName: 'Kitab Suci', tpName: 'Menganalisis prinsip kebebasan berpikir kritis dan bertanggung jawab dalam Kalama Sutta.' },
              { babTitle: 'Bab 2: Peran Sejarah Buddha Nusantara & Filsafat Sutasoma dalam Kebhinekaan', lingkupMateri: 'Kosmologi Borobudur, Karya Empu Tantular, dan Kontribusi Umat Buddha bagi Persatuan Bangsa', elementName: 'Sejarah', tpName: 'Mengevaluasi relevansi nilai Sutasoma terhadap toleransi dan moderasi beragama.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Etika Pergaulan Remaja, Anti-Narkoba & Etika Pemanfaatan Teknologi AI', lingkupMateri: 'Penerapan Panca Sila, Panca Dhamma, dan Brahmavihara dalam Interaksi Media Sosial dan AI', elementName: 'Etika', tpName: 'Menerapkan etika Buddhis untuk menjaga integritas diri di era teknologi dan kecerdasan artifisial.' },
              { babTitle: 'Bab 4: Meditasi Kesadaran Penuh (Mindfulness) & Aksi Ekologis Pemuda', lingkupMateri: 'Praktik Samatha-Vipassana untuk Kesehatan Mental dan Aksi Mitigasi Krisis Iklim Sekolah', elementName: 'Ritual', tpName: 'Mempraktikkan meditasi kesadaran penuh dan merancang aksi ramah lingkungan.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis Parabhava Sutta dan Vyagghapajja Sutta, kepemimpinan Dasa Raja Dhamma, keluarga harmonis dan etika profesi, praktik Vipassana dan puja lintas mazhab, serta sejarah kebangkitan Buddhis Indonesia modern dan perdamaian dunia.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Keselarasan Dhamma dengan Ilmu Pengetahuan Modern & Alam Semesta', lingkupMateri: 'Kosmologi Buddhis, Hukum Anicca, Paticcasamuppada, dan Dialognya dengan Sains Kontemporer', elementName: 'Kitab Suci', tpName: 'Menganalisis titik temu prinsip-prinsip ajaran Buddha dengan penemuan sains modern.' },
              { babTitle: 'Bab 2: Konsep Perdamaian Dunia & Resolusi Konflik Nir-Kekerasan (Ahimsa)', lingkupMateri: 'Ajaran Buddha tentang Penciptaan Perdamaian, Anti-Kekerasan, dan Kepedulian Hak Asasi Manusia', elementName: 'Etika', tpName: 'Merancang pendekatan nir-kekerasan dalam menyelesaikan konflik di lingkungan sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sejarah Kebangkitan Agama Buddha Indonesia Abad ke-20 & Tokohnya', lingkupMateri: 'Peran Bikkhu Ashin Jinarakkhita, Peristiwa Waisak Nasional Borobudur, dan Kehidupan Umat Buddha Kini', elementName: 'Sejarah', tpName: 'Menganalisis sejarah kebangkitan dan kontribusi umat Buddha Indonesia di era modern.' },
              { babTitle: 'Bab 4: Meditasi Vipassana Mendalam & Pengelolaan Emosi Remaja', lingkupMateri: 'Latihan Pengamatan Empat Landasan Perhatian (Satipatthana) dan Keseimbangan Batin', elementName: 'Ritual', tpName: 'Mempraktikkan meditasi Satipatthana untuk memperkuat kejernihan pikir dan kendali diri.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Kepemimpinan Dasa Raja Dhamma & Etika Profesi (Samma Ajiva)', lingkupMateri: 'Sepuluh Kualitas Pemimpin Berintegritas (Dana, Sila, Pariccaga, Ajjava, Maddava, Tapa, Akkodha, Avihimsa, Khanti, Avirodhana)', elementName: 'Etika', tpName: 'Mengevaluasi model kepemimpinan Dasa Raja Dhamma dan mata pencaharian benar (Samma Ajiva).' },
              { babTitle: 'Bab 2: Kesejahteraan Hidup dalam Vyagghapajja Sutta & Keluarga Harmonis', lingkupMateri: 'Empat Faktor Keberhasilan Duniawi (Utthana-Sampada, Arakkha, Kalyanamittata, Samajivikata) & Keluarga Bahagia', elementName: 'Kitab Suci', tpName: 'Menerapkan etika ekonomi bijak dan persiapan membangun keluarga harmonis.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Dialog Lintas Iman, Moderasi Beragama & Toleransi Masyarakat Majemuk', lingkupMateri: 'Prinsip Keterbukaan Dharma dan Kolaborasi Kemanusiaan Antarumat Beragama di Indonesia', elementName: 'Sejarah', tpName: 'Berperan aktif membangun dialog persahabatan lintas agama dan budaya.' },
              { babTitle: 'Bab 4: Proyek Sosial Kemanusiaan & Pelestarian Ekosistem Berkelanjutan', lingkupMateri: 'Aksi Nyata Pelayanan Masyarakat (Dana Paramita) dan Konservasi Lingkungan Berkelanjutan', elementName: 'Ritual', tpName: 'Menyajikan proyek pelayanan kemanusiaan dan kepedulian alam sebagai wujud pengamalan Dhamma.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Agama Khonghucu & Budi Pekerti',
    elements: [
      {
        name: 'Sejarah Suci',
        descriptionByPhase: {
          A: 'Mengenal kisah teladan Nabi Kongzi (Kong Hu Cu) sejak masa kecil yang rajin belajar dan hormat kepada ibu.',
          B: 'Memahami perjalanan kehidupan Nabi Kongzi sebagai pendidik agung, pembaharu moral, dan kisah murid-murid utamanya.',
          C: 'Memahami silsilah para nabi purba (Yao, Shun, Yu, Tang, Wen, Wu, Zhou Gong) sebagai peletak dasar ajaran Ru/Khonghucu.',
          D: 'Menganalisis perjalanan pengembaraan Nabi Kongzi, pewarisan ajaran oleh Zengzi, Zisi, dan Mengzi, serta perkembangan di Nusantara.',
          E: 'Menganalisis sejarah perkembangan agama Khonghucu di Indonesia (THHK, MATAKIN) dan peran tokohnya dalam kebangsaan.',
          F: 'Menganalisis sejarah pemikiran klasik Ru (Kongzi, Mengzi, Xunzi, Dong Zhongshu, Zhu Xi) dan relevansinya bagi peradaban dunia.',
        },
      },
      {
        name: 'Kitab Suci',
        descriptionByPhase: {
          A: 'Mengenal nama kitab suci Si Shu (Kitab Yang Empat) dan menghafal kalimat mutiara pendek Lun Yu tentang bakti dan belajar.',
          B: 'Memahami bagian kitab suci Si Shu (Da Xue, Zhong Yong, Lun Yu, Mengzi) dan Wu Jing (Kitab Yang Lima) secara dasar.',
          C: 'Memahami ayat-ayat suci Da Xue (Ajaran Besar) dan Zhong Yong (Tengah Sempurna) tentang membina diri dan keluarga.',
          D: 'Menganalisis makna ajaran moral dalam Lun Yu (Sabda Suci) dan Mengzi tentang kebaikan kodrat manusia (Xing Shan).',
          E: 'Menganalisis hakikat Jalan Suci (Dao), Keselarasan (He), dan Delapan Langkah Pembinaan Diri dalam Kitab Da Xue.',
          F: 'Menganalisis pendalaman kitab Zhong Yong, Li Ji, dan Yi Jing dalam membentuk kebijaksanaan hidup dan kepemimpinan bermoral.',
        },
      },
      {
        name: 'Keimanan',
        descriptionByPhase: {
          A: 'Mengenal Tian (Tuhan Yang Maha Esa) sebagai Pencipta dan Pemelihara serta bersyukur dalam doa harian.',
          B: 'Memahami Pengakuan Iman Khonghucu (Ba Cheng Zhen Gui / Delapan Pengakuan Iman) dalam kehidupan sehari-hari.',
          C: 'Memahami hubungan harmonis antara Tian (Tuhan), Di (Bumi), dan Ren (Manusia) sebagai San Cai (Tiga Unsur Semesta).',
          D: 'Menganalisis makna Firman Tian (Tian Ming), watak sejati manusia (Xing), dan ketulusan iman (Cheng) dalam beribadah.',
          E: 'Menganalisis pemahaman keimanan (Cheng Xin) sebagai landasan etika menghadapi modernitas, sains, dan teknologi.',
          F: 'Menganalisis penghayatan iman (Wei De Dong Tian - hanya kebajikan berkenan kepada Tian) dalam tanggung jawab sosial dan global.',
        },
      },
      {
        name: 'Tata Laku',
        descriptionByPhase: {
          A: 'Membiasakan sikap Xiao (berbakti kepada orang tua), hormat kepada guru, jujur, ramah, dan menjaga kebersihan.',
          B: 'Mempraktikkan Wu Chang (Lima Kebajikan: Ren, Yi, Li, Zhi, Xin) dan Ba De (Delapan Kebajikan) dalam pergaulan.',
          C: 'Memahami makna Junzi (Susilawan/Manusia Budiman), konsep Shu (tepa selira/tidak memperlakukan orang lain hal yang tak disuka), dan menjaga alam.',
          D: 'Menerapkan Wu Lun (Lima Hubungan Kemasyarakatan) dan Wu Chang dalam membangun harmoni keluarga, sekolah, dan moderasi beragama.',
          E: 'Menganalisis pembentukan pribadi Junzi melalui pembinaan diri (Xiu Shen) dan etika bermedia sosial.',
          F: 'Menganalisis tanggung jawab kepemimpinan moral, keharmonisan keluarga, hukum negara, dan perdamaian dunia (Da Tong).',
        },
      },
      {
        name: 'Tata Ibadah',
        descriptionByPhase: {
          A: 'Mengenal Litang/Klenteng, cara memberi hormat Bai (Merangkapkan Tangan Baishi), doa harian, dan hari raya Tahun Baru Imlek.',
          B: 'Memahami tata cara sembahyang dengan dupa (Xiang) dan makna hari besar Qingming, Duanwu, Zhongqiu, serta Hari Lahir Kongzi.',
          C: 'Memahami makna sembahyang kepada Tian, Nabi Kongzi, dan penghormatan leluhur sebagai wujud bakti (Xiao).',
          D: 'Mempraktikkan upacara sembahyang Jing Tian Gong, persembahan suci yang sederhana dan ramah lingkungan, serta nyanyian rohani.',
          E: 'Menganalisis makna filosofis upacara adat kelahiran, kedewasaan (Guan Li / Ji Li), dan pernikahan dalam tradisi Khonghucu.',
          F: 'Menganalisis nilai spiritual ritual suci Khonghucu dalam membangun kesalehan sosial, toleransi, dan pelestarian budaya Nusantara.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal Tian (Tuhan YME), masa kecil Nabi Kongzi, kitab Si Shu dan kalimat bijak Lun Yu, membiasakan sikap bakti (Xiao) dan jujur, serta mengenal cara hormat Baishi dan doa harian.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Tian (Tuhan YME) & Sikap Syukur Setiap Hari', lingkupMateri: 'Tian Pencipta Alam Semesta; Doa Pagi dan Sebelum Belajar; Merawat Diri Sebagai Ungkapan Syukur', elementName: 'Keimanan', tpName: 'Mengenal Tian sebagai Tuhan Yang Maha Esa dan membiasakan doa syukur harian.' },
              { babTitle: 'Bab 2: Masa Kecil Nabi Kongzi yang Rajin Belajar & Sayang Ibu', lingkupMateri: 'Kisah Ketekunan Belajar Nabi Kongzi, Sikap Sopan Santun, dan Hormat kepada Orang Tua (Xiao)', elementName: 'Sejarah Suci', tpName: 'Menceritakan keteladanan masa kecil Nabi Kongzi dan berbakti kepada orang tua.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sikap Hormat Baishi, Kebersihan Diri & Kalimat Bijak Lun Yu', lingkupMateri: 'Cara Merangkapkan Tangan Salam (Baishi/Gongshou), Berbicara Jujur, dan Rukun dengan Semua Teman', elementName: 'Tata Ibadah', tpName: 'Mempraktikkan salam Baishi yang santun serta sikap jujur kepada teman dan guru.' },
              { babTitle: 'Bab 4: Mengenal Litang, Perayaan Tahun Baru Imlek & Merawat Alam', lingkupMateri: 'Kegembiraan Tahun Baru Imlek (Saling Memaafkan dan Berbagi), serta Merawat Tanaman dan Kebersihan Sekolah', elementName: 'Tata Laku', tpName: 'Menjelaskan makna silaturahmi Tahun Baru Imlek dan mempraktikkan peduli lingkungan.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Belajar Sepanjang Hayat & Kitab Suci Si Shu', lingkupMateri: 'Mengenal Nama Kitab Suci Si Shu dan Menghafal Sabda Nabi tentang Gembira Belajar dan Berteman', elementName: 'Kitab Suci', tpName: 'Mengenal kitab suci Si Shu dan menumbuhkan kegemaran belajar bersama teman.' },
              { babTitle: 'Bab 2: Delapan Pengakuan Iman (Pengenalan Awal) & Kasih Keluarga', lingkupMateri: 'Meyakini Bimbingan Tian, Menyayangi Ayah-Ibu-Saudara, dan Membantu Pekerjaan Rumah', elementName: 'Keimanan', tpName: 'Menunjukkan rasa syukur kepada Tian melalui kasih sayang dalam keluarga.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sifat Jujur (Xin), Sopan Santun (Li), dan Tepa Selira', lingkupMateri: 'Berjanji dan Menepati Janji, Mengucapkan Tolong-Maaf-Terima Kasih, dan Menghargai Teman Berbeda Agama', elementName: 'Tata Laku', tpName: 'Membiasakan sikap jujur, sopan santun, dan hormat dalam pergaulan di kelas.' },
              { babTitle: 'Bab 4: Tata Cara Sembahyang Sederhana & Hari Persaudaraan Cap Go Meh', lingkupMateri: 'Adab di Ruang Ibadah Litang/Klenteng, Menghormati Orang Tua, dan Menjaga Kebersihan Alam', elementName: 'Tata Ibadah', tpName: 'Mempraktikkan adab beribadah yang tertib dan menjaga keharmonisan lingkungan.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami Nabi Kongzi sebagai pendidik agung, bagian Si Shu dan Wu Jing, Ba Cheng Zhen Gui (Delapan Pengakuan Iman), Wu Chang (Lima Kebajikan) dan Ba De, serta makna hari raya suci Khonghucu.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Nabi Kongzi Sebagai Pendidik Agung & Murid-Muridnya', lingkupMateri: 'Prinsip Pendidikan Tanpa Diskriminasi (You Jiao Wu Lei) serta Keteladanan Yanhui dan Zilu', elementName: 'Sejarah Suci', tpName: 'Menganalisis teladan Nabi Kongzi dalam mendidik tanpa membeda-bedakan latar belakang.' },
              { babTitle: 'Bab 2: Delapan Pengakuan Iman (Ba Cheng Zhen Gui) Bagian 1–4', lingkupMateri: 'Sepenuh Iman kepada Tian, Menegakkan Jalan Suci, Menjunjung Nabi Kongzi, dan Menghayati Kitab Suci', elementName: 'Keimanan', tpName: 'Menjelaskan makna bagian awal Delapan Pengakuan Iman Khonghucu.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Lima Kebajikan Utama (Wu Chang: Ren, Yi, Li, Zhi, Xin)', lingkupMateri: 'Cinta Kasih, Kebenaran/Keadilan, Kesusilaan, Kebijaksanaan, dan Dapat Dipercaya dalam Keseharian', elementName: 'Tata Laku', tpName: 'Menerapkan lima kebajikan Wu Chang dalam persahabatan dan belajar di sekolah.' },
              { babTitle: 'Bab 4: Mengenal Makna Sembahyang dengan Dupa & Hari Qingming', lingkupMateri: 'Makna Simbolik Dupa (Xiang) sebagai Pengantar Doa Hati Suci dan Penghormatan Leluhur pada Qingming', elementName: 'Tata Ibadah', tpName: 'Menjelaskan makna ibadah dengan dupa dan penghormatan kepada leluhur.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Mengenal Bagian Kitab Suci Si Shu dan Wu Jing', lingkupMateri: 'Empat Kitab Pokok (Da Xue, Zhong Yong, Lun Yu, Mengzi) dan Lima Kitab Klasik (Wu Jing)', elementName: 'Kitab Suci', tpName: 'Mengidentifikasi pembagian kitab suci Si Shu dan Wu Jing beserta pesan pokoknya.' },
              { babTitle: 'Bab 2: Delapan Kebajikan (Ba De) & Kebhinekaan Indonesia', lingkupMateri: 'Xiao, Ti, Zhong, Xin, Li, Yi, Lian, Chi (Bakti, Rendah Hati, Setia, Jujur, Susila, Keadilan, Suci Hati, Malu Berbuat Salah)', elementName: 'Tata Laku', tpName: 'Mempraktikkan nilai delapan kebajikan Ba De dalam kerukunan masyarakat majemuk.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Delapan Pengakuan Iman Bagian 5–8 & Karya Pembinaan Diri', lingkupMateri: 'Mengamalkan Xiao, Menciptakan Perdamaian Dunia, dan Keyakinan atas Hukum Kebajikan', elementName: 'Keimanan', tpName: 'Menghubungkan keimanan kepada Tian dengan tanggung jawab menjaga perdamaian sekitar.' },
              { babTitle: 'Bab 4: Makna Hari Suci Duanwu, Zhongqiu, & Hari Lahir Nabi Kongzi', lingkupMateri: 'Nilai Patriotisme Qu Yuan (Duanwu), Kebersamaan Keluarga (Zhongqiu), dan Peringatan Kelahiran Nabi', elementName: 'Tata Ibadah', tpName: 'Menjelaskan nilai moral hari-hari suci umat Khonghucu dan pelestarian lingkungan.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami para nabi purba peletak dasar Ru, ajaran Da Xue dan Zhong Yong, keharmonisan San Cai (Tian-Di-Ren), pribadi susilawan Junzi dan prinsip Shu (tepa selira), serta penghormatan kepada Tian dan leluhur.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Nabi-Nabi Purba (Yao, Shun, Yu, Tang, Wen, Wu, Zhou Gong)', lingkupMateri: 'Keteladanan Kepemimpinan Bijaksana dan Pengabdian untuk Kesejahteraan Rakyat oleh Para Raja Suci Purba', elementName: 'Sejarah Suci', tpName: 'Menganalisis teladan kepemimpinan yang adil dan mengutamakan rakyat dari para nabi purba.' },
              { babTitle: 'Bab 2: Harmonisasi Tiga Unsur Semesta (San Cai: Tian, Di, Ren)', lingkupMateri: 'Keselarasan antara Tuhan, Alam Bumi, dan Manusia dalam Tanggung Jawab Menjaga Ekosistem Lingkungan', elementName: 'Keimanan', tpName: 'Menerapkan pemahaman harmoni Tian-Di-Ren dalam aksi nyata pelestarian alam.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Menjadi Pribadi Susilawan (Junzi) & Prinsip Tepa Selira (Shu)', lingkupMateri: 'Aturan Emas: Apa yang Diri Sendiri Tiada Inginkan Janganlah Diberikan kepada Orang Lain', elementName: 'Tata Laku', tpName: 'Menerapkan prinsip tepa selira (Shu) untuk mencegah perundungan dan menjaga toleransi.' },
              { babTitle: 'Bab 4: Kajian Kitab Suci Da Xue: Ajaran Besar Membina Diri', lingkupMateri: 'Tiga Tujuan Pokok Da Xue: Menggemilangkan Kebajikan, Mengasihi Rakyat, dan Berhenti pada Puncak Kebaikan', elementName: 'Kitab Suci', tpName: 'Menjelaskan langkah pembinaan diri dari kitab Da Xue dalam kehidupan pelajar.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Kajian Kitab Zhong Yong (Tengah Sempurna & Jalan Keseimbangan)', lingkupMateri: 'Makna Keseimbangan Emosi dan Perilaku (Zhong He) serta Kesungguhan Iman (Cheng)', elementName: 'Kitab Suci', tpName: 'Menerapkan sikap tengah sempurna yang adil, tidak berlebihan, dan harmonis.' },
              { babTitle: 'Bab 2: Makna Bakti (Xiao) Sejati & Penghormatan kepada Leluhur', lingkupMateri: 'Wujud Bakti kepada Orang Tua Semasa Hidup dan Tradisi Penghormatan Leluhur di Altar/Qingming', elementName: 'Tata Ibadah', tpName: 'Menjelaskan makna etis penghormatan leluhur sebagai penguatan karakter bakti.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Tanggap terhadap Permasalahan Sosial & Pelestarian Lingkungan', lingkupMateri: 'Solidaritas Kemanusiaan, Kejujuran Akademik, dan Gerakan Mengurangi Sampah di Sekolah', elementName: 'Tata Laku', tpName: 'Melaksanakan aksi kepedulian sosial dan lingkungan hidup secara kolaboratif.' },
              { babTitle: 'Bab 4: Persiapan Menuju Remaja Beriman & Toleran dalam Keberagaman', lingkupMateri: 'Dialog Harmonis Lintas Iman (Si Hai Zhi Nei Jie Xiong Di Ye - Empat Penjuru Lautan Semua Bersaudara)', elementName: 'Keimanan', tpName: 'Mempraktikkan semboyan persaudaraan universal dalam kehidupan bermasyarakat.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik menganalisis pengembaraan Nabi Kongzi dan penerusnya (Zengzi, Zisi, Mengzi), nilai Lun Yu dan Mengzi tentang kebaikan kodrat manusia, Firman Tian dan ketulusan iman (Cheng), Wu Lun dan Wu Chang dalam moderasi beragama, serta upacara Jing Tian Gong.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Pengembaraan Nabi Kongzi & Pewarisan Ajaran oleh Zengzi dan Zisi', lingkupMateri: 'Keteguhan Nabi Kongzi Menyebarkan Jalan Suci di Masa Sulit dan Dedikasi Penyusunan Kitab Suci', elementName: 'Sejarah Suci', tpName: 'Menganalisis keteguhan prinsip Nabi Kongzi dalam menghadapi tantangan zaman.' },
              { babTitle: 'Bab 2: Mengenal Sifat Dasar Manusia yang Baik (Xing Shan) dalam Kitab Mengzi', lingkupMateri: 'Empat Benih Kebajikan (Rasa Belas Kasih, Malu Berbuat Salah, Hormat, Membedakan Benar-Salah)', elementName: 'Kitab Suci', tpName: 'Mengembangkan empat benih kebajikan kodrati manusia dalam pergaulan SMP.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Firman Tian (Tian Ming) & Ketulusan Hati (Cheng) dalam Keimanan', lingkupMateri: 'Hubungan Watak Sejati Anugerah Tian dengan Kesungguhan Menjalankan Kebajikan Sehari-hari', elementName: 'Keimanan', tpName: 'Menghubungkan konsep Tian Ming dengan kesadaran tanggung jawab pribadi remaja.' },
              { babTitle: 'Bab 4: Lima Hubungan Sosial (Wu Lun) & Upacara Sembahyang Jing Tian Gong', lingkupMateri: 'Harmoni Hubungan Penguasa-Rakyat, Orang Tua-Anak, Suami-Istri, Saudara Tua-Muda, dan Sahabat', elementName: 'Tata Laku', tpName: 'Menerapkan etika Wu Lun dan memahami makna upacara Jing Tian Gong.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Sabda Suci Lun Yu tentang Persahabatan, Etika Digital & Integritas', lingkupMateri: 'Memilih Sahabat yang Jujur, Tulus, dan Berpengetahuan (Yi You San); Etika Berkomunikasi Santun', elementName: 'Kitab Suci', tpName: 'Menganalisis prinsip persahabatan mulia dan kejujuran dalam Sabda Suci Lun Yu.' },
              { babTitle: 'Bab 2: Perkembangan Agama Khonghucu di Nusantara & Akulturasi Budaya', lingkupMateri: 'Sejarah Perkembangan Komunitas Khonghucu di Indonesia dan Harmoni Budaya Nusantara', elementName: 'Sejarah Suci', tpName: 'Menjelaskan jejak sejarah dan kontribusi sosial umat Khonghucu di Indonesia.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengendalikan Nafsu Duniawi & Menjaga Kesucian Lingkungan Hidup', lingkupMateri: 'Sikap Sederhana, Anti-Judi dan Anti-Narkoba, serta Tanggung Jawab Konservasi Alam', elementName: 'Tata Laku', tpName: 'Menolak perilaku berisiko remaja dan melaksanakan aksi kepedulian ekologi.' },
              { babTitle: 'Bab 4: Peribadatan Umat Khonghucu yang Sederhana & Ramah Lingkungan', lingkupMateri: 'Tata Laksana Ibadah di Lithang, Penggunaan Sarana Puja secara Bijak, dan Nyanyian Rohani', elementName: 'Tata Ibadah', tpName: 'Mempraktikkan ibadah Khonghucu dengan khidmat serta menjaga kebersihan lingkungan.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Delapan Langkah Pembinaan Diri dalam Da Xue Menuju Dunia Damai', lingkupMateri: 'Ge Wu, Zhi Zhi, Cheng Yi, Zheng Xin, Xiu Shen, Qi Jia, Zhi Guo, Ping Tian Xia (Meneliti hingga Perdamaian)', elementName: 'Kitab Suci', tpName: 'Menganalisis keterkaitan pembinaan diri pribadi dengan terwujudnya kedamaian masyarakat.' },
              { babTitle: 'Bab 2: Harmoni Kebhinekaan & Moderasi Beragama dalam Perspektif Ru', lingkupMateri: 'Prinsip Junzi He Er Bu Tong (Harmoni dalam Perbedaan Tanpa Mengorbankan Prinsip Kebenaran)', elementName: 'Tata Laku', tpName: 'Menerapkan prinsip Junzi He Er Bu Tong dalam dialog masyarakat majemuk Indonesia.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pemaknaan Puncak Iman: Wei De Dong Tian dalam Aksi Sosial', lingkupMateri: 'Hanya Kebajikanlah yang Berkenan kepada Tian; Gerakan Bakti Sosial Remaja', elementName: 'Keimanan', tpName: 'Mewujudkan tindakan kebajikan nyata bagi warga sekolah dan masyarakat sekitar.' },
              { babTitle: 'Bab 4: Persiapan Pemuda Khonghucu Memasuki Pendidikan Menengah', lingkupMateri: 'Komitmen Integritas Moral, Cita-Cita Luhur, dan Pengabdian Lingkungan Berkelanjutan', elementName: 'Tata Ibadah', tpName: 'Merumuskan rencana pembinaan diri dan kontribusi positif sebagai pelajar beriman.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis sejarah perkembangan Khonghucu di Indonesia (THHK, MATAKIN), hakikat Jalan Suci (Dao) dan keselarasan (He) dalam Da Xue-Zhong Yong, Cheng Xin sebagai landasan etika sains-teknologi, pembinaan diri Junzi era digital, serta upacara kedewasaan (Guan Li / Ji Li).',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Sejarah THHK, MATAKIN & Kebangkitan Pendidikan Khonghucu di Indonesia', lingkupMateri: 'Peran Tiong Hoa Hwee Koan (1900), MATAKIN (1955), dan Tokoh Khonghucu dalam Pergerakan Nasional', elementName: 'Sejarah Suci', tpName: 'Menganalisis sejarah organisasi dan kontribusi pendidikan umat Khonghucu di Indonesia.' },
              { babTitle: 'Bab 2: Jalan Suci (Dao), Keselarasan (He) & Ketulusan Iman (Cheng Xin)', lingkupMateri: 'Pembinaan Watak Sejati di Era Digital dan Sikap Etis terhadap Perkembangan Ilmu dan Teknologi', elementName: 'Keimanan', tpName: 'Menerapkan ketulusan iman Cheng Xin dalam menghadapi tantangan teknologi modern.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pembentukan Pribadi Junzi & Tanggung Jawab Ekologis Pemuda', lingkupMateri: 'Disiplin Xiu Shen, Etika Pergaulan Sehat dan Media Sosial, serta Aksi Pelestarian Alam', elementName: 'Tata Laku', tpName: 'Menunjukkan karakter pribadi Junzi dalam interaksi digital dan aksi lingkungan hidup.' },
              { babTitle: 'Bab 4: Makna Upacara Kedewasaan (Guan Li / Ji Li) & Bakti kepada Orang Tua', lingkupMateri: 'Filosofi Simbolis Transisi Menuju Dewasa yang Bertanggung Jawab Secara Moral dan Sosial', elementName: 'Tata Ibadah', tpName: 'Menjelaskan makna moral dan spiritual upacara kedewasaan dalam tradisi Khonghucu.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis pemikiran klasik Ru (Kongzi, Mengzi, Xunzi, Zhu Xi), pendalaman Zhong Yong-Li Ji-Yi Jing, prinsip Wei De Dong Tian dalam keadilan global, kepemimpinan moral dan keluarga harmonis (Da Tong), serta nilai spiritual ritual Khonghucu dalam masyarakat majemuk.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Pemikiran Klasik Ru: Kongzi, Mengzi, Xunzi, dan Neo-Konfusianisme Zhu Xi', lingkupMateri: 'Perbandingan Pandangan Kodrat Manusia, Pendidikan Kesusilaan (Li), dan Penalaran Rasional (Ge Wu)', elementName: 'Sejarah Suci', tpName: 'Menganalisis evolusi pemikiran moral dan pendidikan dalam tradisi klasik Ru.' },
              { babTitle: 'Bab 2: Pendalaman Kitab Zhong Yong & Etika Ilmu Pengetahuan Modern', lingkupMateri: 'Makna Kesejatian (Cheng) sebagai Jalan Menuju Keharmonisan Sains, Kemanusiaan, dan Lingkungan', elementName: 'Kitab Suci', tpName: 'Menghubungkan ajaran kitab Zhong Yong dengan etika pemanfaatan sains dan AI.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kepemimpinan Bermoral, Keadilan Sosial & Hukum Negara', lingkupMateri: 'Prinsip Pemerintahan Berdasarkan Kebajikan (De Zhi) dan Anti-Korupsi dalam Ajaran Ru', elementName: 'Tata Laku', tpName: 'Mengevaluasi prinsip kepemimpinan bermoral dan penegakan keadilan sosial.' },
              { babTitle: 'Bab 4: Spiritualitas Ibadah & Dialog Lintas Iman Nusantara', lingkupMateri: 'Keterlibatan Sosial Komunitas Lithang/MATAKIN dan Persahabatan Lintas Agama di Indonesia', elementName: 'Tata Ibadah', tpName: 'Merancang program kolaborasi kemanusiaan antarumat beragama di lingkungan sekolah.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Cita-Cita Dunia Damai (Da Tong / Great Harmony) dalam Kitab Li Ji', lingkupMateri: 'Visi Masyarakat Adil, Sejahtera, Menjaga Kepercayaan, dan Memelihara Kaum Lemah (Tian Xia Wei Gong)', elementName: 'Kitab Suci', tpName: 'Menganalisis konsep tatanan dunia harmonis (Da Tong) dalam konteks tantangan global.' },
              { babTitle: 'Bab 2: Keharmonisan Keluarga (Qi Jia) & Etika Profesi Masa Depan', lingkupMateri: 'Persiapan Pernikahan Bermartabat dalam Tradisi Khonghucu serta Integritas Kerja dan Pengabdian', elementName: 'Tata Laku', tpName: 'Merumuskan prinsip membangun keluarga harmonis dan etika profesi yang terpercaya.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Wei De Dong Tian: Kontribusi Pemuda Khonghucu bagi HAM & Demokrasi', lingkupMateri: 'Penghargaan Martabat Manusia, Moderasi Beragama, dan Tanggung Jawab Warga Negara Pancasila', elementName: 'Keimanan', tpName: 'Menerapkan nilai Wei De Dong Tian dalam membela keadilan, HAM, dan persatuan bangsa.' },
              { babTitle: 'Bab 4: Proyek Sosial Kemanusiaan & Pelestarian Alam Lintas Generasi', lingkupMateri: 'Implementasi Nyata Filantropi Remaja dan Pelestarian Lingkungan Hidup Berkelanjutan', elementName: 'Tata Ibadah', tpName: 'Menyajikan laporan proyek pengabdian masyarakat berbasis cinta kasih universal.' },
            ],
          },
        },
      },
    },
  },
  {
    subject: 'Pendidikan Kepercayaan Terhadap Tuhan YME',
    elements: [
      {
        name: 'Sejarah',
        descriptionByPhase: {
          A: 'Mengenal tokoh-tokoh panutan dan nilai-nilai luhur budi pekerti warisan budaya Nusantara.',
          B: 'Memahami asal-usul dan keragaman paguyuban penghayat kepercayaan di Indonesia yang menjunjung persatuan.',
          C: 'Memahami sejarah perkembangan ajaran Kepercayaan Terhadap Tuhan YME dan kontribusinya bagi kemerdekaan dan kebudayaan bangsa.',
          D: 'Menganalisis peran penghayat kepercayaan dalam merawat kearifan lokal Nusantara dan mempertahankan jati diri bangsa.',
          E: 'Menganalisis perjalanan pengakuan konstitusional Penghayat Kepercayaan (UUD 1945 Pasal 29) dan dialog kebangsaan.',
          F: 'Menganalisis pemikiran filosofis tokoh-tokoh Penghayat Kepercayaan Nusantara serta relevansinya terhadap etika global modern.',
        },
      },
      {
        name: 'Budi Pekerti',
        descriptionByPhase: {
          A: 'Membiasakan sikap jujur, rukun, santun, berbakti kepada orang tua dan guru, serta gotong royong di rumah dan sekolah.',
          B: 'Mempraktikkan nilai tepa selira, rendah hati, tanggung jawab, dan menjaga keharmonisan pergaulan lintas latar belakang.',
          C: 'Menganalisis nilai budi luhur (eling, waspada, sabar, narima, rila) untuk menghindari perilaku negatif dan perundungan.',
          D: 'Menerapkan nilai budi luhur dalam pengendalian emosi, etika pergaulan remaja, cinta tanah air, dan moderasi berkeyakinan.',
          E: 'Menganalisis etika integritas diri, anti-hoaks di media digital, kesetaraan martabat manusia, dan harmoni sosial.',
          F: 'Menganalisis penerapan budi luhur dalam kepemimpinan berintegritas, keluarga sejahtera, keadilan sosial, dan etika profesi.',
        },
      },
      {
        name: 'Keagungan Tuhan',
        descriptionByPhase: {
          A: 'Mengenal sifat-sifat keagungan Tuhan Yang Maha Esa melalui alam semesta, tubuh manusia, dan kehidupan keluarga.',
          B: 'Memahami hubungan manusia dengan Tuhan Yang Maha Esa sebagai sumber hidup, keselamatan, dan kebijaksanaan.',
          C: 'Menghayati keagungan Tuhan Yang Maha Esa dalam keselarasan ciptaan (makrokosmos dan mikrokosmos / jagat gedhe lan jagat cilik).',
          D: 'Menganalisis makna ketuhanan Yang Maha Esa (Sangkan Paraning Dumadi) dan kesadaran diri manusia di hadapan Sang Pencipta.',
          E: 'Menganalisis konsep Manunggaling Kawula Gusti / kesadaran spiritual yang melahirkan kasih sayang universal kepada semesta.',
          F: 'Menganalisis penghayatan keagungan Tuhan dalam menghadapi tantangan sains, kecerdasan artifisial, dan krisis kemanusiaan.',
        },
      },
      {
        name: 'Pengamalan Ajaran',
        descriptionByPhase: {
          A: 'Membiasakan doa dan hening/semedi sederhana sebelum beraktivitas serta merawat tanaman dan kebersihan sekitar.',
          B: 'Mempraktikkan olah rasa/hening, syukur kepada Tuhan, serta aksi memelihara alam lingkungan (Memayu Hayuning Bawana).',
          C: 'Melaksanakan laku spiritual hening/manekung, upacara tradisi penghayat secara sederhana, dan pelestarian lingkungan hidup.',
          D: 'Mempraktikkan tata cara penghayatan/hening, ketekunan olah batin untuk kesehatan mental, dan pengabdian sosial.',
          E: 'Menganalisis nilai filosofis laku hening, adat tradisi Nusantara, serta proyek pelestarian ekosistem menghadapi krisis iklim.',
          F: 'Merancang aksi nyata pengamalan ajaran Memayu Hayuning Bawana untuk perdamaian masyarakat majemuk dan kelestarian bumi.',
        },
      },
    ],
    phases: {
      A: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase A: Peserta didik mengenal keagungan Tuhan YME melalui alam dan diri sendiri, membiasakan doa/hening sederhana, bersikap jujur, hormat kepada orang tua dan guru, serta merawat alam sekitar.',
        gradeTopics: {
          1: {
            sem1: [
              { babTitle: 'Bab 1: Keagungan Tuhan Melalui Diriku dan Keluargaku', lingkupMateri: 'Mengenal Tubuh dan Panca Indra Anugerah Tuhan; Sikap Syukur, Berbakti kepada Orang Tua dan Guru', elementName: 'Keagungan Tuhan', tpName: 'Mengenal anugerah tubuh dari Tuhan dan membiasakan rasa syukur kepada orang tua.' },
              { babTitle: 'Bab 2: Membiasakan Hening/Doa Pagi & Perilaku Jujur Santun', lingkupMateri: 'Sikap Duduk Hening, Mengucap Syukur Sebelum Belajar, Jujur, dan Sopan Santun Berbicara', elementName: 'Budi Pekerti', tpName: 'Mempraktikkan sikap hening berdoa dan berkata jujur di rumah maupun sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Tokoh Panutan Budaya Nusantara & Kerukunan Teman', lingkupMateri: 'Cerita Keteladanan Nenek Moyang Nusantara tentang Gotong Royong dan Bermain Rukun Tanpa Memilih Teman', elementName: 'Sejarah', tpName: 'Menceritakan nilai gotong royong dan hidup rukun dari cerita panutan Nusantara.' },
              { babTitle: 'Bab 4: Merawat Taman Sekolah & Menyayangi Makhluk Ciptaan Tuhan', lingkupMateri: 'Menyiram Tanaman, Menyayangi Hewan, dan Membuang Sampah pada Tempatnya Sebagai Wujud Syukur', elementName: 'Pengamalan Ajaran', tpName: 'Melakukan tindakan merawat tanaman dan menjaga kebersihan lingkungan kelas.' },
            ],
          },
          2: {
            sem1: [
              { babTitle: 'Bab 1: Keindahan Alam Semesta Bukti Kebesaran Tuhan YME', lingkupMateri: 'Mengamati Matahari, Air, Tanah, dan Udara sebagai Penopang Hidup Pemberian Tuhan YME', elementName: 'Keagungan Tuhan', tpName: 'Menjelaskan manfaat alam pemberian Tuhan dan menumbuhkan rasa takjub serta syukur.' },
              { babTitle: 'Bab 2: Sikap Tepa Selira, Pemaaf & Saling Membantu Sesama', lingkupMateri: 'Berbagi dengan Teman yang Membutuhkan, Meminta Maaf Saat Salah, dan Menghormati Perbedaan', elementName: 'Budi Pekerti', tpName: 'Membiasakan sikap tepa selira, pemaaf, dan tolong-menolong di sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengenal Tradisi Syukur Panen & Adat Baik Daerah Nusantara', lingkupMateri: 'Kearifan Lokal Ungkapan Syukur Masyarakat Nusantara kepada Tuhan atas Hasil Bumi', elementName: 'Sejarah', tpName: 'Mengapresiasi tradisi budaya syukur dan nilai persatuan bangsa Indonesia.' },
              { babTitle: 'Bab 4: Praktik Olah Rasa/Hening & Kebersihan Lingkungan Sekitar', lingkupMateri: 'Latihan Hening Menenangkan Hati serta Kebiasaan Menjaga Kebersihan Sungai, Taman, dan Rumah', elementName: 'Pengamalan Ajaran', tpName: 'Mempraktikkan sikap hening yang khidmat dan menjaga kebersihan lingkungan.' },
            ],
          },
        },
      },
      B: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase B: Peserta didik memahami asal-usul nilai penghayat kepercayaan Nusantara, sifat keagungan Tuhan sumber hidup, mempraktikkan tepa selira-rendah hati-tanggung jawab, serta olah rasa dan Memayu Hayuning Bawana.',
        gradeTopics: {
          3: {
            sem1: [
              { babTitle: 'Bab 1: Tuhan Sumber Hidup, Keselamatan, dan Kebijaksanaan', lingkupMateri: 'Mengenal Sifat Pengasih dan Pemurah Tuhan YME yang Memelihara Kehidupan Seluruh Makhluk', elementName: 'Keagungan Tuhan', tpName: 'Menjelaskan peran Tuhan YME sebagai sumber hidup dan keselamatan manusia.' },
              { babTitle: 'Bab 2: Nilai Luhur Budi Pekerti: Rendah Hati, Jujur, dan Tanggung Jawab', lingkupMateri: 'Menghindari Sikap Sombong, Mengerjakan Tugas dengan Amanah, dan Hormat kepada Orang Tua serta Guru', elementName: 'Budi Pekerti', tpName: 'Menerapkan sikap rendah hati, jujur, dan bertanggung jawab dalam tugas harian.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Mengenal Ragam Paguyuban Penghayat Kepercayaan di Indonesia', lingkupMateri: 'Keragaman Budaya Spiritual Nusantara yang Bersatu dalam Bingkai Pancasila dan Bhinneka Tunggal Ika', elementName: 'Sejarah', tpName: 'Mengenal keragaman warisan ajaran penghayat kepercayaan yang menjunjung persatuan.' },
              { babTitle: 'Bab 4: Mengamalkan Ajaran Memayu Hayuning Bawana dalam Merawat Bumi', lingkupMateri: 'Aksi Nyata Hemat Air dan Energi serta Menanam Pohon di Lingkungan Sekolah', elementName: 'Pengamalan Ajaran', tpName: 'Melaksanakan aksi Memayu Hayuning Bawana untuk menjaga keindahan dan kelestarian alam.' },
            ],
          },
          4: {
            sem1: [
              { babTitle: 'Bab 1: Keselarasan Diri dengan Tuhan, Sesama, dan Alam Semesta', lingkupMateri: 'Prinsip Keseimbangan Hidup Lahir dan Batin; Rasa Syukur Atas Kesehatan dan Kebersamaan', elementName: 'Keagungan Tuhan', tpName: 'Menganalisis pentingnya menjaga keseimbangan hubungan dengan Tuhan, sesama, dan alam.' },
              { babTitle: 'Bab 2: Pengamalan Eling, Sabar, dan Tepa Selira dalam Keberagaman', lingkupMateri: 'Mengendalikan Amarah, Mendengarkan Teman, dan Hidup Rukun dengan Pemeluk Agama Lain', elementName: 'Budi Pekerti', tpName: 'Mempraktikkan kesabaran dan sikap tepa selira terhadap teman yang berbeda keyakinan.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Tokoh-Tokoh Pejuang Pelestari Kebudayaan & Spiritual Nusantara', lingkupMateri: 'Keteladanan Para Sesepuh Penghayat yang Mengajarkan Cinta Tanah Air dan Persaudaraan', elementName: 'Sejarah', tpName: 'Meneladani semangat cinta tanah air tokoh pelestari nilai luhur Nusantara.' },
              { babTitle: 'Bab 4: Tata Cara Penghayatan/Hening & Kepedulian Sosial Bersama', lingkupMateri: 'Pendalaman Laku Hening Mengenal Suara Hati Nurani dan Aksi Berbagi kepada Sesama', elementName: 'Pengamalan Ajaran', tpName: 'Mempraktikkan laku hening secara tertib dan menunjukkan aksi peduli sesama.' },
            ],
          },
        },
      },
      C: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase C: Peserta didik memahami sejarah kontribusi penghayat kepercayaan bagi kemerdekaan dan kebudayaan, nilai budi luhur (eling, waspada, sabar, narima, rila), keselarasan jagat gedhe lan jagat cilik, serta laku hening manekung dan pelestarian alam.',
        gradeTopics: {
          5: {
            sem1: [
              { babTitle: 'Bab 1: Keselarasan Makrokosmos & Mikrokosmos (Jagat Gedhe lan Jagat Cilik)', lingkupMateri: 'Kesadaran bahwa Unsur Tubuh Manusia Selaras dengan Unsur Alam Semesta Ciptaan Tuhan YME', elementName: 'Keagungan Tuhan', tpName: 'Menganalisis hubungan harmonis antara tubuh manusia dan kelestarian alam semesta.' },
              { babTitle: 'Bab 2: Panca Brata Budi Luhur: Eling, Waspada, Sabar, Narima, dan Rila', lingkupMateri: 'Mengatasi Rasa Iri, Ketergesaan, dan Kemarahan melalui Lima Sikap Kebijaksanaan Luhur', elementName: 'Budi Pekerti', tpName: 'Menerapkan sikap eling, waspada, sabar, narima, dan rila dalam kehidupan sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sejarah Peran Penghayat Kepercayaan dalam Kebangkitan Nasional', lingkupMateri: 'Kontribusi Para Tokoh Penghayat pada Masa Pergerakan Nasional dan Perumusan Semangat Kebangsaan', elementName: 'Sejarah', tpName: 'Menganalisis kontribusi penghayat kepercayaan dalam merawat persatuan bangsa.' },
              { babTitle: 'Bab 4: Laku Spiritual Manekung/Semedi Dasar & Pelestarian Tradisi Daerah', lingkupMateri: 'Teknik Konsentrasi Batin Hening dan Upaya Melestarikan Kesenian serta Adat Baik Setempat', elementName: 'Pengamalan Ajaran', tpName: 'Mempraktikkan laku hening manekung secara tertib dan mengapresiasi adat baik daerah.' },
            ],
          },
          6: {
            sem1: [
              { babTitle: 'Bab 1: Peninggalan Kearifan Spiritual Nusantara & Rasa Kebangsaan', lingkupMateri: 'Menggali Nilai Ketuhanan dan Kemanusiaan dalam Ungkapan Adat/Pitutur Luhur di Indonesia', elementName: 'Sejarah', tpName: 'Menjelaskan makna pesan moral dalam pitutur luhur berbagai daerah Indonesia.' },
              { babTitle: 'Bab 2: Martabat Kemanusiaan, Anti-Perundungan & Pengendalian Hawa Nafsu', lingkupMateri: 'Menjaga Kehormatan Diri dan Teman, Menolak Perundungan, serta Kejujuran di Ruang Belajar', elementName: 'Budi Pekerti', tpName: 'Menunjukkan sikap saling memuliakan dan menolak segala bentuk perundungan.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Penghayatan Keagungan Tuhan Melalui Hati Nurani yang Jernih', lingkupMateri: 'Membedakan Keinginan Sesaat dengan Bimbingan Hati Nurani yang Jujur dan Mulia', elementName: 'Keagungan Tuhan', tpName: 'Menggunakan pertimbangan hati nurani yang jernih dalam mengambil keputusan.' },
              { babTitle: 'Bab 4: Proyek Ekoteologi Memayu Hayuning Bawana & Kerukunan Umat', lingkupMateri: 'Aksi Konservasi Lingkungan Sekolah serta Dialog Persahabatan Lintas Agama dan Kepercayaan', elementName: 'Pengamalan Ajaran', tpName: 'Melaksanakan proyek pelestarian alam dan persahabatan lintas keyakinan.' },
            ],
          },
        },
      },
      D: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase D: Peserta didik menganalisis peran penghayat merawat kearifan lokal; makna Sangkan Paraning Dumadi; budi luhur dalam pengendalian emosi, etika remaja, cinta tanah air, dan moderasi; serta olah batin untuk kesehatan mental dan pengabdian sosial.',
        gradeTopics: {
          7: {
            sem1: [
              { babTitle: 'Bab 1: Sangkan Paraning Dumadi (Asal dan Tujuan Hidup Manusia)', lingkupMateri: 'Kesadaran Diri tentang Asal-Usul Ciptaan Tuhan YME dan Tujuan Hidup Memberi Kebermanfaatan', elementName: 'Keagungan Tuhan', tpName: 'Menganalisis makna filosofis Sangkan Paraning Dumadi dalam menata tujuan hidup remaja.' },
              { babTitle: 'Bab 2: Tata Krama, Pengendalian Emosi, & Kejujuran Remaja Nusantara', lingkupMateri: 'Etika Pergaulan dengan Orang Tua, Guru, Teman Sebaya, dan Pengendalian Amarah di Era Digital', elementName: 'Budi Pekerti', tpName: 'Menerapkan tata krama santun dan kendali emosi dalam kehidupan remaja SMP.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kearifan Lokal Nusantara sebagai Benteng Jati Diri Bangsa', lingkupMateri: 'Pelestarian Bahasa Daerah, Gotong Royong, dan Etika Hidup Rukun Berbasis Budaya Lokal', elementName: 'Sejarah', tpName: 'Mengevaluasi peran kearifan lokal dalam menjaga ketahanan budaya bangsa.' },
              { babTitle: 'Bab 4: Olah Batin/Hening untuk Ketenangan Pikiran & Kepedulian Lingkungan', lingkupMateri: 'Latihan Pengaturan Napas dan Hening Menghadapi Stres Akademik serta Aksi Kebersihan Alam', elementName: 'Pengamalan Ajaran', tpName: 'Mempraktikkan olah batin untuk kesehatan mental dan kepedulian ekologis.' },
            ],
          },
          8: {
            sem1: [
              { babTitle: 'Bab 1: Kesadaran Ketuhanan dalam Rasa Syukur, Prihatin, dan Keteguhan Hati', lingkupMateri: 'Makna Keseimbangan Lahir-Batin, Tidak Mudah Putus Asa, serta Keteguhan Memegang Kebenaran', elementName: 'Keagungan Tuhan', tpName: 'Menghubungkan keteguhan iman dengan ketangguhan menghadapi tantangan belajar.' },
              { babTitle: 'Bab 2: Menghindari Pergaulan Berisiko (Narkoba, Kekerasan, & Hoaks Digital)', lingkupMateri: 'Penerapan Sikap Eling lan Waspada dalam Memilah Informasi Siber dan Menjaga Kehormatan Diri', elementName: 'Budi Pekerti', tpName: 'Menerapkan kewaspadaan moral dalam bermedia sosial dan pergaulan sebaya.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Sejarah Eksistensi Penghayat Kepercayaan & Hak Konstitusional', lingkupMateri: 'Perjalanan Sejarah Penghayat Kepercayaan di Indonesia hingga Pengakuan Kesetaraan Layanan', elementName: 'Sejarah', tpName: 'Memahami perkembangan sejarah dan posisi konstitusional penghayat kepercayaan di Indonesia.' },
              { babTitle: 'Bab 4: Tradisi Syukuran Adat & Bakti Sosial Pelayanan Masyarakat', lingkupMateri: 'Nilai Kebersamaan dalam Tradisi Budaya dan Aksi Solidaritas Membantu Warga Membutuhkan', elementName: 'Pengamalan Ajaran', tpName: 'Berpartisipasi aktif dalam kegiatan bakti sosial dan pelestarian tradisi budaya.' },
            ],
          },
          9: {
            sem1: [
              { babTitle: 'Bab 1: Hamemayu Hayuning Pribadi, Keluarga, dan Negara', lingkupMateri: 'Memperindah Kualitas Pribadi sebelum Memperindah Lingkungan Keluarga, Masyarakat, dan Bangsa', elementName: 'Budi Pekerti', tpName: 'Menganalisis kesinambungan pembinaan karakter pribadi terhadap keharmonisan bangsa.' },
              { babTitle: 'Bab 2: Harmoni Kepercayaan dengan Agama-Agama di Indonesia (Moderasi)', lingkupMateri: 'Sikap Terbuka, Dialog Sejuk, dan Persaudaraan Sejati Lintas Agama serta Kepercayaan', elementName: 'Sejarah', tpName: 'Menerapkan prinsip moderasi berkeyakinan dalam membangun kerukunan sekolah.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Pemaknaan Rasa Sejati dalam Ketenangan Hati & Kebijaksanaan', lingkupMateri: 'Menemukan Kedamaian Batin yang Mendalam serta Ketulusan Tanpa Pamrih dalam Menolong', elementName: 'Keagungan Tuhan', tpName: 'Mempraktikkan sikap tulus tanpa pamrih dan ketenangan hati dalam menghadapi ujian.' },
              { babTitle: 'Bab 4: Proyek Pengabdian Lingkungan Memayu Hayuning Bawana', lingkupMateri: 'Perancangan dan Pelaksanaan Proyek Konservasi Alam serta Edukasi Lingkungan di Sekolah', elementName: 'Pengamalan Ajaran', tpName: 'Menyajikan karya proyek pelestarian lingkungan sekolah dan komunitas.' },
            ],
          },
        },
      },
      E: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase E: Peserta didik menganalisis pengakuan konstitusional UUD 1945 Pasal 29 dan dialog kebangsaan; integritas diri, anti-hoaks, kesetaraan, dan harmoni sosial; konsep kesadaran spiritual pembawa kasih universal; serta filosofi tradisi dan mitigasi krisis iklim.',
        gradeTopics: {
          10: {
            sem1: [
              { babTitle: 'Bab 1: Jaminan Konstitusi (UUD 1945 Pasal 29) & Sejarah Dialog Kebangsaan', lingkupMateri: 'Kedudukan Penghayat Kepercayaan dalam Negara Hukum Pancasila serta Kontribusi Merawat Kebhinekaan', elementName: 'Sejarah', tpName: 'Menganalisis landasan konstitusional kebebasan berkeyakinan dan persatuan nasional Indonesia.' },
              { babTitle: 'Bab 2: Kesadaran Spiritual Kasih Universal & Integritas Remaja Digital', lingkupMateri: 'Etika Kritis terhadap Media Massa/AI, Menjauhi Ujaran Kebencian, dan Kesetaraan Martabat Manusia', elementName: 'Budi Pekerti', tpName: 'Menerapkan nilai budi luhur dan integritas diri dalam bermedia digital.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Penghayatan Keagungan Tuhan Melalui Harmoni Cipta, Rasa, dan Karsa', lingkupMateri: 'Keseimbangan Daya Pikir (Cipta), Kepekaan Hati (Rasa), dan Tindakan Konstruktif (Karsa)', elementName: 'Keagungan Tuhan', tpName: 'Mengintegrasikan keselarasan cipta, rasa, dan karsa dalam aktivitas belajar dan berkarya.' },
              { babTitle: 'Bab 4: Laku Hening & Aksi Memayu Hayuning Bawana Mengatasi Krisis Iklim', lingkupMateri: 'Praktik Meditasi Hening Nusantara dan Aksi Nyata Mitigasi Sampah serta Perubahan Iklim', elementName: 'Pengamalan Ajaran', tpName: 'Melaksanakan aksi mitigasi krisis iklim berbasis kearifan Memayu Hayuning Bawana.' },
            ],
          },
        },
      },
      F: {
        cpSummary: 'BSKAP 020/H/KR/2026 Fase F: Peserta didik menganalisis pemikiran filosofis tokoh penghayat Nusantara; penerapan budi luhur dalam kepemimpinan berintegritas, keluarga, HAM, dan etika profesi; penghayatan ketuhanan menghadapi sains dan AI; serta proyek Memayu Hayuning Bawana berkelanjutan.',
        gradeTopics: {
          11: {
            sem1: [
              { babTitle: 'Bab 1: Pemikiran Filosofis Spiritual Tokoh-Tokoh Penghayat Nusantara', lingkupMateri: 'Kajian Filsafat Kebijaksanaan Nusantara tentang Etika, Kemanusiaan, dan Persaudaraan Universal', elementName: 'Sejarah', tpName: 'Menganalisis sumbangan pemikiran filosofis penghayat kepercayaan bagi etika modern.' },
              { babTitle: 'Bab 2: Etika Sains, Teknologi & Kecerdasan Artifisial dalam Nilai Budi Luhur', lingkupMateri: 'Menempatkan Kearifan Hati Nurani Manusia sebagai Kendali atas Kemajuan Teknologi Digital', elementName: 'Keagungan Tuhan', tpName: 'Mengevaluasi perkembangan AI dan teknologi modern dari perspektif kemanusiaan luhur.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Kepemimpinan Berintegritas (Sepi ing Pamrih, Rame ing Gawe)', lingkupMateri: 'Model Kepemimpinan Pelayan Masyarakat yang Adil, Anti-Korupsi, dan Menghormati HAM', elementName: 'Budi Pekerti', tpName: 'Menganalisis prinsip kepemimpinan etis Sepi ing Pamrih, Rame ing Gawe.' },
              { babTitle: 'Bab 4: Pelestarian Tradisi Ritual Nusantara & Dialog Harmoni Lintas Iman', lingkupMateri: 'Makna Kultural-Spiritual Upacara Tradisional Daerah dan Kerja Sama Pemuda Lintas Iman', elementName: 'Pengamalan Ajaran', tpName: 'Merancang dialog harmonis lintas keyakinan dan pelestarian kearifan lokal.' },
            ],
          },
          12: {
            sem1: [
              { babTitle: 'Bab 1: Membangun Keluarga Sejahtera, Berkeadaban & Etika Profesi Kerja', lingkupMateri: 'Tanggung Jawab Moral Memasuki Kehidupan Dewasa, Kesetaraan Keluarga, dan Kejujuran Profesi', elementName: 'Budi Pekerti', tpName: 'Merumuskan komitmen etika berkeluarga dan etika profesi yang bertanggung jawab.' },
              { babTitle: 'Bab 2: Ketuhanan, Keadilan Sosial, dan Hak Asasi Manusia dalam Masyarakat Global', lingkupMateri: 'Peran Nilai Ketuhanan Nusantara dalam Mendorong Keadilan Sosial dan Perlindungan HAM', elementName: 'Keagungan Tuhan', tpName: 'Menganalisis keterkaitan nilai ketuhanan dengan penegakan keadilan sosial dan HAM.' },
            ],
            sem2: [
              { babTitle: 'Bab 3: Memayu Hayuning Bawana untuk Perdamaian Dunia & Ekosistem Berkelanjutan', lingkupMateri: 'Diplomasi Budaya Perdamaian, Anti-Kekerasan, dan Ekonomi Berkelanjutan Ramah Bumi', elementName: 'Sejarah', tpName: 'Mengevaluasi kontribusi nilai Memayu Hayuning Bawana bagi perdamaian dunia.' },
              { babTitle: 'Bab 4: Proyek Karya Pengabdian Masyarakat & Kelestarian Bumi Nusantara', lingkupMateri: 'Implementasi Aksi Nyata Bakti Sosial dan Pelestarian Alam di Lingkungan Sekolah/Masyarakat', elementName: 'Pengamalan Ajaran', tpName: 'Menyajikan proyek pengabdian masyarakat berbasis kelestarian bumi dan solidaritas.' },
            ],
          },
        },
      },
    },
  },
];

// Compact authentic BSKAP 020/2026 specs for Pendidikan Digital (SMA Fase E & F)
const PENDIDIKAN_DIGITAL_PRESETS: SubjectPreset[] = [
  {
    subject: 'Pendidikan Digital',
    level: 'SMA',
    grade: 10,
    phase: 'Fase E',
    totalHoursPerYear: 108,
    jpPerWeek: 3,
    cpSummary:
      'BSKAP No. 020/H/KR/2026 Fase E (Pemutakhiran Deep Learning 2026): Peserta didik mampu memahami konsep literasi digital kritis, verifikasi informasi dan anti-disinformasi, pengelolaan identitas serta keamanan data pribadi, etika kewargaan digital, serta produksi dan kolaborasi konten digital secara kreatif dan bertanggung jawab.',
    elements: [
      {
        name: 'Literasi Digital Kritis & Verifikasi Informasi',
        description: 'Menganalisis kredibilitas sumber informasi digital, algoritma media, bias informasi, dan strategi anti-disinformasi.',
        competencies: ['Mengevaluasi kredibilitas sumber digital', 'Mengidentifikasi disinformasi dan deepfake', 'Menganalisis dampak algoritma informasi'],
        essentialMaterials: ['Ekosistem Informasi Digital & Algoritma Feed', 'Teknik Fact-Checking, Lateral Reading & Anti-Hoaks', 'Bias Kognitif dan Literasi Media Kontemporer'],
      },
      {
        name: 'Keamanan Digital & Kewargaan Digital (Digital Citizenship)',
        description: 'Menerapkan perlindungan data pribadi, privasi siber, etika komunikasi digital, serta hak kekayaan intelektual (HKI).',
        competencies: ['Mengamankan identitas dan data pribadi', 'Menerapkan etika kewargaan digital', 'Menghormati hak cipta dan lisensi Creative Commons'],
        essentialMaterials: ['Manajemen Privasi, Keamanan Akun & Jejak Digital', 'Kewargaan Digital, Anti-Cyberbullying & Kesehatan Mental Digital', 'Hak Kekayaan Intelektual, Lisensi Terbuka & Etika AI'],
      },
      {
        name: 'Produksi & Kolaborasi Konten Digital Bermakna',
        description: 'Merancang dan memproduksi konten edukatif digital multimedia secara kolaboratif berbasis pembelajaran mendalam.',
        competencies: ['Merancang konten multimedia informatif', 'Berkolaborasi melalui ekosistem cloud', 'Mengkomunikasikan gagasan digital secara etis'],
        essentialMaterials: ['Desain Konten Multimedia & Storytelling Digital', 'Kolaborasi Proyek Daring Berbasis Cloud & Pengelolaan Sumber Daya'],
      },
    ],
    materialsSem1: [
      {
        semester: 1,
        orderNumber: 1,
        tpCode: 'TP.10.1.1',
        tpName: 'Menganalisis cara kerja ekosistem informasi digital, kurasi algoritma media, dan bias informasi secara kritis.',
        babTitle: 'Bab 1: Ekosistem Informasi Digital & Algoritma Media',
        essentialMaterial: 'Arsitektur Informasi Digital, Cara Kerja Algoritma Kurasi Konten, Filter Bubble, dan Echo Chamber',
        elementName: 'Literasi Digital Kritis & Verifikasi Informasi',
        allocatedHours: 18,
        assessmentStrategy: 'Audit Feed Media Sosial & Laporan Analisis Bias Informasi',
        deepLearningMethod: 'Mindful: Menyadari cara algoritma memengaruhi perhatian, emosi, dan pola pikir pengguna.',
      },
      {
        semester: 1,
        orderNumber: 2,
        tpCode: 'TP.10.1.2',
        tpName: 'Menerapkan metode verifikasi informasi (lateral reading, fact-checking) untuk menangkal disinformasi dan manipulasi AI.',
        babTitle: 'Bab 2: Verifikasi Fakta, Lateral Reading & Anti-Disinformasi',
        essentialMaterial: 'Teknik Lateral Reading, Verifikasi Sumber Primer, Deteksi Manipulasi Gambar/Deepfake, dan Penanggulangan Hoaks',
        elementName: 'Literasi Digital Kritis & Verifikasi Informasi',
        allocatedHours: 18,
        assessmentStrategy: 'Uji Praktik Fact-Checking Berita Viral & Rubrik Verifikasi Sumber',
        deepLearningMethod: 'Meaningful: Menguji kebenaran informasi publik sebelum menyebarkannya ke komunitas.',
      },
      {
        semester: 1,
        orderNumber: 3,
        tpCode: 'TP.10.1.3',
        tpName: 'Mengelola keamanan identitas digital, perlindungan data pribadi, dan kebersihan jejak digital secara bertanggung jawab.',
        babTitle: 'Bab 3: Manajemen Privasi, Keamanan Data & Jejak Digital',
        essentialMaterial: 'Perlindungan Data Pribadi (PDP), Autentikasi Multifaktor, Ancaman Phishing/Rekayasa Sosial, dan Pengelolaan Jejak Digital',
        elementName: 'Keamanan Digital & Kewargaan Digital (Digital Citizenship)',
        allocatedHours: 18,
        assessmentStrategy: 'Simulasi Audit Keamanan Akun & Studi Kasus Perlindungan Data Pribadi',
        deepLearningMethod: 'Mindful: Menjaga keamanan diri dan keluarga dari risiko kebocoran data serta penipuan siber.',
      },
    ],
    materialsSem2: [
      {
        semester: 2,
        orderNumber: 4,
        tpCode: 'TP.10.2.1',
        tpName: 'Menerapkan etika kewargaan digital, empati daring, dan keseimbangan kesehatan mental dalam interaksi siber.',
        babTitle: 'Bab 4: Kewargaan Digital, Empati Daring & Kesejahteraan Digital',
        essentialMaterial: 'Etika Komunikasi Siber, Pencegahan Perundungan Daring (Cyberbullying), Digital Wellbeing, dan Empati Sosial',
        elementName: 'Keamanan Digital & Kewargaan Digital (Digital Citizenship)',
        allocatedHours: 18,
        assessmentStrategy: 'Penyusunan Piagam Etika Digital Kelas & Proyek Kampanye Anti-Cyberbullying',
        deepLearningMethod: 'Meaningful: Membangun ruang komunikasi daring sekolah yang aman, inklusif, dan saling menghormati.',
      },
      {
        semester: 2,
        orderNumber: 5,
        tpCode: 'TP.10.2.2',
        tpName: 'Menerapkan prinsip hak kekayaan intelektual, lisensi Creative Commons, dan etika pemanfaatan kecerdasan artifisial.',
        babTitle: 'Bab 5: Hak Kekayaan Intelektual, Lisensi Terbuka & Etika AI',
        essentialMaterial: 'Hak Cipta Digital, Plagiarisme Akademik, Lisensi Creative Commons, serta Transparansi dan Kejujuran Penggunaan AI',
        elementName: 'Keamanan Digital & Kewargaan Digital (Digital Citizenship)',
        allocatedHours: 18,
        assessmentStrategy: 'Analisis Kasus Pelanggaran Hak Cipta & Uji Kepatuhan Atribusi Karya',
        deepLearningMethod: 'Mindful: Menghargai orisinalitas karya manusia dan jujur mencantumkan atribusi sumber.',
      },
      {
        semester: 2,
        orderNumber: 6,
        tpCode: 'TP.10.2.3',
        tpName: 'Merancang dan memproduksi konten edukatif digital multimedia secara kolaboratif melalui perangkat berbasis cloud.',
        babTitle: 'Bab 6: Produksi Konten Multimedia & Kolaborasi Digital Bermakna',
        essentialMaterial: 'Storytelling Digital, Pengolahan Konten Edukatif (Infografis/Audio/Video Pendek), dan Kolaborasi Cloud',
        elementName: 'Produksi & Kolaborasi Konten Digital Bermakna',
        allocatedHours: 18,
        assessmentStrategy: 'Asesmen Sumatif Proyek Karya Kampanye Literasi Digital Sekolah',
        deepLearningMethod: 'Joyful: Berkolaborasi memproduksi konten edukatif kreatif yang bermanfaat bagi warga sekolah.',
      },
    ],
  },
  {
    subject: 'Pendidikan Digital',
    level: 'SMA',
    grade: 11,
    phase: 'Fase F',
    totalHoursPerYear: 180,
    jpPerWeek: 5,
    cpSummary:
      'BSKAP No. 020/H/KR/2026 Fase F Kelas XI: Peserta didik mampu merancang strategi analisis data digital, memanfaatkan ekosistem AI generatif secara kritis dan etis, mengelola keamanan sistem informasi kolaboratif, serta menghasilkan produk media publikasi digital berbasis riset.',
    elements: [
      {
        name: 'Analisis Data Digital & Pengambilan Keputusan',
        description: 'Mengumpulkan, membersihkan, memvisualisasikan, dan menafsirkan data digital untuk mendukung argumen berbasis bukti.',
        competencies: ['Mengolah data digital terstruktur', 'Membuat visualisasi data informatif', 'Mengevaluasi validitas klaim berbasis data'],
        essentialMaterials: ['Literasi Data, Pengumpulan & Validasi Dataset Digital', 'Visualisasi Informasi Interaktif & Infografis Berbasis Data'],
      },
      {
        name: 'Pemanfaatan Kritis Kecerdasan Artifisial & Keamanan Siber Lanjut',
        description: 'Mengevaluasi cara kerja, bias, keterbatasan, dan keamanan sistem kecerdasan artifisial serta tata kelola privasi.',
        competencies: ['Menganalisis bias dan halusinasi AI', 'Merancang strategi prompting etis dan terverifikasi', 'Menerapkan tata kelola keamanan informasi'],
        essentialMaterials: ['Analisis Bias, Halusinasi & Akuntabilitas AI Generatif', 'Tata Kelola Keamanan Siber, Enkripsi & Perlindungan Privasi'],
      },
      {
        name: 'Rekayasa Produk & Publikasi Digital Berdampak',
        description: 'Merancang, menguji, dan memublikasikan platform atau kampanye digital untuk menyelesaikan masalah komunitas.',
        competencies: ['Merancang purwarupa solusi publikasi digital', 'Menguji kegunaan dan aksesibilitas konten', 'Memublikasikan proyek berdampak sosial'],
        essentialMaterials: ['Arsitektur Konten Web, Aksesibilitas Digital & Pengalaman Pengguna', 'Proyek Publikasi Riset & Advokasi Digital Komunitas'],
      },
    ],
    materialsSem1: [
      {
        semester: 1,
        orderNumber: 1,
        tpCode: 'TP.11.1.1',
        tpName: 'Mengumpulkan, membersihkan, dan memvalidasi dataset publik untuk menjawab persoalan sosial atau lingkungan sekitar.',
        babTitle: 'Bab 1: Literasi Data, Pengolahan & Validasi Dataset Digital',
        essentialMaterial: 'Sumber Data Terbuka, Pembersihan Data (Data Cleaning), Konsistensi Format, dan Deteksi Misleading Data',
        elementName: 'Analisis Data Digital & Pengambilan Keputusan',
        allocatedHours: 30,
        assessmentStrategy: 'Praktikum Pengolahan Dataset Publik & Laporan Validasi Data',
        deepLearningMethod: 'Meaningful: Mengubah data mentah lokal menjadi temuan berbasis bukti yang dapat dipertanggungjawabkan.',
      },
      {
        semester: 1,
        orderNumber: 2,
        tpCode: 'TP.11.1.2',
        tpName: 'Merancang visualisasi data interaktif dan narasi data (data storytelling) yang akurat serta bebas bias penyajian.',
        babTitle: 'Bab 2: Visualisasi Informasi & Data Storytelling',
        essentialMaterial: 'Pemilihan Grafik yang Tepat, Etika Skala Visual, Infografis Interaktif, dan Narasi Berbasis Bukti',
        elementName: 'Analisis Data Digital & Pengambilan Keputusan',
        allocatedHours: 30,
        assessmentStrategy: 'Proyek Dashboard/Infografis Data Tematik & Presentasi Kelas',
        deepLearningMethod: 'Joyful: Mengemas temuan angka menjadi cerita visual interaktif yang mudah dipahami pembaca.',
      },
      {
        semester: 1,
        orderNumber: 3,
        tpCode: 'TP.11.1.3',
        tpName: 'Mengevaluasi potensi bias algoritmik, halusinasi keluaran, dan akuntabilitas etis dalam penggunaan AI generatif.',
        babTitle: 'Bab 3: Evaluasi Kritis Bias, Halusinasi & Etika AI Generatif',
        essentialMaterial: 'Anatomi Bias Data Latih, Verifikasi Fakta Keluaran AI, Prompt Engineering Terstruktur, dan Akuntabilitas Akademik',
        elementName: 'Pemanfaatan Kritis Kecerdasan Artifisial & Keamanan Siber Lanjut',
        allocatedHours: 30,
        assessmentStrategy: 'Uji Evaluasi Kritis Keluaran Model AI & Penyusunan Pedoman Etika AI Sekolah',
        deepLearningMethod: 'Mindful: Memosisikan nalar kritis manusia sebagai validator utama atas setiap keluaran mesin.',
      },
    ],
    materialsSem2: [
      {
        semester: 2,
        orderNumber: 4,
        tpCode: 'TP.11.2.1',
        tpName: 'Menerapkan prinsip tata kelola keamanan informasi, enkripsi dasar, dan perlindungan privasi pada proyek kolaboratif.',
        babTitle: 'Bab 4: Tata Kelola Keamanan Siber & Enkripsi Komunikasi',
        essentialMaterial: 'Konsep Enkripsi End-to-End, Manajemen Akses Tim Digital, Pencadangan Data, dan Mitigasi Risiko Kebocoran',
        elementName: 'Pemanfaatan Kritis Kecerdasan Artifisial & Keamanan Siber Lanjut',
        allocatedHours: 30,
        assessmentStrategy: 'Simulasi Penilaian Risiko Keamanan Proyek Digital & Kuis Formatif',
        deepLearningMethod: 'Meaningful: Menerapkan perlindungan data yang baik dalam pengelolaan arsip organisasi siswa.',
      },
      {
        semester: 2,
        orderNumber: 5,
        tpCode: 'TP.11.2.2',
        tpName: 'Merancang arsitektur konten publikasi digital yang memenuhi prinsip aksesibilitas inklusif (WCAG dasar) dan pengalaman pengguna.',
        babTitle: 'Bab 5: Arsitektur Konten Web & Aksesibilitas Digital Inklusif',
        essentialMaterial: 'Struktur Informasi Publikasi Digital, Desain Inklusif bagi Disabilitas (Alt-Text, Kontras, Takarir), dan Evaluasi UX',
        elementName: 'Rekayasa Produk & Publikasi Digital Berdampak',
        allocatedHours: 30,
        assessmentStrategy: 'Audit Aksesibilitas Media Digital & Rancangan Purwarupa Portal Edukasi',
        deepLearningMethod: 'Mindful: Memastikan produk digital dapat diakses secara setara oleh seluruh pengguna termasuk penyandang disabilitas.',
      },
      {
        semester: 2,
        orderNumber: 6,
        tpCode: 'TP.11.2.3',
        tpName: 'Memproduksi dan mengevaluasi publikasi digital berbasis riset untuk mengadvokasi isu pendidikan atau lingkungan sekolah.',
        babTitle: 'Bab 6: Proyek Publikasi Riset & Advokasi Digital Komunitas',
        essentialMaterial: 'Manajemen Produksi Media Publikasi Digital, Pengukuran Dampak Audiens, dan Diseminasi Karya Riset Siswa',
        elementName: 'Rekayasa Produk & Publikasi Digital Berdampak',
        allocatedHours: 30,
        assessmentStrategy: 'Asesmen Sumatif Akhir Tahun: Peluncuran & Presentasi Portal/Kampanye Digital',
        deepLearningMethod: 'Joyful: Memublikasikan karya riset digital nyata yang dibaca dan dimanfaatkan masyarakat luas.',
      },
    ],
  },
  {
    subject: 'Pendidikan Digital',
    level: 'SMA',
    grade: 12,
    phase: 'Fase F',
    totalHoursPerYear: 180,
    jpPerWeek: 5,
    cpSummary:
      'BSKAP No. 020/H/KR/2026 Fase F Kelas XII: Peserta didik mampu mengevaluasi kebijakan tata kelola ruang digital, ekonomi platform dan kewirausahaan digital etis, otomatisasi alur kerja bertanggung jawab, serta menyusun proyek transformasi digital berdampak bagi masyarakat.',
    elements: [
      {
        name: 'Tata Kelola Ruang Digital & Kebijakan Publik',
        description: 'Menganalisis regulasi perlindungan data pribadi, tata kelola kecerdasan artifisial, serta dampak sosial ekonomi platform digital.',
        competencies: ['Menganalisis regulasi ruang digital dan PDP', 'Mengevaluasi etika ekonomi platform', 'Merumuskan rekomendasi kebijakan digital sekolah'],
        essentialMaterials: ['Regulasi Perlindungan Data Pribadi & Tata Kelola AI', 'Ekonomi Platform Digital & Keadilan Pekerja Kreatif'],
      },
      {
        name: 'Otomatisasi Produktivitas & Kewirausahaan Digital Etis',
        description: 'Merancang alur kerja otomatisasi digital yang aman serta model layanan/kewirausahaan digital yang bernilai guna.',
        competencies: ['Merancang otomatisasi alur kerja produktif', 'Menyusun model layanan digital etis', 'Mengaudit keberlanjutan dan keamanan solusi digital'],
        essentialMaterials: ['Integrasi Otomatisasi Alur Kerja Digital Aman', 'Kewirausahaan Digital Etis & Desain Layanan Publik', 'Audit Etika, Keamanan & Keberlanjutan Produk Digital'],
      },
      {
        name: 'Proyek Transformasi Digital Berdampak Masyarakat',
        description: 'Mengembangkan dan mendiseminasikan solusi ekosistem digital nyata untuk pemberdayaan warga lokal atau UMKM.',
        competencies: ['Melaksanakan uji coba solusi digital di masyarakat', 'Mengevaluasi dampak pemberdayaan digital', 'Mempertanggungjawabkan karya transformasi digital'],
        essentialMaterials: ['Implementasi & Uji Lapangan Transformasi Digital Komunitas'],
      },
    ],
    materialsSem1: [
      {
        semester: 1,
        orderNumber: 1,
        tpCode: 'TP.12.1.1',
        tpName: 'Menganalisis prinsip regulasi Perlindungan Data Pribadi (UU PDP) dan kerangka etika tata kelola kecerdasan artifisial.',
        babTitle: 'Bab 1: Regulasi Perlindungan Data Pribadi & Tata Kelola AI',
        essentialMaterial: 'Hak Subjek Data Pribadi, Persetujuan Pemrosesan Data, Kepatuhan Etika AI Global, dan Studi Kasus Siber',
        elementName: 'Tata Kelola Ruang Digital & Kebijakan Publik',
        allocatedHours: 30,
        assessmentStrategy: 'Analisis Studi Kasus Kepatuhan Privasi & Seminar Kelas Kebijakan Digital',
        deepLearningMethod: 'Mindful: Memahami hak dan kewajiban warga negara dalam ekosistem hukum digital modern.',
      },
      {
        semester: 1,
        orderNumber: 2,
        tpCode: 'TP.12.1.2',
        tpName: 'Mengevaluasi model bisnis ekonomi platform digital, monetisasi perhatian, dan perlindungan pekerja kreatif digital.',
        babTitle: 'Bab 2: Ekonomi Platform Digital & Dampak Sosial Budaya',
        essentialMaterial: 'Dinamika Ekonomi Platform, Monetisasi Data, Keberlangsungan Media Independen, dan Perlindungan Karya Lokal',
        elementName: 'Tata Kelola Ruang Digital & Kebijakan Publik',
        allocatedHours: 30,
        assessmentStrategy: 'Makalah Analitis Ekonomi Platform & Diskusi Panel Kritis',
        deepLearningMethod: 'Meaningful: Mengkritisi dampak ekonomi digital terhadap kemandirian UMKM dan kreator daerah.',
      },
      {
        semester: 1,
        orderNumber: 3,
        tpCode: 'TP.12.1.3',
        tpName: 'Merancang integrasi otomatisasi alur kerja digital yang aman untuk meningkatkan efisiensi pengelolaan informasi organisasi.',
        babTitle: 'Bab 3: Otomatisasi Alur Kerja Digital & Produktivitas Aman',
        essentialMaterial: 'Alur Kerja Terintegrasi (Formulir, Basis Data, Notifikasi Otomatis), Kontrol Akses, dan Keandalan Sistem',
        elementName: 'Otomatisasi Produktivitas & Kewirausahaan Digital Etis',
        allocatedHours: 30,
        assessmentStrategy: 'Praktikum Perancangan Alur Kerja Digital Administrasi Sekolah/Komunitas',
        deepLearningMethod: 'Joyful: Membangun otomatisasi alur kerja yang memangkas pekerjaan berulang secara akurat.',
      },
    ],
    materialsSem2: [
      {
        semester: 2,
        orderNumber: 4,
        tpCode: 'TP.12.2.1',
        tpName: 'Mengembangkan rancangan kewirausahaan atau layanan publik digital etis yang menjawab kebutuhan warga atau UMKM.',
        babTitle: 'Bab 4: Kewirausahaan Digital Etis & Desain Layanan Komunitas',
        essentialMaterial: 'Riset Kebutuhan Pengguna Lokal, Desain Layanan Digital Tanpa Dark Pattern, dan Model Nilai Kebermanfaatan',
        elementName: 'Otomatisasi Produktivitas & Kewirausahaan Digital Etis',
        allocatedHours: 30,
        assessmentStrategy: 'Proposal Desain Layanan Digital Komunitas & Uji Coba Pengguna Awal',
        deepLearningMethod: 'Meaningful: Merancang solusi digital yang jujur tanpa pola manipulatif (anti dark-pattern).',
      },
      {
        semester: 2,
        orderNumber: 5,
        tpCode: 'TP.12.2.2',
        tpName: 'Melakukan audit menyeluruh terhadap aspek etika, privasi, inklusivitas, dan jejak energi solusi digital yang dikembangkan.',
        babTitle: 'Bab 5: Audit Etika, Privasi & Keberlanjutan Ekosistem Digital',
        essentialMaterial: 'Evaluasi Risiko Privasi, Uji Aksesibilitas Lintas Perangkat, dan Efisiensi Sumber Daya Digital (Green Digital)',
        elementName: 'Otomatisasi Produktivitas & Kewirausahaan Digital Etis',
        allocatedHours: 30,
        assessmentStrategy: 'Laporan Audit Etika-Keamanan Produk & Peer Review Tim',
        deepLearningMethod: 'Mindful: Memastikan inovasi digital selaras dengan kelestarian lingkungan dan martabat manusia.',
      },
      {
        semester: 2,
        orderNumber: 6,
        tpCode: 'TP.12.2.3',
        tpName: 'Mengimplementasikan dan mempresentasikan proyek akhir transformasi digital yang berdampak bagi sekolah atau masyarakat.',
        babTitle: 'Bab 6: Implementasi & Diseminasi Proyek Transformasi Digital',
        essentialMaterial: 'Peluncuran Solusi Digital Komunitas, Evaluasi Umpan Balik Pengguna Nyata, dan Dokumentasi Keberlanjutan',
        elementName: 'Proyek Transformasi Digital Berdampak Masyarakat',
        allocatedHours: 30,
        assessmentStrategy: 'Asesmen Sumatif Akhir Jenjang: Gelar Karya & Demo Transformasi Digital Masyarakat',
        deepLearningMethod: 'Joyful: Menyaksikan masyarakat atau UMKM terbantu secara nyata oleh solusi digital karya siswa.',
      },
    ],
  },
];

// Generate Katolik, Khonghucu, Kepercayaan already covered above; what about Kristen? Wait — we DID write Islam, Kristen, Katolik, Hindu, Buddha, Khonghucu, Kepercayaan!
// Wait: let's double check! All 7 are in AGAMA_020_DATA:
// 1. Pendidikan Agama Islam & Budi Pekerti
// 2. Pendidikan Agama Kristen & Budi Pekerti
// 3. Pendidikan Agama Katolik & Budi Pekerti
// 4. Pendidikan Agama Hindu & Budi Pekerti
// 5. Pendidikan Agama Buddha & Budi Pekerti
// 6. Pendidikan Agama Khonghucu & Budi Pekerti
// 7. Pendidikan Kepercayaan Terhadap Tuhan YME

function expandReligionToPresets(bp: ReligionCPBlueprint): SubjectPreset[] {
  const out: SubjectPreset[] = [];
  const gradeToLevel: Record<number, SchoolLevel> = {
    1: 'SD', 2: 'SD', 3: 'SD', 4: 'SD', 5: 'SD', 6: 'SD',
    7: 'SMP', 8: 'SMP', 9: 'SMP',
    10: 'SMA', 11: 'SMA', 12: 'SMA',
  };

  (['A', 'B', 'C', 'D', 'E', 'F'] as const).forEach((phCode) => {
    const phaseSpec = bp.phases[phCode];
    Object.entries(phaseSpec.gradeTopics).forEach(([gradeStr, topics]) => {
      const gradeNum = Number(gradeStr);
      const level = gradeToLevel[gradeNum] || 'SMA';
      const phase = `Fase ${phCode}`;
      const jpPerWeek = level === 'SD' ? 4 : 3;
      const totalHoursPerYear = level === 'SD' ? 144 : 108;
      const totalItems = topics.sem1.length + topics.sem2.length;
      const hoursPerItem = Math.round(totalHoursPerYear / Math.max(1, totalItems));

      const elements = bp.elements.map((el) => {
        const allForEl = [...topics.sem1, ...topics.sem2].filter(
          (item) => item.elementName.toLowerCase() === el.name.toLowerCase()
        );
        return {
          name: el.name,
          description: el.descriptionByPhase[phCode],
          competencies: allForEl.map((x) => x.tpName).slice(0, 3),
          essentialMaterials:
            allForEl.length > 0
              ? allForEl.map((x) => x.lingkupMateri)
              : [el.descriptionByPhase[phCode]],
        };
      });

      out.push({
        subject: bp.subject,
        level,
        grade: gradeNum,
        phase,
        totalHoursPerYear,
        jpPerWeek,
        cpSummary: phaseSpec.cpSummary,
        elements,
        materialsSem1: topics.sem1.map((t, idx) => ({
          semester: 1,
          orderNumber: idx + 1,
          tpCode: `TP.${gradeNum}.1.${idx + 1}`,
          tpName: t.tpName,
          babTitle: t.babTitle,
          essentialMaterial: t.lingkupMateri,
          elementName: t.elementName,
          allocatedHours: hoursPerItem,
          assessmentStrategy: 'Asesmen Formatif, Observasi Sikap & Penilaian Kinerja',
          deepLearningMethod: `Mindful & Meaningful: Menghayati ${t.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} melalui refleksi nilai dan aksi nyata.`,
        })),
        materialsSem2: topics.sem2.map((t, idx) => ({
          semester: 2,
          orderNumber: topics.sem1.length + idx + 1,
          tpCode: `TP.${gradeNum}.2.${idx + 1}`,
          tpName: t.tpName,
          babTitle: t.babTitle,
          essentialMaterial: t.lingkupMateri,
          elementName: t.elementName,
          allocatedHours: hoursPerItem,
          assessmentStrategy: 'Asesmen Sumatif, Praktik Ibadah/Aksi Sosial & Portofolio',
          deepLearningMethod: `Meaningful & Joyful: Mengamalkan ${t.babTitle.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')} secara kolaboratif di sekolah dan masyarakat.`,
        })),
      });
    });
  });

  return out;
}

export const OFFICIAL_BSKAP_020_AGAMA_PRESETS: SubjectPreset[] = [
  ...AGAMA_020_DATA.flatMap(expandReligionToPresets),
  ...PENDIDIKAN_DIGITAL_PRESETS,
];

export function resolvePhaseCodeFromGrade(level: SchoolLevel, grade: number): string {
  return resolvePhaseByLevelAndGrade(level, grade);
}
