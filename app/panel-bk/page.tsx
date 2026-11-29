import type { Metadata } from "next";
import { CounselorPanel } from "@/components/CounselorPanel";

export const metadata: Metadata = {
  title: "Panel Guru BK | Ruang Cerita Digital",
  description:
    "Panel tindak lanjut internal Guru BK untuk mengelola laporan siswa secara rahasia dan terstruktur.",
};

export default function PanelBkPage() {
  return <CounselorPanel />;
}
