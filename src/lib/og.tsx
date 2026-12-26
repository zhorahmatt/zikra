import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { OG_SIZE, SITE_NAME, SITE_URL } from "@/lib/site";

const INK = "#f6f3ec";
const INK_SOFT = "rgba(246, 243, 236, 0.72)";
const EMBER = "#f0a35e";

type ShareCard = {
  eyebrow: string;
  title: string;
  subtitle: string;
};

/**
 * The link-preview card (1200×630). Flat colour on purpose: it stays well
 * under the size limits chat apps put on preview images, where a photo
 * background would not.
 */
export async function shareCard({ eyebrow, title, subtitle }: ShareCard): Promise<ImageResponse> {
  const logoSvg = (await readFile(join(process.cwd(), "public/flower.svg"), "utf8")).replaceAll("#000000", INK);
  const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString("base64")}`;
  const host = SITE_URL.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          color: INK,
          backgroundColor: "#2f4a28",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgba(240, 163, 94, 0.34), rgba(47, 74, 40, 0) 46%), linear-gradient(160deg, #3d5c34 0%, #2f4a28 48%, #1f3319 100%)",
        }}
      >
        {/* The day arc from the home screen, as the card's one motif. */}
        <svg
          width="400"
          height="214"
          viewBox="0 0 560 300"
          style={{ position: "absolute", right: 56, top: 120 }}
        >
          <path
            d="M 20 280 Q 280 -160 540 280"
            fill="none"
            stroke="rgba(246, 243, 236, 0.4)"
            strokeWidth="3"
            strokeDasharray="2 14"
            strokeLinecap="round"
          />
          <line x1="0" y1="280" x2="560" y2="280" stroke="rgba(246, 243, 236, 0.22)" strokeWidth="2" />
          <circle cx="366" cy="84" r="46" fill="rgba(240, 163, 94, 0.22)" />
          <circle cx="366" cy="84" r="24" fill={EMBER} />
        </svg>

        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={logo} width={58} height={58} alt="" />
          <div style={{ fontSize: 40, letterSpacing: -1 }}>{SITE_NAME}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 660 }}>
          <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: EMBER }}>{eyebrow}</div>
          <div style={{ marginTop: 18, fontSize: title.length > 18 ? 74 : title.length > 13 ? 88 : 104, lineHeight: 1.04, letterSpacing: -3 }}>
            {title}
          </div>
          <div style={{ marginTop: 24, fontSize: 32, lineHeight: 1.35, color: INK_SOFT }}>{subtitle}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26 }}>
          <div style={{ color: INK_SOFT }}>Teks Arab · Latin · Terjemahan</div>
          <div>{host}</div>
        </div>
      </div>
    ),
    { ...OG_SIZE }
  );
}
