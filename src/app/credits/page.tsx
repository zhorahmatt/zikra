import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { pageMetadata } from "@/lib/site";
import Icon from "@/components/ui/Icon";

export const metadata: Metadata = pageMetadata({
  title: "Tentang: Pembuat & Sumber Bacaan",
  shareTitle: "Tentang",
  description:
    "Dzkrr dibuat oleh Rahmat Hidayat. Bacaan dzikir dan doa bersumber dari himpunan fitrahive/dua-dhikr, lengkap dengan terjemahan dan rujukan haditsnya.",
  path: "/credits",
});

const GITHUB_MARK =
  "M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z";

function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="chip min-h-9 border border-line bg-sunken px-3.5 text-ink-2 transition-colors duration-300 hover:text-ink"
    >
      {children}
      <Icon name="external" size={13} />
    </a>
  );
}

export default function CreditsPage() {
  return (
    <div className="min-h-dvh">
      <header
        className="sticky top-0 z-30 flex items-center gap-3 border-b border-line px-4 pb-3 pt-[calc(0.625rem+env(safe-area-inset-top,0px))]"
        style={{ background: "color-mix(in srgb, var(--bg) 90%, transparent)", backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)" }}
      >
        <Link href="/pengaturan" className="icon-btn" aria-label="Kembali">
          <Icon name="arrow-left" size={20} />
        </Link>
        <div>
          <h1 className="text-base font-bold leading-tight text-ink">Tentang</h1>
          <p className="text-xs text-ink-3">Dzkrr berdiri di atas karya orang-orang baik</p>
        </div>
      </header>

      <main className="flex flex-col gap-4 px-4 pb-12 pt-5">
        <section className="rounded-[1.5rem] bg-brand p-6 text-on-brand">
          <Image src="/flower.svg" alt="" width={40} height={40} className="brightness-0 invert dark:invert-0" />
          <h2 className="font-display mt-4 text-[2rem] font-medium leading-none">Dzkrr</h2>
          <p className="mt-3 text-[0.9375rem] leading-relaxed opacity-90">
            Aplikasi dzikir dan doa harian yang sederhana. Dibuat dengan niat baik, dari sumber-sumber yang terpercaya. Insyaallah
            semoga bermanfaat.
          </p>
        </section>

        <h2 className="eyebrow px-1 pt-3">Kreator</h2>
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Icon name="heart" size={24} />
            </span>
            <div>
              <p className="text-[0.9375rem] font-bold text-ink">Rahmat Hidayat</p>
              <p className="text-xs text-ink-3">Pembuat Dzkrr</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <ExternalLink href="https://www.instagram.com/aaaso__/">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
              </svg>
              @aaaso__
            </ExternalLink>
            <ExternalLink href="https://github.com/zhorahmatt">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={GITHUB_MARK} />
              </svg>
              zhorahmatt
            </ExternalLink>
          </div>
        </section>

        <h2 className="eyebrow px-1 pt-3">Kredit</h2>
        <section className="card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={GITHUB_MARK} />
              </svg>
            </span>
            <p className="text-[0.9375rem] font-bold text-ink">fitrahive / dua-dhikr</p>
          </div>
          <p className="translation-text mt-3 text-base">
            Kumpulan doa dan dzikir harian lengkap dengan terjemahan, transliterasi, dan faedah. Sumber utama seluruh konten dzikir
            di aplikasi ini.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ExternalLink href="https://github.com/fitrahive/dua-dhikr">github.com/fitrahive/dua-dhikr</ExternalLink>
          </div>
        </section>

        <section className="card p-5">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-soft text-brand">
              <Icon name="sparkles" size={24} />
            </span>
            <div>
              <p className="text-[0.9375rem] font-bold text-ink">Dzikrr</p>
              <p className="text-xs text-ink-3">oleh gifa.dev</p>
            </div>
          </div>
          <p className="translation-text mt-3 text-base">
            Aplikasi dzikir yang menginspirasi pendekatan minimalis dan fokus dalam membaca dzikir. Terima kasih atas karya yang
            indah ini.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <ExternalLink href="https://gifa.dev/">gifa.dev</ExternalLink>
          </div>
        </section>

        <section className="card p-5">
          <p className="text-[0.9375rem] font-bold text-ink">Ikon &amp; huruf</p>
          <p className="mt-2 text-sm leading-relaxed text-ink-2">
            Ikon Solar oleh 480 Design (CC BY 4.0) melalui Iconify. Huruf Fraunces, Plus Jakarta Sans, dan Amiri (SIL Open Font
            License).
          </p>
        </section>

        <figure className="px-4 pb-2 pt-6 text-center">
          <blockquote className="font-display text-[1.125rem] italic leading-relaxed text-ink-2">
            “Dan tolong-menolonglah kamu dalam kebajikan dan takwa.”
          </blockquote>
          <figcaption className="eyebrow mt-2">QS. Al-Maidah: 2</figcaption>
        </figure>
      </main>
    </div>
  );
}
