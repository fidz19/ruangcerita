import { Counselor, EducationArticle, SchoolBkInfo, Ticket } from "./types";

export const COUNSELORS: Counselor[] = [
  {
    id: "koordinator-bk",
    name: "Administrator BK",
    role: "admin",
    roleLabel: "Administrator BK",
    schedule: "Senin - Jumat • 08.00 - 14.00",
    whatsapp: "",
    email: "",
    room: "",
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

export const INITIAL_TICKETS: Ticket[] = [];

export const INITIAL_ARTICLES: EducationArticle[] = [];
