'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

const SKILL_TAGS = ['DESIGN', 'CODING', 'WRITING', 'MATH', 'MARKETING', 'VIDEO', 'MUSIC', 'PHOTOGRAPHY', 'TRANSLATION', 'OTHER']

export default function CreateTaskPage() {
  const router = useRouter()
  const { user, profile, refreshProfile } = useAuth()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [rewardTokens, setRewardTokens] = useState(10)
  const [deadline, setDeadline] = useState('')
  const [selectedTags, setSelectedTags] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function toggleTag(tag: string) {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    )
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (!user || !profile) return
    if (profile.tokens < rewardTokens) {
      setError('INSUFFICIENT TOKENS. You cannot afford this task reward.')
      return
    }
    setLoading(true)
    setError('')

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    // Create task
    const { data: task, error: taskError } = await db
      .from('tasks')
      .insert({
        title,
        description,
        reward_tokens: rewardTokens,
        status: 'open',
        creator_id: user.id,
        deadline: deadline || null,
        tags: selectedTags,
      })
      .select()
      .single()

    if (taskError) {
      setError(taskError.message)
      setLoading(false)
      return
    }

    // Lock tokens (deduct from user balance)
    await db.from('users').update({ tokens: profile.tokens - rewardTokens }).eq('id', user.id)

    // Log transaction
    await db.from('transactions').insert({
      user_id: user.id,
      amount: rewardTokens,
      type: 'lock',
      task_id: task.id,
      description: `Locked tokens for task: ${title}`,
    })

    await refreshProfile()
    router.push(`/tasks/${task.id}`)
  }

  const affordableTokens = profile?.tokens ?? 0

  return (
    <div className="p-8 max-w-3xl mx-auto pb-24">
      <div className="mb-8">
        <Link href="/tasks" className="text-[10px] text-on-surface-variant uppercase tracking-widest hover:text-primary-fixed flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          BACK_TO_MARKET
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-black uppercase tracking-tight text-on-surface mb-2">POST_TASK</h1>
        <p className="text-on-surface-variant text-sm uppercase tracking-widest mb-8">TOKENS WILL BE LOCKED UNTIL COMPLETION</p>

        {error && (
          <div className="bg-error-container border-4 border-error p-4 mb-6 text-on-error-container font-bold uppercase text-sm">
            {error}
          </div>
        )}

        <div className="bg-surface-container-low border-4 border-outline p-4 mb-8 flex items-center justify-between hard-shadow">
          <span className="text-on-surface-variant text-xs uppercase tracking-widest">YOUR_BALANCE</span>
          <span className="text-primary-fixed font-black text-xl">{affordableTokens} TOKENS</span>
        </div>

        <form onSubmit={handleCreate} className="space-y-6">
          <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
            <label className="block text-[10px] font-bold text-on-surface-variant tracking-[0.2em] uppercase mb-2">TASK_TITLE</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              maxLength={100}
              className="w-full bg-surface-container-high border-4 border-outline px-4 py-3 text-on-surface font-bold uppercase text-sm focus:border-primary-fixed focus:outline-none placeholder:text-outline-variant"
              placeholder="E.g. Build a Python CLI tool"
            />
          </div>

          <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
            <label className="block text-[10px] font-bold text-on-surface-variant tracking-[0.2em] uppercase mb-2">TASK_DESCRIPTION</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
              rows={5}
              className="w-full bg-surface-container-high border-4 border-outline px-4 py-3 text-on-surface font-bold text-sm focus:border-primary-fixed focus:outline-none placeholder:text-outline-variant resize-none"
              placeholder="Describe what you need done, requirements, and expected output..."
            />
          </div>

          <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
            <label className="block text-[10px] font-bold text-on-surface-variant tracking-[0.2em] uppercase mb-2">
              SKILL_TAGS
            </label>
            <div className="flex flex-wrap gap-2">
              {SKILL_TAGS.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleTag(tag)}
                  className={`px-3 py-1.5 font-bold text-xs uppercase tracking-widest border-4 pixel-press transition-none ${
                    selectedTags.includes(tag)
                      ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed'
                      : 'bg-surface border-outline text-on-surface-variant hover:border-primary-fixed'
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6">
            <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
              <label className="block text-[10px] font-bold text-on-surface-variant tracking-[0.2em] uppercase mb-2">
                REWARD_TOKENS
              </label>
              <input
                type="number"
                value={rewardTokens}
                onChange={e => setRewardTokens(Math.max(5, Math.min(affordableTokens, parseInt(e.target.value) || 5)))}
                min={5}
                max={affordableTokens}
                className="w-full bg-surface-container-high border-4 border-outline px-4 py-3 text-primary-fixed font-black text-xl focus:border-primary-fixed focus:outline-none"
              />
              <p className="text-[10px] text-on-surface-variant uppercase mt-2">MIN: 5 | MAX: {affordableTokens}</p>
            </div>

            <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
              <label className="block text-[10px] font-bold text-on-surface-variant tracking-[0.2em] uppercase mb-2">
                DEADLINE (OPTIONAL)
              </label>
              <input
                type="date"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full bg-surface-container-high border-4 border-outline px-4 py-3 text-on-surface font-bold text-sm focus:border-primary-fixed focus:outline-none"
              />
            </div>
          </div>

          <div className="bg-primary-fixed/10 border-4 border-primary-fixed p-4">
            <p className="text-primary-fixed text-sm font-bold uppercase">
              ⚠ {rewardTokens} TOKENS WILL BE LOCKED UNTIL TASK COMPLETION
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || rewardTokens > affordableTokens}
            className="w-full bg-primary-fixed text-on-primary-fixed py-5 font-black uppercase tracking-widest text-xl border-4 border-on-primary-fixed pixel-press hard-shadow disabled:opacity-50"
          >
            {loading ? 'POSTING...' : `POST TASK (LOCK ${rewardTokens} TOKENS)`}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
