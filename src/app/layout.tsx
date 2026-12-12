import type { Metadata, Viewport } from "next";
import {
  Noto_Sans,
  Noto_Sans_Devanagari,
  Noto_Sans_Gujarati,
  Noto_Serif,
  Noto_Serif_Devanagari,
  Noto_Serif_Gujarati,
} from "next/font/google";
import "./globals.css";
import "./brand.css";
import { SiteFooter } from "@/components/SiteFooter";

const latin = Noto_Sans({ variable: "--font-latin", subsets: ["latin"], display: "swap" });
const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"], display: "swap" });
const guj = Noto_Sans_Gujarati({ variable: "--font-guj", subsets: ["gujarati"], display: "swap" });
const serif = Noto_Serif({ variable: "--font-serif-latin", subsets: ["latin"], weight: ["600", "700"], display: "swap" });
const serifDeva = Noto_Serif_Devanagari({
  variable: "--font-serif-deva",
  subsets: ["devanagari"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: false,
});
const serifGuj = Noto_Serif_Gujarati({
  variable: "--font-serif-guj",
  subsets: ["gujarati"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "PlainPaper: understand any official paper",
  description:
    "Upload, photograph or paste an official document. Get it in plain words in your language, with risky terms flagged and the exact line behind every answer.",
  openGraph: {
    title: "PlainPaper: understand any official paper",
    description: "Official papers in plain words: English, Hindi, Gujarati or Indonesian. Risky terms flagged, every answer with its source line.",
    type: "website",
  },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0f766e" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${latin.variable} ${deva.variable} ${guj.variable} ${serif.variable} ${serifDeva.variable} ${serifGuj.variable}`}>
      <body className="flex min-h-screen flex-col lg:h-dvh lg:overflow-hidden">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-3 focus:font-bold focus:text-white"
        >
          Skip to content
        </a>
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
