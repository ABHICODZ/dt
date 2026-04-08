'use client'

import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'

function Ghost({ id, color, initialX, initialY }: { id: string; color: string; initialX: string; initialY: string }) {
  const x = useSpring(0, { stiffness: 30, damping: 20 })
  const y = useSpring(0, { stiffness: 30, damping: 20 })

  useEffect(() => {
    function handleMouseMove(e: MouseEvent) {
      const el = document.getElementById(id)
      if (!el) return
      const rect = el.getBoundingClientRect()
      const ghostX = rect.left + rect.width / 2
      const ghostY = rect.top + rect.height / 2
      const angle = Math.atan2(e.clientY - ghostY, e.clientX - ghostX)
      x.set(Math.cos(angle) * 80 * 0.15)
      y.set(Math.sin(angle) * 80 * 0.15)
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [id, x, y])

  return (
    <motion.div
      id={id}
      style={{
        position: 'absolute',
        top: initialY,
        left: initialX,
        width: 24,
        height: 24,
        background: color,
        clipPath: 'polygon(0% 100%, 0% 20%, 20% 0%, 80% 0%, 100% 20%, 100% 100%, 80% 80%, 60% 100%, 40% 80%, 20% 100%)',
        filter: `drop-shadow(0 0 8px ${color})`,
        x,
        y,
        opacity: 0.6,
        zIndex: 0,
      }}
    />
  )
}

export default function ArcadeBackground() {
  return (
    <>
      {/* Pixel grid background */}
      <div
        className="fixed inset-0 -z-10"
        style={{
          backgroundColor: '#0e0c1f',
          backgroundImage:
            'linear-gradient(rgba(204,255,0,0.05) 2px, transparent 2px), linear-gradient(90deg, rgba(204,255,0,0.05) 2px, transparent 2px)',
          backgroundSize: '40px 40px',
        }}
      />
      {/* Scanline */}
      <div
        className="fixed w-full pointer-events-none -z-10 scanline-anim"
        style={{ height: 100, opacity: 0.1 }}
      />
      {/* Ghosts */}
      <Ghost id="ghost-pink" color="#ff51fa" initialX="15%" initialY="20%" />
      <Ghost id="ghost-cyan" color="#00ffff" initialX="80%" initialY="70%" />
      <Ghost id="ghost-yellow" color="#CCFF00" initialX="60%" initialY="40%" />
    </>
  )
}
