import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import { BottomNav, Header } from "@/components/Nav";
import { InlineScript, themeScript } from "@/components/InlineScript";
import { ServiceWorker } from "@/components/ServiceWorker";
import { UiLangSync } from "@/components/UiLangSync";
import { langScript } from "@/lib/lang";
import "./globals.css";

const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});
const latin = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: { default: "English Path · A0 to B2", template: "%s · English Path" },
  description: "A step-by-step English course from A0 to B2, with A0–A1 explained in Arabic. Works offline.",
  applicationName: "English Path",
  appleWebApp: { capable: true, title: "English Path", statusBarStyle: "default" },
  icons: { icon: "/icons/icon.svg", apple: "/icons/icon.svg" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f4fb" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1222" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabic.variable} ${latin.variable}`} suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
        <InlineScript html={langScript} />
      </head>
      <body className="min-h-dvh font-sans">
        <UiLangSync />
        <ServiceWorker />
        <Header />
        <main id="main" className="pb-24 md:pb-12">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}
