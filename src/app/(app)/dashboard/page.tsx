'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'

type Task = Database['public']['Tables']['tasks']['Row']

export default function DashboardPage() {
  const { profile, user } = useAuth()
  const [activeTasks, setActiveTasks] = useState<Task[]>([])
  const [recommendedTasks, setRecommendedTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) return
    async function fetchData() {
      const [{ data: workerTasks }, { data: openTasks }] = await Promise.all([
        supabase.from('tasks').select('*').eq('worker_id', user!.id).eq('status', 'in_progress').limit(5),
        supabase.from('tasks').select('*').eq('status', 'open').neq('creator_id', user!.id).limit(4),
      ])
      setActiveTasks(workerTasks ?? [])
      setRecommendedTasks(openTasks ?? [])
      setLoading(false)
    }
    fetchData()
  }, [user])

  const xpPercent = profile ? Math.min(((profile.tokens % 1000) / 1000) * 100, 100) : 0

  return (
    <div className="p-8 pb-24 overflow-y-auto">
      {/* Header */}
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-[0.1em] text-primary-fixed mb-2">USER_NODE_ACTIVE</h1>
          <div className="flex items-center gap-4">
            <span className="text-on-surface-variant text-xs uppercase tracking-widest">SYSTEM_STATUS: NOMINAL</span>
            <div className="h-2 w-32 bg-surface-container-high">
              <div className="h-full bg-primary-fixed transition-all" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>
        </div>
        <div className="text-right">
          <span className="text-on-surface-variant text-[10px] uppercase tracking-widest block mb-1">CURRENT_STREAK</span>
          <span className="text-4xl font-black text-secondary-container">7_DAYS</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-12 gap-8">
        {/* Left: Profile Card + Stats */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
          {/* Profile Card */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-container-low border-4 border-outline p-6 hard-shadow"
          >
            <div className="flex items-start gap-6 mb-8">
              <div className="w-24 h-24 bg-surface-container-highest border-4 border-primary-fixed flex items-center justify-center text-4xl font-black text-primary-fixed">
                {profile?.name?.[0]?.toUpperCase() ?? '?'}
              </div>
              <div className="flex-1">
                <h2 className="text-2xl font-bold uppercase tracking-tight mb-1 text-on-surface">{profile?.name ?? 'LOADING...'}</h2>
                <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 text-xs font-black uppercase">LEVEL {profile?.level ?? 1}</span>
                <div className="mt-4">
                  <span className="text-on-surface-variant text-[10px] uppercase block mb-1">TOKEN_BALANCE</span>
                  <span className="text-2xl font-bold text-primary-fixed">{(profile?.tokens ?? 0).toLocaleString()} SKL</span>
                </div>
              </div>
            </div>
            <Link
              href={`/profile/${user?.id}`}
              className="w-full bg-primary-fixed text-on-primary-fixed py-3 font-black uppercase border-4 border-on-primary-fixed pixel-press hard-shadow mb-2 block text-center"
            >
              EDIT_PROFILE
            </Link>
          </motion.section>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low border-4 border-outline p-4 flex flex-col items-center hard-shadow">
              <span className="text-on-surface-variant text-[10px] uppercase mb-2 tracking-widest">RATING</span>
              <span className="text-4xl font-black text-primary-fixed">{profile?.rating?.toFixed(1) ?? '0.0'}</span>
            </div>
            <div className="bg-surface-container-low border-4 border-outline p-4 flex flex-col items-center hard-shadow">
              <span className="text-on-surface-variant text-[10px] uppercase mb-2 tracking-widest">COMPLETION</span>
              <span className="text-4xl font-black text-secondary-container">{Math.round((profile?.completion_rate ?? 0) * 100)}%</span>
            </div>
          </div>

          {/* Skills */}
          {profile?.skills && profile.skills.length > 0 && (
            <div className="bg-surface-container-low border-4 border-outline p-4 hard-shadow">
              <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">SKILLS_ARRAY</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map(skill => (
                  <span key={skill} className="bg-surface-container-high border-2 border-outline-variant px-2 py-1 text-[10px] font-bold tracking-widest uppercase text-on-surface">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Tasks */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-8">
          {/* Active Tasks */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface-container-low border-4 border-outline p-6"
          >
            <h3 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-fixed">potted_plant</span>
              ACTIVE_TASKS
            </h3>
            {loading ? (
              <div className="text-on-surface-variant text-sm uppercase tracking-widest">LOADING_DATA...</div>
            ) : activeTasks.length === 0 ? (
              <div className="bg-surface border-4 border-outline-variant p-6 text-center">
                <p className="text-on-surface-variant text-sm uppercase">NO ACTIVE TASKS. <Link href="/tasks" className="text-primary-fixed underline">FIND ONE →</Link></p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeTasks.map(task => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="bg-surface border-4 border-outline-variant p-4 flex justify-between items-center hover:border-primary-fixed transition-none">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-surface-container-highest border-2 border-outline flex items-center justify-center">
                          <span className="material-symbols-outlined">task</span>
                        </div>
                        <div>
                          <h4 className="font-bold uppercase">{task.title}</h4>
                          <p className="text-xs text-on-surface-variant">REWARD: {task.reward_tokens} TOKENS</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6">
                        <span className="bg-secondary-container text-on-secondary-container px-3 py-1 text-xs font-black uppercase">IN_PROGRESS</span>
                        <button className="pixel-press bg-surface-container-high border-4 border-outline p-2">
                          <span className="material-symbols-outlined">arrow_forward</span>
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.section>

          {/* Recommended Quests */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h3 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined text-secondary-container">rocket_launch</span>
              RECOMMENDED_QUESTS
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {loading ? (
                Array(2).fill(0).map((_, i) => (
                  <div key={i} className="bg-surface-container-low border-4 border-outline p-6 hard-shadow animate-pulse">
                    <div className="h-4 bg-surface-container-high w-2/3 mb-4" />
                    <div className="h-3 bg-surface-container-high w-full mb-2" />
                    <div className="h-3 bg-surface-container-high w-4/5" />
                  </div>
                ))
              ) : recommendedTasks.length === 0 ? (
                <div className="col-span-2 bg-surface-container-low border-4 border-outline p-6 text-center">
                  <p className="text-on-surface-variant text-sm uppercase">NO OPEN TASKS YET. <Link href="/tasks/create" className="text-primary-fixed underline">POST ONE →</Link></p>
                </div>
              ) : (
                recommendedTasks.map(task => (
                  <div key={task.id} className="bg-surface-container-low border-4 border-outline p-6 flex flex-col justify-between hard-shadow hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-none">
                    <div>
                      <div className="flex justify-between items-start mb-4">
                        <span className="text-xs font-black bg-surface-container-highest px-2 py-1 text-on-surface-variant uppercase">
                          {task.tags?.[0] ?? 'TASK'}
                        </span>
                        <span className="text-primary-fixed font-bold">+{task.reward_tokens} SKL</span>
                      </div>
                      <h4 className="text-lg font-bold uppercase mb-2">{task.title}</h4>
                      <p className="text-sm text-on-surface-variant mb-6 line-clamp-2">{task.description}</p>
                    </div>
                    <Link
                      href={`/tasks/${task.id}`}
                      className="w-full border-4 border-primary-fixed text-primary-fixed py-2 font-black uppercase hover:bg-primary-fixed hover:text-on-primary-fixed transition-none text-center block"
                    >
                      VIEW_TASK
                    </Link>
                  </div>
                ))
              )}
            </div>
          </motion.section>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
            <Link
              href="/tasks/create"
              className="bg-surface-container-low border-4 border-outline p-6 flex items-center gap-4 hover:border-primary-fixed transition-none group hard-shadow pixel-press"
            >
              <span className="material-symbols-outlined text-3xl text-primary-fixed group-hover:scale-110 transition-transform">add_circle</span>
              <div>
                <div className="font-bold uppercase text-sm">POST_TASK</div>
                <div className="text-[10px] text-on-surface-variant uppercase">Earn tokens</div>
              </div>
            </Link>
            <Link
              href="/store"
              className="bg-surface-container-low border-4 border-outline p-6 flex items-center gap-4 hover:border-secondary-container transition-none group hard-shadow pixel-press"
            >
              <span className="material-symbols-outlined text-3xl text-secondary-container group-hover:scale-110 transition-transform">store</span>
              <div>
                <div className="font-bold uppercase text-sm">TOKEN_STORE</div>
                <div className="text-[10px] text-on-surface-variant uppercase">Spend tokens</div>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
