import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Bolo Na Maa · Sakhi",
  description: "Pregnancy and newborn-care voice helpline for rural Indian mothers, built on Bolna AI.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#fdf2f4" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="hi">
      <body className="min-h-screen bg-gradient-to-b from-rose-50 via-orange-50 to-white text-stone-800 antialiased">
        <header className="mx-auto flex max-w-3xl items-center justify-between px-5 pt-5">
          <Link href="/" className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-rose-700">Bolo Na Maa 🤰</span>
          </Link>
          <nav className="flex gap-4 text-sm font-medium text-rose-800">
            <Link href="/" className="hover:underline">Call</Link>
            <Link href="/asha" className="hover:underline">ASHA dashboard</Link>
          </nav>
        </header>
        <main className="mx-auto max-w-3xl px-5 pb-10">{children}</main>
        <footer className="mx-auto max-w-3xl px-5 pb-8 text-center text-xs text-stone-500">
          Bolo Na Maa gives general health information and is not a substitute for a doctor. In an emergency call{" "}
          <b>108</b> / <b>102</b>.
        </footer>
      </body>
    </html>
  );
}
