'use client'

import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function AppHeader() {
  const { profile } = useAuth()

  return (
    <header className="bg-background text-primary-fixed font-headline uppercase tracking-[0.1em] font-bold border-b-4 border-primary-fixed flex justify-between items-center px-8 h-20 w-full z-50 sticky top-0">
      <Link href="/" className="text-2xl font-black text-primary-fixed tracking-[0.2em]">SKILLSWAP</Link>

      <nav className="hidden md:flex items-center gap-8 h-full">
        <Link href="/tasks" className="h-full flex items-center px-4 text-outline-variant hover:text-primary-fixed hover:bg-surface-container-high transition-none">TASKS</Link>
        <Link href="/store" className="h-full flex items-center px-4 text-outline-variant hover:text-primary-fixed hover:bg-surface-container-high transition-none">SHOP</Link>
        <Link href="/dashboard" className="h-full flex items-center px-4 text-outline-variant hover:text-primary-fixed hover:bg-surface-container-high transition-none">DASHBOARD</Link>
      </nav>

      <div className="flex items-center gap-4">
        {profile && (
          <div className="hidden lg:flex items-center gap-3 bg-surface-container-low border-2 border-outline-variant px-4 py-2">
            <span className="bg-secondary-container text-on-secondary-container px-2 py-0.5 text-[10px] font-black uppercase">LVL {profile.level}</span>
            <span className="text-primary-fixed font-mono font-bold text-xs">{profile.tokens.toLocaleString()} TOKENS</span>
          </div>
        )}
        <Link href={`/profile/${profile?.id ?? ''}`} className="hover:bg-surface-container-high p-2 transition-none">
          <span className="material-symbols-outlined text-3xl">account_circle</span>
        </Link>
      </div>
    </header>
  )
}
