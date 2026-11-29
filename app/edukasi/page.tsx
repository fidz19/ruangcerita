import { Suspense } from "react";
import { EdukasiView } from "@/components/EdukasiView";

export default function EdukasiPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--rc-bg)] text-sm text-[var(--rc-text-muted)]">
          Memuat halaman edukasi...
        </div>
      }
    >
      <EdukasiView />
    </Suspense>
  );
}
