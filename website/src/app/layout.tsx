import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "Masjid Jamek Ungku Muhammad Skudai Kiri",
  description: "Masjid komuniti Skudai Kiri, Johor — waktu solat, program, khutbah, dan khidmat untuk semua.",
  keywords: ["masjid", "skudai", "ungku muhammad", "johor bahru", "waktu solat", "masjid jamek"],
};

// Prevent zoom-out showing background, while still allowing zoom-in for accessibility
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  minimumScale: 1,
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
