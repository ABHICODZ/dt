'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'

const navItems = [
  { href: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { href: '/tasks', icon: 'terminal', label: 'Tasks' },
  { href: '/store', icon: 'inventory_2', label: 'Store' },
  { href: '/chat', icon: 'forum', label: 'Chat' },
]

export default function AppSidebar() {
  const pathname = usePathname()
  const { profile, signOut } = useAuth()

  return (
    <aside className="w-20 bg-surface-container-low border-r-4 border-outline-variant flex flex-col items-center py-8 gap-6 min-h-screen sticky top-20">
      {navItems.map(item => {
        const active = pathname.startsWith(item.href)
        return (
          <Link
            key={item.href}
            href={item.href}
            title={item.label}
            className={`pixel-press p-3 transition-none group relative ${
              active ? 'text-primary-fixed bg-surface-container-high border-l-4 border-primary-fixed' : 'text-on-surface-variant hover:text-primary-fixed hover:bg-surface-container-high'
            }`}
          >
            <span
              className="material-symbols-outlined text-4xl"
              style={active ? { fontVariationSettings: "'FILL' 1" } : undefined}
            >
              {item.icon}
            </span>
            <span className="absolute left-full ml-3 bg-surface-container-high text-on-surface text-xs font-bold uppercase px-2 py-1 whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 border-2 border-outline-variant">
              {item.label}
            </span>
          </Link>
        )
      })}

      <div className="flex-1" />

      <Link
        href={`/profile/${profile?.id ?? ''}`}
        title="Profile"
        className="pixel-press text-on-surface-variant hover:text-primary-fixed hover:bg-surface-container-high p-3 transition-none"
      >
        <span className="material-symbols-outlined text-4xl">account_circle</span>
      </Link>

      <button
        onClick={signOut}
        title="Sign Out"
        className="pixel-press text-on-surface-variant hover:text-error hover:bg-surface-container-high p-3 transition-none"
      >
        <span className="material-symbols-outlined text-4xl">logout</span>
      </button>
    </aside>
  )
}
