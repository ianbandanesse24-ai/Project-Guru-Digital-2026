import { SubjectPreset } from './smaPresets';

type ElementTemplate = {
  name: string;
  description: string;
};

function normalizeCanonicalKey(subject: string): string {
  const s = (subject || '').trim().toLowerCase();
  if (s.includes('pancasila')) return 'pancasila';
  if (s.includes('bahasa indonesia')) return 'bahasa_indonesia';
  if (s.includes('bahasa inggris')) return 'bahasa_inggris';
  if (s.includes('matematika')) return 'matematika';
  if (s.includes('ipas')) return 'ipas';
  if (/\bipa\b/.test(s)) return 'ipa';
  if (/\bips\b/.test(s)) return 'ips';
  if (s.includes('informatika')) return 'informatika';
  if (s.includes('fisika')) return 'fisika';
  if (s.includes('kimia')) return 'kimia';
  if (s.includes('biologi')) return 'biologi';
  if (s.includes('sejarah')) return 'sejarah';
  if (s.includes('ekonomi')) return 'ekonomi';
  if (s.includes('geografi')) return 'geografi';
  if (s.includes('sosiologi')) return 'sosiologi';
  if (s.includes('pjok') || s.includes('jasmani')) return 'pjok';
  if (s.includes('seni rupa')) return 'seni_rupa';
  if (s.includes('prakarya')) return 'prakarya';
  if (s.includes('agama')) return 'agama_islam';
  return 'generic';
}

const BSKAP_ELEMENTS_BY_SUBJECT: Record<string, (phase: string, subject: string) => ElementTemplate[]> = {
  pancasila: (phase) => [
    { name: 'Pancasila', description: `Memahami makna, nilai-nilai, dan penerapan Pancasila sebagai dasar negara, pandangan hidup, dan ideologi bangsa (${phase}).` },
    { name: 'Undang-Undang Dasar Negara Republik Indonesia Tahun 1945', description: `Memahami hak dan kewajiban, norma-aturan, serta dinamika konstitusi UUD NRI Tahun 1945 dalam kehidupan berbangsa (${phase}).` },
    { name: 'Bhinneka Tunggal Ika', description: `Menghargai keberagaman suku, agama, ras, dan budaya serta membangun harmoni dalam semboyan Bhinneka Tunggal Ika (${phase}).` },
    { name: 'Negara Kesatuan Republik Indonesia', description: `Menunjukkan komitmen menjaga keutuhan wilayah, persatuan, dan bela negara dalam bingkai NKRI (${phase}).` },
  ],
  bahasa_indonesia: (phase) => [
    { name: 'Menyimak', description: `Memahami, menganalisis, dan mengevaluasi gagasan serta informasi dari berbagai teks aural dan audiovisual (${phase}).` },
    { name: 'Membaca dan Memirsa', description: `Memahami, menginterpretasi, dan mengevaluasi informasi serta nilai dari beragam teks cetak maupun multimodal (${phase}).` },
    { name: 'Berbicara dan Mempresentasikan', description: `Mengungkapkan gagasan, tanggapan, dan presentasi secara santun, logis, efektif, serta komunikatif (${phase}).` },
    { name: 'Menulis', description: `Menulis berbagai genre teks (narasi, deskripsi, eksposisi, argumentasi, prosedur) sesuai kaidah kebahasaan (${phase}).` },
  ],
  bahasa_inggris: (phase) => [
    { name: 'Menyimak - Berbicara (Listening - Speaking)', description: `Memahami tuturan dan berinteraksi secara lisan dalam berbagai konteks sosial dan akademik berbahasa Inggris (${phase}).` },
    { name: 'Membaca - Memirsa (Reading - Viewing)', description: `Memahami gagasan utama, rincian, dan makna tersirat dari teks tertulis maupun multimodal berbahasa Inggris (${phase}).` },
    { name: 'Menulis - Mempresentasikan (Writing - Presenting)', description: `Memproduksi dan mempresentasikan teks fungsional maupun esai berbahasa Inggris yang terstruktur dan koheren (${phase}).` },
  ],
  matematika: (phase) => {
    const base: ElementTemplate[] = [
      { name: 'Bilangan', description: `Memahami, mengoperasikan, dan menerapkan konsep bilangan serta relasinya dalam pemecahan masalah (${phase}).` },
      { name: 'Aljabar', description: `Memodelkan pola, relasi, fungsi, persamaan, dan pertidaksamaan aljabar secara simbolik dan kontekstual (${phase}).` },
      { name: 'Pengukuran', description: `Mengukur besaran panjang, luas, volume, sudut, dan laju perubahan menggunakan satuan baku secara presisi (${phase}).` },
      { name: 'Geometri', description: `Menganalisis sifat bangun datar, bangun ruang, kesebangunan, trigonometri, dan transformasi geometri (${phase}).` },
      { name: 'Analisis Data dan Peluang', description: `Mengumpulkan, menyajikan, menafsirkan data statistik, dan menentukan peluang kejadian secara bernalar (${phase}).` },
    ];
    if (phase.includes('F') || phase.includes('E')) {
      return [
        base[0],
        base[1],
        base[3],
        base[4],
      ];
    }
    return base;
  },
  ipas: (phase) => [
    { name: 'Pemahaman IPAS', description: `Memahami fenomena alam, makhluk hidup, zat, energi, keruangan geografis, sejarah lokal, dan interaksi ekonomi-sosial sekitar (${phase}).` },
    { name: 'Keterampilan Proses', description: `Mengamati, mempertanyakan, merencanakan penyelidikan, memproses data, mengevaluasi, dan mengomunikasikan hasil secara ilmiah (${phase}).` },
  ],
  ipa: (phase) => [
    { name: 'Pemahaman IPA', description: `Memahami konsep pengukuran, zat dan perubahannya, energi, gerak, makhluk hidup, ekosistem, serta penerapan sains dalam kehidupan (${phase}).` },
    { name: 'Keterampilan Proses', description: `Melaksanakan penyelidikan ilmiah melalui observasi, hipotesis, eksperimen, analisis data, refleksi, dan komunikasi ilmiah (${phase}).` },
  ],
  ips: (phase) => [
    { name: 'Pemahaman Konsep IPS', description: `Memahami konektivitas keruangan, perubahan sosial-budaya, sejarah masyarakat Nusantara, dan perilaku ekonomi kesejahteraan (${phase}).` },
    { name: 'Keterampilan Proses IPS', description: `Melakukan penelitian sosial-spasial berbasis inkuiri, mengolah informasi geospasial/historis, dan menyusun solusi isu masyarakat (${phase}).` },
  ],
  informatika: (phase) => [
    { name: 'Berpikir Komputasional', description: `Menerapkan dekomposisi, pengenalan pola, abstraksi, dan perancangan algoritma efisien dalam penyelesaian masalah (${phase}).` },
    { name: 'Literasi Digital', description: `Mengelola informasi digital, kolaborasi daring, sistem komputer-jaringan, keamanan siber, dan etika bermedia (${phase}).` },
    { name: 'Analisis Data', description: `Mengumpulkan, membersihkan, mengolah, memvisualisasikan, dan menafsirkan data untuk pengambilan keputusan (${phase}).` },
    { name: 'Algoritma dan Pemrograman', description: `Merancang dan mengimplementasikan kode program terstruktur menggunakan bahasa visual maupun tekstual (${phase}).` },
  ],
  fisika: (phase) => [
    { name: 'Pemahaman Fisika', description: `Memahami prinsip mekanika, fluida, termodinamika, gelombang, optik, listrik-magnet, dan fisika modern secara kuantitatif dan konseptual (${phase}).` },
    { name: 'Keterampilan Proses', description: `Mengamati fenomena fisis, merumuskan hipotesis, melakukan eksperimen presisi, menganalisis grafik/data, dan mengomunikasikan kesimpulan (${phase}).` },
  ],
  kimia: (phase) => [
    { name: 'Pemahaman Kimia', description: `Memahami struktur materi, ikatan kimia, stoikiometri, termokimia, laju-kesetimbangan reaksi, larutan, elektrokimia, dan kimia karbon (${phase}).` },
    { name: 'Keterampilan Proses', description: `Merancang percobaan kimia aman berprinsip kimia hijau, mengukur data reaksi, menganalisis hasil, dan mengomunikasikan laporan (${phase}).` },
  ],
  biologi: (phase) => [
    { name: 'Pemahaman Biologi', description: `Memahami organisasi kehidupan sel, keanekaragaman hayati, struktur-fungsi sistem organ, metabolisme, genetika, bioteknologi, dan evolusi (${phase}).` },
    { name: 'Keterampilan Proses', description: `Melakukan pengamatan mikroskopis/lapangan, eksperimen biologis, analisis data empiris, dan komunikasi solusi permasalahan hayati (${phase}).` },
  ],
  sejarah: (phase) => [
    { name: 'Pemahaman Konsep Sejarah', description: `Memahami perkembangan masyarakat Indonesia dan dunia secara diakronis, sinkronis, kausalitas, perubahan, dan keberlanjutan (${phase}).` },
    { name: 'Keterampilan Proses Sejarah', description: `Melaksanakan langkah penelitian sejarah (heuristik, kritik sumber, interpretasi, historiografi) secara kritis dan objektif (${phase}).` },
  ],
  ekonomi: (phase) => [
    { name: 'Pemahaman Konsep Ekonomi', description: `Memahami perilaku ekonomi, mekanisme pasar, pendapatan nasional, kebijakan moneter-fiskal, akuntansi, dan perdagangan internasional (${phase}).` },
    { name: 'Keterampilan Proses Ekonomi', description: `Mengumpulkan dan menganalisis data indikator ekonomi serta mengambil keputusan finansial dan wirausaha secara rasional (${phase}).` },
  ],
  geografi: (phase) => [
    { name: 'Pemahaman Konsep Geografi', description: `Memahami fenomena geosfer (litosfer, atmosfer, hidrosfer, biosfer, antroposfer), wilayah, serta interaksi keruangan manusia-lingkungan (${phase}).` },
    { name: 'Keterampilan Proses Geografi', description: `Membaca peta, menganalisis data pengindraan jauh/SIG, dan merumuskan mitigasi bencana serta tata ruang berkelanjutan (${phase}).` },
  ],
  sosiologi: (phase) => [
    { name: 'Pemahaman Konsep Sosiologi', description: `Memahami interaksi sosial, kelompok sosial, ketimpangan, konflik-integrasi, perubahan sosial, dan pemberdayaan komunitas (${phase}).` },
    { name: 'Keterampilan Proses Sosiologi', description: `Melakukan penelitian sosial kualitatif/kuantitatif di masyarakat secara etis serta menyajikan rekomendasi pemecahan masalah sosial (${phase}).` },
  ],
  pjok: (phase) => [
    { name: 'Terampil Bergerak', description: `Mengevaluasi dan mengadaptasi keterampilan gerak spesifik lintas cabang olahraga permainan, atletik, senam, dan aktivitas air (${phase}).` },
    { name: 'Belajar Melalui Gerak', description: `Menerapkan strategi permainan, kepemimpinan, sportivitas fair play, dan kerja sama tim inklusif (${phase}).` },
    { name: 'Bergaya Hidup Aktif', description: `Merancang dan memantau program aktivitas kebugaran jasmani pribadi secara berkelanjutan (${phase}).` },
    { name: 'Memilih Hidup yang Menyehatkan', description: `Menganalisis pola makan gizi seimbang, kesehatan reproduksi, pencegahan NAPZA, dan manajemen kesehatan mental (${phase}).` },
  ],
  seni_rupa: (phase) => [
    { name: 'Mengalami (Experiencing)', description: `Mengamati, merekam, dan menganalisis unsur serta prinsip seni rupa pada karya tradisi maupun kontemporer (${phase}).` },
    { name: 'Merefleksikan (Reflecting)', description: `Menulis tanggapan kritis, artist statement, dan mengapresiasi nilai estetis-sosial karya seni rupa (${phase}).` },
    { name: 'Berpikir dan Bekerja Artistik', description: `Bereksperimen dengan medium, teknik, dan proses kreatif berbasis riset visual (${phase}).` },
    { name: 'Menciptakan (Making/Creating)', description: `Menghasilkan karya seni rupa 2D/3D atau desain terapan yang orisinal dan bermakna (${phase}).` },
    { name: 'Berdampak (Impacting)', description: `Menyelenggarakan pameran karya dan menyampaikan gagasan sosial-budaya kepada komunitas (${phase}).` },
  ],
  prakarya: (phase) => [
    { name: 'Observasi dan Eksplorasi', description: `Mengamati peluang pasar, potensi bahan lokal, dan teknologi produksi karya wirausaha (${phase}).` },
    { name: 'Desain/Perencanaan', description: `Merancang prototipe produk, kemasan, perhitungan HPP, BEP, dan strategi pemasaran usaha (${phase}).` },
    { name: 'Produksi', description: `Memproduksi barang/jasa berkualitas sesuai standar mutu, higienitas, dan keselamatan kerja (${phase}).` },
    { name: 'Refleksi dan Evaluasi', description: `Mengevaluasi kinerja produk, kepuasan konsumen, serta laporan keuangan laba-rugi usaha (${phase}).` },
  ],
  agama_islam: (phase) => [
    { name: 'Al-Qur’an dan Hadis', description: `Membaca, menghafal, dan menganalisis kandungan ayat Al-Qur’an dan hadis tentang pengendalian diri, iptek, dan akhlak mulia (${phase}).` },
    { name: 'Akidah', description: `Menghayati keimanan kepada Allah SWT, cabang-cabang iman (Syu’abul Iman), serta keteguhan tauhid dalam kehidupan (${phase}).` },
    { name: 'Akhlak', description: `Membiasakan akhlak mahmudah (jujur, syaja’ah, toleran, etos kerja) dan menjauhi perilaku tercela (${phase}).` },
    { name: 'Fikih', description: `Menerapkan ketentuan fikih ibadah, muamalah syariah, penyelenggaraan jenazah, munakahat, dan mawaris secara benar (${phase}).` },
    { name: 'Sejarah Peradaban Islam', description: `Menganalisis perkembangan dakwah Islam Nusantara, pembaruan dunia Islam, dan kejayaan peradaban Islam (${phase}).` },
  ],
};

function findMatchingTemplate(
  elementTemplates: ElementTemplate[],
  rawElementName: string | undefined,
  idx: number
): ElementTemplate {
  const norm = (rawElementName || '').trim().toLowerCase();
  if (norm) {
    const direct = elementTemplates.find(
      (t) =>
        t.name.toLowerCase().includes(norm) ||
        norm.includes(t.name.toLowerCase().split('(')[0].trim())
    );
    if (direct) return direct;

    if (/pemahaman|konsep|materi|bilangan|aljabar|geometri|data|menyimak|membaca|berbicara|menulis|pancasila|uud|bhinneka|nkri|qur|akidah|akhlak|fikih|sejarah|gerak|observasi|desain|produksi|evaluasi/i.test(norm)) {
      const keyword = norm.split(/[\s/&,:]+/).find((w) => w.length >= 4);
      if (keyword) {
        const kwMatch = elementTemplates.find((t) => t.name.toLowerCase().includes(keyword));
        if (kwMatch) return kwMatch;
      }
    }
  }
  return elementTemplates[idx % elementTemplates.length];
}

export function enrichPresetWithOfficialElements(preset: SubjectPreset): SubjectPreset {
  const canonicalKey = normalizeCanonicalKey(preset.subject);
  const templateFactory = BSKAP_ELEMENTS_BY_SUBJECT[canonicalKey];
  const allMaterials = [...(preset.materialsSem1 || []), ...(preset.materialsSem2 || [])];

  // Ensure every material item has explicit babTitle cleanly separated from essentialMaterial
  const normalizeItem = (item: SubjectPreset['materialsSem1'][number], idx: number) => {
    const rawEss = (item.essentialMaterial || '').trim();
    const rawBab = (item.babTitle || '').trim();
    const babMatch = rawEss.match(/^(Bab\s*\d+\s*[:\-–.]?\s*[^;()]+)(?:[;:\-–]\s*(.+))?$/i);
    let finalBab = rawBab;
    let finalEss = rawEss;

    if (!finalBab) {
      if (babMatch) {
        finalBab = babMatch[1].trim();
        finalEss = (babMatch[2] || babMatch[1].replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, '')).trim();
      } else {
        const firstClause = rawEss.split(/[;:]/)[0]?.trim() || rawEss;
        const cleanHeading = firstClause.length > 68 ? firstClause.slice(0, 65).trim() + '...' : firstClause;
        finalBab = `Bab ${idx + 1}: ${cleanHeading}`;
      }
    }
    return {
      ...item,
      babTitle: finalBab,
      essentialMaterial: finalEss || finalBab.replace(/^Bab\s*\d+\s*[:\-–.]?\s*/i, ''),
    };
  };

  const normSem1 = (preset.materialsSem1 || []).map((m, i) => normalizeItem(m, i));
  const normSem2 = (preset.materialsSem2 || []).map((m, i) => normalizeItem(m, normSem1.length + i));

  if (preset.elements && preset.elements.length > 0) {
    return {
      ...preset,
      materialsSem1: normSem1,
      materialsSem2: normSem2,
    };
  }

  if (!templateFactory) {
    return {
      ...preset,
      materialsSem1: normSem1,
      materialsSem2: normSem2,
      elements: [
        {
          name: `Pemahaman ${preset.subject}`,
          description: preset.cpSummary,
          competencies: allMaterials.slice(0, 3).map((m) => m.tpName),
          essentialMaterials: allMaterials.map((m) => m.essentialMaterial).slice(0, 6),
        },
      ],
    };
  }

  const templates = templateFactory(preset.phase, preset.subject);
  const buckets = new Map<string, { tpl: ElementTemplate; materials: string[]; tps: string[] }>();
  templates.forEach((tpl) => {
    buckets.set(tpl.name, { tpl, materials: [], tps: [] });
  });

  [...normSem1, ...normSem2].forEach((m, idx) => {
    const matched = findMatchingTemplate(templates, m.elementName, idx);
    const b = buckets.get(matched.name);
    if (b) {
      b.materials.push(m.essentialMaterial);
      if (m.tpName) b.tps.push(m.tpName);
    }
  });

  const enrichedElements = Array.from(buckets.values()).map(({ tpl, materials, tps }) => ({
    name: tpl.name,
    description: tpl.description,
    competencies:
      tps.length > 0
        ? tps.slice(0, 3)
        : [`Menguasai capaian elemen ${tpl.name} pada mata pelajaran ${preset.subject}`],
    essentialMaterials:
      materials.length > 0
        ? materials.slice(0, 6)
        : [tpl.description],
  }));

  return {
    ...preset,
    elements: enrichedElements,
    materialsSem1: normSem1,
    materialsSem2: normSem2,
  };
}
