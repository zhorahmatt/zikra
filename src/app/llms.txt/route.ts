import { CATEGORIES } from "@/lib/dzikr";
import { CONTENT_SOURCE_URL, SITE_DESCRIPTION, SITE_TITLE, absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

/**
 * /llms.txt — a plain-text map of the site for AI assistants that look for
 * one. It is a community convention, not something search engines rank on;
 * the pages themselves remain the source of truth.
 */
export function GET() {
  const lines = [
    `# ${SITE_TITLE}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Dzkrr adalah aplikasi web (PWA) berbahasa Indonesia untuk membaca dan menghitung dzikir serta doa harian. Setiap bacaan memuat teks Arab, transliterasi latin, dan terjemahan Indonesia; sebagian besar disertai rujukan sumbernya. Tidak ada akun; progres tersimpan di perangkat pengguna.",
    "",
    "## Bacaan",
    ...CATEGORIES.map((c) => `- [${c.name}](${absoluteUrl(`/dzikir/${c.slug}`)}): ${c.count} ${c.unit}. ${c.blurb}`),
    "",
    "## Alat",
    `- [Jadwal Sholat](${absoluteUrl("/jadwal-sholat")}): waktu imsak, Subuh, terbit, Dzuhur, Ashar, Maghrib, dan Isya menurut lokasi, dengan kriteria Kemenag RI. Dihitung di perangkat.`,
    `- [Tasbih Digital](${absoluteUrl("/tasbih")}): penghitung dzikir dengan target 33, 99, 100, atau bebas.`,
    "",
    "## Tentang",
    `- [Tentang Dzkrr](${absoluteUrl("/credits")}): pembuat, sumber data, dan kredit.`,
    `- [Sumber data bacaan](${CONTENT_SOURCE_URL}): himpunan doa dan dzikir fitrahive/dua-dhikr.`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
