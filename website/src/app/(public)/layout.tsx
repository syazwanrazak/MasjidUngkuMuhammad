import { MobileNav } from '@/components/public/MobileNav'
import { Footer } from '@/components/public/Footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="masjid-shell flex flex-col min-h-screen">
      <main className="flex-1 pb-20 md:pb-0">{children}</main>
      <Footer />
      <div className="md:hidden">
        <MobileNav />
      </div>
    </div>
  )
}
