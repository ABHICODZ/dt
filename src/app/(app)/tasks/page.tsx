'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'

type Task = Database['public']['Tables']['tasks']['Row']

const SKILL_FILTERS = ['ALL', 'DESIGN', 'CODING', 'WRITING', 'MATH', 'MARKETING', 'VIDEO', 'OTHER']

export default function TasksPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [skillFilter, setSkillFilter] = useState('ALL')
  const [sortBy, setSortBy] = useState<'newest' | 'highest'>('newest')
  const [page, setPage] = useState(0)
  const PAGE_SIZE = 9

  useEffect(() => {
    fetchTasks()
  }, [skillFilter, sortBy, page])

  async function fetchTasks() {
    setLoading(true)
    let query = supabase
      .from('tasks')
      .select('*')
      .eq('status', 'open')
      .range(page * PAGE_SIZE, (page + 1) * PAGE_SIZE - 1)

    if (skillFilter !== 'ALL') {
      query = query.contains('tags', [skillFilter])
    }

    if (sortBy === 'newest') {
      query = query.order('created_at', { ascending: false })
    } else {
      query = query.order('reward_tokens', { ascending: false })
    }

    const { data } = await query
    setTasks(prev => page === 0 ? (data ?? []) : [...prev, ...(data ?? [])])
    setLoading(false)
  }

  return (
    <div className="min-h-screen pb-24 px-8 max-w-7xl mx-auto pt-8">
      {/* Header */}
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="bg-secondary-container text-on-secondary-container px-2 py-1 font-bold text-sm tracking-widest uppercase mb-4 inline-block">LIVE_DATA_FEED</span>
            <h1 className="text-6xl md:text-8xl font-black uppercase tracking-tight leading-none">
              TASK<br /><span className="text-primary-fixed">MARKET</span>
            </h1>
          </div>
          <Link
            href="/tasks/create"
            className="bg-primary-fixed text-on-primary-fixed px-8 py-4 font-black uppercase tracking-widest border-4 border-on-primary-fixed pixel-press hard-shadow flex items-center gap-2"
          >
            <span className="material-symbols-outlined">add</span>
            POST_TASK
          </Link>
        </div>
      </header>

      {/* Filters */}
      <div className="bg-surface-container-low p-6 mb-12 border-b-8 border-surface-container-lowest flex flex-wrap gap-6 items-center">
        <div className="flex flex-col gap-2">
          <span className="text-[10px] text-outline font-bold tracking-[0.2em] uppercase">FILTER_SKILL</span>
          <div className="flex flex-wrap gap-2">
            {SKILL_FILTERS.map(f => (
              <button
                key={f}
                onClick={() => { setSkillFilter(f); setPage(0) }}
                className={`px-4 py-2 font-bold uppercase tracking-widest text-xs border-4 transition-none pixel-press ${
                  skillFilter === f
                    ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed'
                    : 'bg-surface border-outline hover:border-primary-fixed text-on-surface-variant'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 ml-auto">
          <span className="text-[10px] text-outline font-bold tracking-[0.2em] uppercase">SORT_BY</span>
          <div className="flex border-4 border-outline">
            <button
              onClick={() => { setSortBy('newest'); setPage(0) }}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-widest ${sortBy === 'newest' ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-surface text-outline hover:text-on-surface'}`}
            >
              NEWEST
            </button>
            <button
              onClick={() => { setSortBy('highest'); setPage(0) }}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-widest ${sortBy === 'highest' ? 'bg-primary-fixed text-on-primary-fixed' : 'bg-surface text-outline hover:text-on-surface'}`}
            >
              HIGHEST_PAY
            </button>
          </div>
        </div>
      </div>

      {/* Task Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {loading && tasks.length === 0 ? (
          Array(6).fill(0).map((_, i) => (
            <div key={i} className="bg-background border-8 border-primary-fixed arcade-shadow animate-pulse" style={{ minHeight: 280 }}>
              <div className="p-6 space-y-4">
                <div className="h-3 bg-surface-container-high w-1/3" />
                <div className="h-6 bg-surface-container-high w-3/4" />
                <div className="h-3 bg-surface-container-high w-full" />
                <div className="h-3 bg-surface-container-high w-2/3" />
              </div>
            </div>
          ))
        ) : tasks.length === 0 ? (
          <div className="col-span-3 text-center py-20">
            <p className="text-on-surface-variant text-xl uppercase font-bold mb-4">NO_TASKS_FOUND</p>
            <Link href="/tasks/create" className="text-primary-fixed underline uppercase font-bold">POST THE FIRST ONE →</Link>
          </div>
        ) : (
          <>
            {tasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative bg-background border-8 border-primary-fixed arcade-shadow pixel-press transition-none"
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-6">
                    <span className="font-label text-[10px] text-outline uppercase tracking-widest">ID: TX_{String(i + 1).padStart(4, '0')}</span>
                    <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 text-[10px] font-black uppercase">STATUS: OPEN</span>
                  </div>
                  <h3 className="text-2xl font-black uppercase tracking-tight mb-4 leading-none">{task.title}</h3>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {(task.tags ?? []).map(tag => (
                      <span key={tag} className="bg-surface-container-high border-2 border-outline-variant px-2 py-1 text-[10px] font-bold tracking-widest uppercase">{tag}</span>
                    ))}
                  </div>
                  <div className="bg-surface-container-low p-4 mb-6 border-l-4 border-primary-fixed">
                    <p className="text-on-surface-variant text-sm font-medium leading-relaxed uppercase italic line-clamp-2">{task.description}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="bg-on-primary-fixed text-primary-fixed px-3 py-1 font-black text-lg">
                      +{task.reward_tokens} TOKENS
                    </div>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="bg-primary-fixed text-on-primary-fixed px-4 py-2 font-black uppercase tracking-widest text-xs hover:bg-white transition-none"
                    >
                      VIEW_TASK
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Create task CTA */}
            <Link
              href="/tasks/create"
              className="group border-8 border-dashed border-outline-variant flex flex-col items-center justify-center p-8 bg-surface-container-low arcade-shadow pixel-press cursor-pointer transition-none hover:border-primary-fixed"
            >
              <span className="material-symbols-outlined text-6xl text-outline-variant mb-4 group-hover:text-primary-fixed">add_box</span>
              <h3 className="text-xl font-black uppercase tracking-widest text-outline-variant text-center group-hover:text-primary-fixed">CREATE_NEW_TASK</h3>
              <p className="text-[10px] text-outline uppercase mt-4 tracking-widest">POST YOUR REQUEST</p>
            </Link>
          </>
        )}
      </div>

      {/* Load More */}
      {tasks.length > 0 && tasks.length % PAGE_SIZE === 0 && (
        <div className="mt-16 flex flex-col items-center gap-4">
          <p className="text-[10px] text-outline font-bold tracking-[0.4em] uppercase">END_OF_CURRENT_LIST</p>
          <button
            onClick={() => setPage(p => p + 1)}
            className="bg-surface-container-high border-4 border-outline px-12 py-3 text-on-surface font-black uppercase tracking-[0.3em] hover:border-primary-fixed transition-none pixel-press"
          >
            LOAD_MORE_BLOCKS
          </button>
        </div>
      )}

      {/* FAB */}
      <Link
        href="/tasks/create"
        className="fixed bottom-24 right-8 bg-secondary-container text-on-secondary-container p-6 arcade-shadow pixel-press z-40 group"
      >
        <span className="material-symbols-outlined text-4xl">flash_on</span>
        <span className="absolute right-full mr-4 bg-secondary-container text-on-secondary-container px-3 py-1 font-black uppercase tracking-widest text-sm whitespace-nowrap opacity-0 group-hover:opacity-100 transition-none pointer-events-none">QUICK_POST_TASK</span>
      </Link>
    </div>
  )
}
