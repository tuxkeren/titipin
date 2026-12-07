import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Titipin — Jastip Jepang, titip apa aja",
    template: "%s · Titipin",
  },
  description:
    "Titip belanja dari Jepang tanpa ribet. Pilih barang, bayar DP 50%, dan pantau status titipan kamu sampai dikirim.",
  keywords: ["jastip", "jastip jepang", "titip beli jepang", "personal shopper"],
  openGraph: {
    title: "Titipin — Jastip Jepang, titip apa aja",
    description:
      "Trip Jepang sedang buka. Titip barang favoritmu, bayar DP 50%, pantau statusnya sampai rumah.",
    type: "website",
    locale: "id_ID",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={jakarta.variable} data-scroll-behavior="smooth">
      <body className="min-h-dvh font-sans antialiased">
        <div className="flex min-h-dvh flex-col">
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}
