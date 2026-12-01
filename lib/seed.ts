import { Counselor, EducationArticle, SchoolBkInfo, Ticket } from "./types";

export const COUNSELORS: Counselor[] = [
  {
    id: "bu-sari",
    name: "Bu Sari, S.Pd",
    role: "konselor",
    roleLabel: "Konselor BK",
    schedule: "Senin & Selasa • 08.00 - 14.00",
    whatsapp: "6281234567001",
    email: "sari.bk@sekolah.example.id",
    room: "Ruang Konseling 1 (Gedung Utama Lt. 1)",
  },
  {
    id: "pak-budi",
    name: "Pak Budi, M.Pd",
    role: "konselor",
    roleLabel: "Konselor BK",
    schedule: "Rabu & Kamis • 08.00 - 14.00",
    whatsapp: "6281234567002",
    email: "budi.bk@sekolah.example.id",
    room: "Ruang Konseling 2 (Gedung Utama Lt. 1)",
  },
  {
    id: "bu-rina",
    name: "Bu Rina, S.Psi",
    role: "konselor",
    roleLabel: "Konselor BK",
    schedule: "Jumat • 08.00 - 11.30",
    whatsapp: "6281234567003",
    email: "rina.bk@sekolah.example.id",
    room: "Ruang Konseling 1 (Gedung Utama Lt. 1)",
  },
  {
    id: "koordinator-bk",
    name: "Koordinator BK (Admin)",
    role: "admin",
    roleLabel: "Administrator BK",
    schedule: "Senin - Jumat • 08.00 - 14.00",
    whatsapp: "6281234567000",
    email: "admin.bk@sekolah.example.id",
    room: "Ruang Tata Usaha BK (Lt. 1)",
  },
];

export const SCHOOL_BK_INFO: SchoolBkInfo = {
  roomLocation: "Gedung Utama Lt. 1 (sebelah Ruang UKS)",
  dropBoxLocations: [
    "Depan Pintu Ruang BK (Lt. 1)",
    "Sudut Tenang Perpustakaan Sekolah",
  ],
  offlineNote:
    "Tidak punya HP atau paket data? Kamu bisa menulis surat singkat di kertas (tulis nama, kelas, dan jadwal luangmu) lalu masukkan ke Kotak Curhat Fisik.",
  services: [
    {
      title: "Konseling Pribadi",
      description:
        "Ruang aman untuk membicarakan kecemasan, stres, suasana hati, atau tantangan pribadi tanpa dihakimi.",
    },
    {
      title: "Bimbingan Sosial & Pertemanan",
      description:
        "Pendampingan saat menghadapi konflik teman sebaya, kesulitan beradaptasi, atau tekanan kelompok.",
    },
    {
      title: "Bimbingan Belajar",
      description:
        "Membantu mengatur waktu belajar, mengatasi rasa jenuh, dan menyiapkan strategi menghadapi ujian.",
    },
    {
      title: "Pengembangan Diri & Karir",
      description:
        "Mengenali minat, bakat, kepercayaan diri, serta rencana lanjutan studi maupun jurusan.",
    },
  ],
  emergencyContacts: [
    {
      label: "Temui Guru BK atau Wali Kelas Segera",
      detail:
        "Datangi langsung Ruang BK (Gedung Utama Lt. 1 sebelah UKS) atau ruang guru terdekat jika kamu merasa terancam.",
    },
    {
      label: "Petugas UKS / Satgas TPPK Sekolah",
      detail:
        "Untuk pertolongan pertama fisik atau laporan perundungan berat di lingkungan sekolah.",
    },
    {
      label: "Layanan Darurat Nasional (112) & SAPA 129",
      detail:
        "Hubungi nomor darurat 112 atau layanan perlindungan anak SAPA 129 jika berada di luar jam sekolah.",
      actionHref: "tel:112",
    },
  ],
};

export const INITIAL_TICKETS: Ticket[] = [
  {
    code: "RCD-2026-0412",
    studentName: "Nadia Putri",
    studentClass: "VIII-B",
    category: "Belajar",
    story:
      "Akhir-akhir ini saya sulit fokus belajar untuk ujian semester karena sering cemas dan kurang tidur.",
    counselingMode: "Online",
    commMethod: "WhatsApp",
    contactInfo: "081200000412",
    preferredTime: "Pulang Sekolah (15.00 WIB)",
    status: "Dijadwalkan",
    assignedTo: "bu-sari",
    scheduledInfo: "Senin, 30 Nov • 15:00 WIB (Online WA)",
    internalNotes:
      "Sudah dihubungi via WA untuk sesi Senin 15.00. Siapkan teknik relaksasi belajar.",
    createdAt: "2026-11-29T02:15:00.000Z",
    updatedAt: "2026-11-29T03:00:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 29 Nov, 09:15",
        at: "2026-11-29T02:15:00.000Z",
      },
      {
        status: "Dijadwalkan",
        note: "Ditugaskan ke Bu Sari, S.Pd • 29 Nov, 10:00",
        at: "2026-11-29T03:00:00.000Z",
      },
    ],
  },
  {
    code: "RCD-2026-0411",
    studentName: "Raka Pratama",
    studentClass: "XI IPA 2",
    category: "Sosial",
    story:
      "Saya merasa dijauhi kelompok tugas akhir-akhir ini dan bingung cara membicarakannya tanpa memicu pertengkaran.",
    counselingMode: "Offline",
    commMethod: "WhatsApp",
    contactInfo: "081200000411",
    preferredTime: "Jam istirahat ke-2",
    status: "Baru Masuk",
    assignedTo: "bu-sari",
    scheduledInfo: null,
    internalNotes: "Menunggu konfirmasi jam kosong untuk tatap muka di Ruang BK.",
    createdAt: "2026-11-29T01:40:00.000Z",
    updatedAt: "2026-11-29T01:40:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 29 Nov, 08:40",
        at: "2026-11-29T01:40:00.000Z",
      },
    ],
  },
  {
    code: "RCD-2026-0409",
    studentName: "Sinta Dewi",
    studentClass: "IX-A",
    category: "Masalah Pribadi",
    story:
      "Orang tua sering berbeda pendapat soal pilihan sekolah lanjutan saya, jadi saya tertekan di rumah.",
    counselingMode: "Online",
    commMethod: "WhatsApp",
    contactInfo: "081200000409",
    preferredTime: "Sore hari pukul 16.00 WIB",
    status: "Sedang Ditangani",
    assignedTo: "bu-sari",
    scheduledInfo: "Sesi lanjutan aktif bersama Bu Sari, S.Pd",
    internalNotes:
      "Sesi pertama sudah berjalan baik. Rencana diskusi bersama siswa terkait komunikasi asertif ke orang tua.",
    createdAt: "2026-11-27T04:10:00.000Z",
    updatedAt: "2026-11-28T09:00:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 27 Nov, 11:10",
        at: "2026-11-27T04:10:00.000Z",
      },
      {
        status: "Dijadwalkan",
        note: "Ditugaskan ke Bu Sari, S.Pd • 27 Nov, 13:00",
        at: "2026-11-27T06:00:00.000Z",
      },
      {
        status: "Sedang Ditangani",
        note: "Sesi konseling sedang berlangsung • 28 Nov, 16:00",
        at: "2026-11-28T09:00:00.000Z",
      },
    ],
  },
  {
    code: "RCD-2026-0405",
    studentName: "Dimas Aji",
    studentClass: "X TKJ 1",
    category: "Masalah Pribadi",
    story:
      "Ingin konsultasi cara meningkatkan percaya diri saat presentasi di depan kelas.",
    counselingMode: "Offline",
    commMethod: "Email",
    contactInfo: "dimas.aji@siswa.example.id",
    preferredTime: "Sepulang sekolah",
    status: "Selesai",
    assignedTo: "bu-sari",
    scheduledInfo: "Sesi tatap muka selesai (25 Nov)",
    internalNotes:
      "Siswa sudah mendapatkan panduan latihan bertahap dan membaik di kelas.",
    createdAt: "2026-11-24T03:00:00.000Z",
    updatedAt: "2026-11-26T08:00:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 24 Nov, 10:00",
        at: "2026-11-24T03:00:00.000Z",
      },
      {
        status: "Dijadwalkan",
        note: "Ditugaskan ke Bu Sari, S.Pd • 24 Nov, 11:30",
        at: "2026-11-24T04:30:00.000Z",
      },
      {
        status: "Sedang Ditangani",
        note: "Sesi tatap muka di Ruang BK • 25 Nov, 14:30",
        at: "2026-11-25T07:30:00.000Z",
      },
      {
        status: "Selesai",
        note: "Sesi selesai & tindak lanjut dicatat • 26 Nov, 15:00",
        at: "2026-11-26T08:00:00.000Z",
      },
    ],
  },
  {
    code: "RCD-2026-0410",
    studentName: "Aulia Rahma",
    studentClass: "VIII-D",
    category: "Belajar",
    story:
      "Sering menunda tugas matematika karena merasa tertinggal materi sejak bulan lalu.",
    counselingMode: "Offline",
    commMethod: "WhatsApp",
    contactInfo: "081200000410",
    preferredTime: "Rabu jam istirahat",
    status: "Dijadwalkan",
    assignedTo: "pak-budi",
    scheduledInfo: "Rabu, 2 Des • 10:00 WIB (Ruang BK 2)",
    internalNotes: "Jadwal cocok dengan piket Pak Budi. Siapkan lembar target belajar mingguan.",
    createdAt: "2026-11-28T05:00:00.000Z",
    updatedAt: "2026-11-28T07:20:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 28 Nov, 12:00",
        at: "2026-11-28T05:00:00.000Z",
      },
      {
        status: "Dijadwalkan",
        note: "Ditugaskan ke Pak Budi, M.Pd • 28 Nov, 14:20",
        at: "2026-11-28T07:20:00.000Z",
      },
    ],
  },
  {
    code: "RCD-2026-0413",
    studentName: "Fajar Nugroho",
    studentClass: "XII IPS 1",
    category: "Karir",
    story:
      "Masih bingung menentukan pilihan jurusan kuliah yang sesuai minat.",
    counselingMode: "Online",
    commMethod: "Email",
    contactInfo: "fajar.n@siswa.example.id",
    preferredTime: "Jumat pagi 09.00 WIB",
    status: "Baru Masuk",
    assignedTo: null,
    scheduledInfo: null,
    internalNotes: "",
    createdAt: "2026-11-29T03:30:00.000Z",
    updatedAt: "2026-11-29T03:30:00.000Z",
    isDemo: true,
    timeline: [
      {
        status: "Baru Masuk",
        note: "Laporan diterima sistem • 29 Nov, 10:30",
        at: "2026-11-29T03:30:00.000Z",
      },
    ],
  },
];

export const INITIAL_ARTICLES: EducationArticle[] = [
  {
    id: "art-1",
    slug: "mengelola-stres-sebelum-ujian",
    category: "Belajar",
    title: "Mengelola Stres Sebelum Ujian",
    summary: "Teknik napas 4-7-8 & atur jadwal belajar ringan.",
    readTime: "3 menit baca",
    steps: [
      "Tarik napas pelan lewat hidung selama 4 detik.",
      "Tahan napas dengan nyaman selama 7 detik.",
      "Hembuskan perlahan lewat mulut selama 8 detik, ulangi 3 kali.",
      "Pecah materi ujian menjadi blok belajar 25 menit dengan jeda 5 menit.",
    ],
    body: "Merasa gugup menjelang ujian adalah reaksi tubuh yang wajar. Daripada memaksa belajar semalaman tanpa henti, fokuslah merangkum poin inti dan menjaga jam tidur minimal 7 jam agar daya ingat tetap tajam.",
    published: true,
    updatedAt: "2026-11-29T00:00:00.000Z",
  },
  {
    id: "art-2",
    slug: "menghadapi-pertemanan-toksik",
    category: "Sosial",
    title: "Menghadapi Pertemanan Toksik",
    summary: "Cara berkata tidak dengan asertif dan menjaga batas.",
    readTime: "4 menit baca",
    steps: [
      "Kenali tanda hubungan tidak sehat: sering meremehkan, memaksa, atau membuatmu selalu bersalah.",
      "Gunakan kalimat 'Saya' yang tegas namun tenang, misalnya: 'Saya kurang nyaman dengan candaan itu.'",
      "Beri jarak aman dan habiskan waktu lebih banyak dengan teman atau komunitas yang suportif.",
      "Ceritakan ke Guru BK atau orang dewasa tepercaya jika mulai mengarah ke intimidasi.",
    ],
    body: "Pertemanan yang sehat membuatmu merasa aman menjadi diri sendiri. Menjaga batasan bukan berarti egois, melainkan cara menjaga kesehatan emosional dan fokus belajarmu di sekolah.",
    published: true,
    updatedAt: "2026-11-29T00:00:00.000Z",
  },
  {
    id: "art-3",
    slug: "mengatasi-rasa-malu-ke-ruang-bk",
    category: "Masalah Pribadi",
    title: "Mengatasi Rasa Malu ke Ruang BK",
    summary: "Kenali bagaimana konseling membantumu berkembang.",
    readTime: "3 menit baca",
    steps: [
      "Ingat bahwa Ruang BK bukan hanya untuk siswa bermasalah, melainkan ruang pendampingan untuk semua siswa.",
      "Kamu tidak harus langsung menceritakan semuanya di pertemuan pertama.",
      "Jika canggung datang langsung, kamu bisa memulai lewat formulir online atau Kotak Curhat Fisik.",
    ],
    body: "Banyak siswa ragu ke Ruang BK karena takut dianggap bermasalah atau takut ceritanya tersebar. Guru BK terikat kode etik menjaga privasi ceritamu dan mendengarkan tanpa menghakimi.",
    published: true,
    updatedAt: "2026-11-29T00:00:00.000Z",
  },
  {
    id: "art-4",
    slug: "menentukan-minat-studi-dan-karir",
    category: "Karir",
    title: "Mengenali Minat Studi & Rencana Karir",
    summary: "Langkah sederhana mengenali potensi diri sebelum memilih jurusan atau kerja.",
    readTime: "4 menit baca",
    steps: [
      "Catat tiga aktivitas atau mata pelajaran yang membuatmu paling antusias.",
      "Diskusikan pilihan jurusan SMA/SMK atau kuliah bersama Guru BK agar sesuai minat dan kemampuan.",
      "Cari informasi syarat masuk jurusan atau bidang keahlian sejak dini tanpa terburu-buru.",
    ],
    body: "Bingung menentukan langkah setelah lulus adalah hal yang wajar. Konseling karir di Ruang BK membantumu memetakan minat, bakat, serta peluang studi lanjutan dengan lebih tenang.",
    published: true,
    updatedAt: "2026-11-29T00:00:00.000Z",
  },
];
