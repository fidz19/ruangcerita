"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Inbox,
  MapPin,
  MessageCircle,
  MessageCircleHeart,
  UserRound,
} from "lucide-react";
import { COUNSELORS, SCHOOL_BK_INFO } from "@/lib/seed";
import { Counselor } from "@/lib/types";
import { EmergencyDialog } from "./EmergencyDialog";
import { PortalChrome } from "./PortalChrome";

export function InfoBkView() {
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [counselors, setCounselors] = useState<Counselor[]>(COUNSELORS);
  const [offlineInfo, setOfflineInfo] = useState(SCHOOL_BK_INFO);

  useEffect(() => {
    let active = true;
    fetch("/api/counselors")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = (await res.json()) as { counselors?: Counselor[] };
        if (data.counselors) {
          setCounselors(data.counselors);
        }
      })
      .catch(() => {
        // Keep initial seed counselors if offline
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/offline-info")
      .then(async (res) => {
        if (!active || !res.ok) return;
        const data = await res.json();
        setOfflineInfo((current) => ({ ...current, ...data }));
      })
      .catch(() => {});
    return () => { active = false; };
  }, []);

  const piketCounselors = counselors.filter((c) => c.role === "konselor");

  return (
    <PortalChrome title="Info BK" showBack backHref="/">
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--rc-text)]">
            Informasi Layanan BK
          </h1>
          <p className="mt-1 text-sm text-[var(--rc-text-muted)]">
            Kenali jadwal piket Guru BK, lokasi ruang konseling, serta alternatif
            curhat offline tanpa internet.
          </p>
        </div>

        {/* Jadwal Piket Guru BK */}
        <section aria-labelledby="sec-guru" className="space-y-3">
          <h2
            id="sec-guru"
            className="text-base font-bold text-[var(--rc-text)]"
          >
            Jadwal Piket Guru BK
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {piketCounselors.map((guru) => (
              <div
                key={guru.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4 shadow-xs"
              >
                <div>
                  <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--rc-surface-tint)] text-[var(--rc-primary)]">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-bold text-[var(--rc-text)]">
                    {guru.name}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--rc-text-muted)]">
                    {guru.schedule}
                  </p>
                  <p className="mt-1 text-[11px] text-[var(--rc-text-muted)]">
                    {guru.room}
                  </p>
                </div>

                <a
                  href={`https://wa.me/${guru.whatsapp}?text=${encodeURIComponent(
                    `Halo ${guru.name}, saya siswa ingin bertanya mengenai jadwal layanan BK.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-[var(--rc-border)] bg-[var(--rc-bg)] px-3 text-xs font-bold text-[var(--rc-success-text)] hover:bg-[var(--rc-success-bg)]/50"
                >
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hubungi WA</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Layanan Offline & Kotak Curhat Fisik */}
        <section
          id="offline"
          aria-labelledby="sec-offline"
          className="rounded-3xl border border-[var(--rc-border)] bg-[var(--rc-surface-tint)]/70 p-5 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--rc-surface)] text-[var(--rc-primary)]">
              <Inbox className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-2">
              <h2
                id="sec-offline"
                className="text-base font-bold text-[var(--rc-primary)]"
              >
                Layanan Offline & Kotak Curhat Fisik
              </h2>
              <ul className="space-y-1.5 text-xs sm:text-sm text-[var(--rc-text)]">
                <li className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rc-primary)]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Ruang BK:</strong> {offlineInfo.roomLocation}
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <Inbox
                    className="mt-0.5 h-4 w-4 shrink-0 text-[var(--rc-primary)]"
                    aria-hidden="true"
                  />
                  <span>
                    <strong>Kotak Curhat Fisik:</strong>{" "}
                    {offlineInfo.dropBoxLocations.join(" & ")}
                  </span>
                </li>
              </ul>
              <p className="text-xs sm:text-sm leading-relaxed text-[var(--rc-text-muted)]">
                {offlineInfo.offlineNote}
              </p>
            </div>
          </div>
        </section>

        {/* Jenis Layanan BK */}
        <section aria-labelledby="sec-services" className="space-y-3">
          <h2
            id="sec-services"
            className="text-base font-bold text-[var(--rc-text)]"
          >
            Jenis Layanan yang Tersedia
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {SCHOOL_BK_INFO.services.map((svc) => (
              <div
                key={svc.title}
                className="rounded-2xl border border-[var(--rc-border)] bg-[var(--rc-surface)] p-4"
              >
                <p className="text-sm font-bold text-[var(--rc-text)]">
                  {svc.title}
                </p>
                <p className="mt-1 text-xs sm:text-sm leading-relaxed text-[var(--rc-text-muted)]">
                  {svc.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/curhat"
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--rc-primary)] px-5 text-sm font-bold text-white hover:bg-[var(--rc-primary-hover)]"
          >
            <MessageCircleHeart className="h-4 w-4" aria-hidden="true" />
            <span>Ajukan Konseling Online</span>
          </Link>
          <button
            type="button"
            onClick={() => setEmergencyOpen(true)}
            className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-[var(--rc-danger-border)] bg-[var(--rc-danger-bg)] px-5 text-sm font-bold text-[var(--rc-danger-text)] hover:opacity-95"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>Darurat? Lihat Panduan Bantuan Segera</span>
          </button>
        </div>
      </div>

      <EmergencyDialog
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
      />
    </PortalChrome>
  );
}
