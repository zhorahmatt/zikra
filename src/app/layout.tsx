import type { Metadata, Viewport } from "next";
import { Amiri, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { ThemeProvider } from "@/lib/theme";
import { CREATOR, SITE_DESCRIPTION, SITE_LOCALE, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import MotionProvider from "@/components/motion/MotionProvider";
import TabBar from "@/components/ui/TabBar";
import BadgeToastHost from "@/components/ui/BadgeToast";
import PWAInstallBanner from "@/components/PWAInstallBanner";
import "./globals.css";

// Display: a soft, warm serif. UI: Plus Jakarta Sans (designed in Indonesia).
// Arabic: Amiri, a Naskh face with full Qur'anic mark support.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
  axes: ["SOFT", "opsz"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  authors: [{ name: CREATOR.name, url: CREATOR.url }],
  creator: CREATOR.name,
  manifest: "/manifest.json",
  icons: {
    icon: "/flower.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: SITE_NAME,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  },
  // Fallbacks only: each page restates its own canonical URL and share card
  // through pageMetadata() in lib/site.
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: SITE_LOCALE,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f3ec" },
    { media: "(prefers-color-scheme: dark)", color: "#111411" },
  ],
};

/**
 * Runs before first paint:
 *  1. applies the saved (or system) theme so there is no flash, and
 *  2. arms the reveal system (`has-motion`) unless the user prefers reduced
 *     motion. A timeout releases it if the app never takes over.
 */
const BOOT_SCRIPT = `(function(){try{var d=document.documentElement,t=localStorage.getItem('zikra_theme');if(t!=='light'&&t!=='dark'){t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}d.setAttribute('data-theme',t);if(!matchMedia('(prefers-reduced-motion: reduce)').matches){d.classList.add('has-motion');setTimeout(function(){if(!window.__motionReady)d.classList.remove('has-motion')},3500)}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fraunces.variable} ${jakarta.variable} ${amiri.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
        <link rel="apple-touch-icon" href="/icons/icon.svg" />
      </head>
      <body>
        <ThemeProvider>
          <MotionProvider>
            <div className="app-column">{children}</div>
            <TabBar />
            <BadgeToastHost />
            <PWAInstallBanner />
          </MotionProvider>
        </ThemeProvider>
      </body>
      {/* Google Analytics */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-EMSFY9ETEP"
        strategy="afterInteractive"
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-EMSFY9ETEP');
          `,
        }}
      />
    </html>
  );
}
