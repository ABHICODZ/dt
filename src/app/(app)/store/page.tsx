'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'

type StoreItem = Database['public']['Tables']['store_items']['Row']

const STATIC_ITEMS: Omit<StoreItem, 'id' | 'created_at' | 'image_url'>[] = [
  { title: 'UI Kit Template v2', description: 'A premium Figma UI kit with 200+ components in a pixel-retro style.', cost: 500, category: 'DESIGN' },
  { title: 'Full JavaScript Masterclass', description: 'Complete video course covering modern JS, async patterns, and more.', cost: 1200, category: 'EDUCATION' },
  { title: 'Resume Template Pack', description: 'Stand-out resume templates designed for tech students and graduates.', cost: 150, category: 'CAREER' },
  { title: 'Python Automation Scripts', description: 'A collection of 50 ready-to-use Python automation scripts.', cost: 800, category: 'CODING' },
  { title: 'Notion Dashboard Pack', description: 'Pre-built Notion dashboards for students, entrepreneurs, and creators.', cost: 200, category: 'PRODUCTIVITY' },
  { title: 'Exclusive Mentorship Session', description: '1-hour 1:1 mentorship with a top student expert. Requires LVL 20.', cost: 2000, category: 'PREMIUM' },
]

export default function StorePage() {
  const { profile, refreshProfile, user } = useAuth()
  const [purchasing, setPurchasing] = useState<string | null>(null)
  const [purchased, setPurchased] = useState<string[]>([])
  const [notification, setNotification] = useState('')
  const [category, setCategory] = useState('ALL')
  const categories = ['ALL', 'DESIGN', 'EDUCATION', 'CAREER', 'CODING', 'PRODUCTIVITY', 'PREMIUM']

  function showNotif(msg: string) {
    setNotification(msg)
    setTimeout(() => setNotification(''), 3000)
  }

  async function handlePurchase(item: typeof STATIC_ITEMS[0]) {
    if (!profile || !user) return
    if (profile.tokens < item.cost) {
      showNotif('INSUFFICIENT TOKENS')
      return
    }
    if (item.category === 'PREMIUM' && profile.level < 20) {
      showNotif('REQUIRES LEVEL 20')
      return
    }

    setPurchasing(item.title)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    await Promise.all([
      db.from('users').update({ tokens: profile.tokens - item.cost }).eq('id', user.id),
      db.from('transactions').insert({
        user_id: user.id,
        amount: item.cost,
        type: 'spend',
        description: `Store purchase: ${item.title}`,
      }),
    ])

    await refreshProfile()
    setPurchased(prev => [...prev, item.title])
    showNotif(`PURCHASED: ${item.title}`)
    setPurchasing(null)
  }

  const filtered = category === 'ALL' ? STATIC_ITEMS : STATIC_ITEMS.filter(i => i.category === category)

  return (
    <div className="p-8 pb-24 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-12">
        <span className="bg-primary-fixed text-on-primary-fixed px-2 py-1 font-bold text-xs tracking-widest uppercase mb-4 inline-block">TOKEN_MARKETPLACE</span>
        <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tight leading-none">
          TOKEN<br /><span className="text-primary-fixed">STORE</span>
        </h1>
      </div>

      {/* Balance */}
      <div className="bg-surface-container-low border-4 border-outline p-6 mb-8 flex items-center justify-between hard-shadow">
        <div>
          <span className="text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">YOUR_BALANCE</span>
          <span className="text-3xl font-black text-primary-fixed">{(profile?.tokens ?? 0).toLocaleString()} TOKENS</span>
        </div>
        <span className="bg-primary-fixed text-on-primary-fixed px-3 py-1 font-black text-sm uppercase">LVL {profile?.level ?? 1}</span>
      </div>

      {/* Notification */}
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-fixed text-on-primary-fixed p-4 mb-6 font-black uppercase tracking-widest border-4 border-on-primary-fixed"
        >
          ✓ {notification}
        </motion.div>
      )}

      {/* Category filters */}
      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 font-bold uppercase tracking-widest text-xs border-4 pixel-press transition-none ${
              category === cat
                ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed'
                : 'bg-surface border-outline text-on-surface-variant hover:border-primary-fixed'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((item, i) => {
          const isPurchased = purchased.includes(item.title)
          const canAfford = (profile?.tokens ?? 0) >= item.cost
          const isPremiumLocked = item.category === 'PREMIUM' && (profile?.level ?? 1) < 20

          return (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className={`bg-surface-container-low border-4 p-6 flex flex-col justify-between hard-shadow ${
                isPremiumLocked ? 'border-outline opacity-50' : 'border-outline hover:border-primary-fixed'
              }`}
            >
              <div>
                <div className="flex justify-between items-start mb-4">
                  <span className="text-xs font-black bg-surface-container-highest px-2 py-1 text-on-surface-variant uppercase">{item.category}</span>
                  <span className={`font-black text-lg ${canAfford && !isPremiumLocked ? 'text-primary-fixed' : 'text-outline-variant'}`}>
                    {item.cost.toLocaleString()} SKL
                  </span>
                </div>
                <h3 className="text-xl font-black uppercase mb-3 text-on-surface">{item.title}</h3>
                <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">{item.description}</p>
              </div>

              {isPremiumLocked ? (
                <div className="w-full border-4 border-outline-variant text-outline-variant py-3 font-black uppercase text-center text-sm">
                  LOCKED (LVL 20)
                </div>
              ) : isPurchased ? (
                <div className="w-full bg-primary-fixed/20 border-4 border-primary-fixed text-primary-fixed py-3 font-black uppercase text-center text-sm">
                  ✓ PURCHASED
                </div>
              ) : (
                <button
                  onClick={() => handlePurchase(item)}
                  disabled={!canAfford || purchasing === item.title}
                  className={`w-full py-3 font-black uppercase border-4 pixel-press text-sm transition-none ${
                    canAfford
                      ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed'
                      : 'bg-surface border-outline-variant text-outline-variant cursor-not-allowed'
                  } disabled:opacity-50`}
                >
                  {purchasing === item.title ? 'PROCESSING...' : canAfford ? `PURCHASE (${item.cost} SKL)` : 'INSUFFICIENT TOKENS'}
                </button>
              )}
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
