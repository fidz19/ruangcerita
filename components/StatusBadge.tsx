import { TicketStatus } from "@/lib/types";

const STATUS_STYLE: Record<TicketStatus, string> = {
  "Baru Masuk":
    "bg-[#fee2e2] text-[#991b1b] border-[#fca5a5] dark:bg-[#3b1318] dark:text-[#fecaca] dark:border-[#7f1d1d]",
  Dijadwalkan:
    "bg-[#fef3c7] text-[#92400e] border-[#fcd34d] dark:bg-[#3b2a10] dark:text-[#fde68a] dark:border-[#92400e]",
  "Sedang Ditangani":
    "bg-[#dce8ff] text-[#2f5ec4] border-[#93c5fd] dark:bg-[#1e3a5f] dark:text-[#bfdbfe] dark:border-[#3b6cd4]",
  Selesai:
    "bg-[#d1fae5] text-[#047857] border-[#6ee7b7] dark:bg-[#0f3529] dark:text-[#a7f3d0] dark:border-[#047857]",
};

export function StatusBadge({
  status,
  className = "",
}: {
  status: TicketStatus;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${STATUS_STYLE[status]} ${className}`}
    >
      {status}
    </span>
  );
}
