'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'

export default function LandingNav() {
  return (
    <nav className="fixed top-0 w-full z-50 flex justify-between items-center px-8 py-5 bg-[#0e0c1f]/90 backdrop-blur-md border-b-4 border-[#CCFF00]/20">
      <Link href="/" className="text-2xl font-black italic text-[#CCFF00] tracking-tighter uppercase flex items-center gap-2">
        <span className="material-symbols-outlined text-[#CCFF00]" style={{ fontSize: 32, fontVariationSettings: "'FILL' 1" }}>videogame_asset</span>
        <span className="lp-glow-primary">SKILLSWAP</span>
      </Link>

      <div className="hidden md:flex gap-10 items-center">
        <Link href="/tasks" className="text-xs font-black tracking-widest uppercase text-white/60 hover:text-white transition-colors">Explore</Link>
        <Link href="/tasks" className="text-xs font-black tracking-widest uppercase text-white/60 hover:text-white transition-colors">Tasks</Link>
        <Link href="/store" className="text-xs font-black tracking-widest uppercase text-white/60 hover:text-white transition-colors">Shop</Link>
        <Link href="/dashboard" className="text-xs font-black tracking-widest uppercase text-white/60 hover:text-white transition-colors">Community</Link>
      </div>

      <div className="flex items-center gap-6">
        <div className="hidden lg:flex items-center gap-2 bg-black/40 px-4 py-2 border-2 border-white/10">
          <span className="xp-badge bg-[#ff51fa] text-black font-black text-[0.65rem] px-2 py-0.5">LVL ?</span>
          <span className="text-[10px] font-mono font-bold text-[#CCFF00]">-- TOKENS</span>
        </div>
        <Link href="/dashboard" className="bg-[#CCFF00] text-black px-6 py-2 font-black uppercase tracking-widest pixel-press border-4 border-[#CCFF00] shadow-[4px_4px_0_0_#000]">
          DASHBOARD
        </Link>
      </div>
    </nav>
  )
}
