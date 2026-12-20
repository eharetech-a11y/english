import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import { BottomNav, Header } from "@/components/Nav";
import { InlineScript, themeScript } from "@/components/InlineScript";
import { ServiceWorker } from "@/components/ServiceWorker";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});
const latin = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "English Path – تعلّم الإنجليزية من A0 إلى B2", template: "%s · English Path" },
  description: "مسار منظم لتعلّم الإنجليزية من الصفر حتى B2: شرح بالعربية، نطق، مفردات، استماع، محادثة، وتمارين — يعمل دون إنترنت.",
  applicationName: "English Path",
  appleWebApp: { capable: true, title: "English Path", statusBarStyle: "default" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f7fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0d1018" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body className="min-h-dvh font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-surface focus:p-2">
          تخطَّ إلى المحتوى
        </a>
        <ServiceWorker />
        <Header />
        <main id="main" className="pb-24 md:pb-10">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
