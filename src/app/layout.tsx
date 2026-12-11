import type { Metadata, Viewport } from "next";
import { Noto_Sans, Noto_Sans_Devanagari, Noto_Sans_Gujarati } from "next/font/google";
import "./globals.css";

const latin = Noto_Sans({ variable: "--font-latin", subsets: ["latin"], display: "swap" });
const deva = Noto_Sans_Devanagari({ variable: "--font-deva", subsets: ["devanagari"], display: "swap" });
const guj = Noto_Sans_Gujarati({ variable: "--font-guj", subsets: ["gujarati"], display: "swap" });

export const metadata: Metadata = {
  title: "PlainPaper: understand any official paper",
  description:
    "Upload or paste an official document. See what you must do, by when, and how much, in plain words and in your language.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${latin.variable} ${deva.variable} ${guj.variable}`}>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
