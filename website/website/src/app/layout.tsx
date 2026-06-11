import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Masjid Al-Itisam",
  description: "Masjid kawasan untuk semua — lima waktu sehari, tafsir mingguan, dan dapur yang sentiasa hangat.",
  keywords: ["masjid", "surau", "waktu solat", "acara", "komuniti Islam"],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ms" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
