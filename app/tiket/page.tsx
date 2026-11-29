import { Suspense } from "react";
import { TicketLookup } from "@/components/TicketLookup";

export default function TiketPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--rc-bg)] text-sm text-[var(--rc-text-muted)]">
          Memuat halaman cek tiket...
        </div>
      }
    >
      <TicketLookup />
    </Suspense>
  );
}
