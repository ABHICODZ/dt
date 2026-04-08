import AppHeader from '@/components/app/AppHeader'
import AppSidebar from '@/components/app/AppSidebar'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background min-h-screen">
      <AppHeader />
      <div className="flex min-h-[calc(100vh-80px)]">
        <AppSidebar />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
      <footer className="bg-surface-container-low text-secondary-container font-label text-xs tracking-widest border-t-4 border-outline-variant flex justify-between items-center px-8 py-4 w-full uppercase">
        <div>SYSTEM_STATUS: OK // ©199X</div>
        <div className="flex gap-6">
          <a className="text-outline-variant hover:text-secondary-container transition-none" href="#">HELP</a>
          <a className="text-outline-variant hover:text-secondary-container transition-none" href="#">LEGAL</a>
        </div>
      </footer>
    </div>
  )
}
