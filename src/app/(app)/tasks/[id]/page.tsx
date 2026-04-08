'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'
import { formatDistanceToNow } from 'date-fns'

type Task = Database['public']['Tables']['tasks']['Row']
type Application = Database['public']['Tables']['applications']['Row']
type UserProfile = Database['public']['Tables']['users']['Row']

export default function TaskDetailPage() {
  const { id: rawId } = useParams()
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '') as string
  const router = useRouter()
  const { user, profile, refreshProfile } = useAuth()
  const [task, setTask] = useState<Task | null>(null)
  const [creator, setCreator] = useState<UserProfile | null>(null)
  const [applications, setApplications] = useState<(Application & { applicant: UserProfile })[]>([])
  const [myApp, setMyApp] = useState<Application | null>(null)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submissionNote, setSubmissionNote] = useState('')
  const [showReview, setShowReview] = useState(false)
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')

  const isCreator = task?.creator_id === user?.id
  const isWorker = task?.worker_id === user?.id

  useEffect(() => {
    if (id) fetchTask()
  }, [id])

  async function fetchTask() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    const [{ data: taskData }, { data: apps }] = await Promise.all([
      db.from('tasks').select('*').eq('id', id).single() as Promise<{ data: Task | null }>,
      db.from('applications').select('*, applicant:users(*)').eq('task_id', id),
    ])
    setTask(taskData)

    if (taskData) {
      const { data: creatorData } = await db.from('users').select('*').eq('id', taskData.creator_id).single()
      setCreator(creatorData)
    }

    // @ts-ignore
    setApplications(apps ?? [])
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const mine = (apps ?? []).find((a: any) => a.applicant_id === user?.id)
    setMyApp(mine ?? null)
    setLoading(false)
  }

  async function handleApply() {
    if (!user || !task) return
    setSubmitting(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    await db.from('applications').insert({
      task_id: task.id,
      applicant_id: user.id,
      status: 'pending',
      message,
    })
    await fetchTask()
    setSubmitting(false)
  }

  async function handleAcceptApplicant(applicantId: string, appId: string) {
    if (!task) return
    setSubmitting(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    await Promise.all([
      db.from('tasks').update({ status: 'in_progress', worker_id: applicantId }).eq('id', task.id),
      db.from('applications').update({ status: 'accepted' }).eq('id', appId),
      db.from('applications').update({ status: 'rejected' }).eq('task_id', task.id).neq('id', appId),
    ])
    await fetchTask()
    setSubmitting(false)
  }

  async function handleApproveCompletion() {
    if (!task || !task.worker_id) return
    setSubmitting(true)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any

    const [{ data: worker }] = await Promise.all([
      db.from('users').select('tokens').eq('id', task.worker_id).single(),
    ])

    await Promise.all([
      db.from('tasks').update({ status: 'completed' }).eq('id', task.id),
      db.from('users').update({ tokens: (worker?.tokens ?? 0) + task.reward_tokens }).eq('id', task.worker_id),
      db.from('transactions').insert({
        user_id: task.worker_id,
        amount: task.reward_tokens,
        type: 'earn',
        task_id: task.id,
        description: `Earned tokens for completing: ${task.title}`,
      }),
    ])

    await refreshProfile()
    await fetchTask()
    setShowReview(true)
    setSubmitting(false)
  }

  async function handleSubmitReview() {
    if (!task || !user) return
    const revieweeId = isCreator ? task.worker_id : task.creator_id
    if (!revieweeId) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any

    await db.from('reviews').insert({
      task_id: task.id,
      reviewer_id: user.id,
      reviewee_id: revieweeId,
      rating,
      comment,
    })

    // Update reviewee average rating
    const { data: reviews } = await db.from('reviews').select('rating').eq('reviewee_id', revieweeId)
    if (reviews && reviews.length > 0) {
      const avg = reviews.reduce((s: number, r: {rating: number}) => s + r.rating, 0) / reviews.length
      await db.from('users').update({ rating: avg }).eq('id', revieweeId)
    }

    setShowReview(false)
    router.push('/dashboard')
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <div className="text-primary-fixed font-black uppercase tracking-widest animate-pulse">LOADING_TASK_DATA...</div>
      </div>
    )
  }

  if (!task) {
    return (
      <div className="p-8 text-center">
        <p className="text-on-surface-variant uppercase font-bold">TASK_NOT_FOUND</p>
        <Link href="/tasks" className="text-primary-fixed underline mt-4 block uppercase">← BACK TO MARKET</Link>
      </div>
    )
  }

  const statusColor = task.status === 'open' ? 'text-primary-fixed border-primary-fixed' :
    task.status === 'in_progress' ? 'text-secondary-container border-secondary-container' :
      'text-tertiary-container border-tertiary-container'

  return (
    <div className="p-8 max-w-5xl mx-auto pb-24">
      <div className="mb-8">
        <Link href="/tasks" className="text-[10px] text-on-surface-variant uppercase tracking-widest hover:text-primary-fixed flex items-center gap-2">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          BACK_TO_MARKET
        </Link>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Main */}
        <div className="col-span-12 lg:col-span-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-surface-container-low border-4 border-outline p-8 hard-shadow mb-8">
            <div className="flex justify-between items-start mb-4">
              <div className="flex flex-wrap gap-2">
                {(task.tags ?? []).map(tag => (
                  <span key={tag} className="bg-surface-container-high border-2 border-outline-variant px-2 py-1 text-[10px] font-bold tracking-widest uppercase">{tag}</span>
                ))}
              </div>
              <span className={`border-4 px-3 py-1 text-xs font-black uppercase ${statusColor}`}>{task.status.toUpperCase()}</span>
            </div>
            <h1 className="text-4xl font-black uppercase tracking-tight mb-6 text-on-surface">{task.title}</h1>
            <p className="text-on-surface-variant text-lg leading-relaxed mb-8">{task.description}</p>

            <div className="grid grid-cols-3 gap-4 border-t-4 border-outline-variant pt-6">
              <div>
                <span className="text-[10px] text-outline uppercase tracking-widest block mb-1">REWARD</span>
                <span className="text-2xl font-black text-primary-fixed">+{task.reward_tokens} SKL</span>
              </div>
              <div>
                <span className="text-[10px] text-outline uppercase tracking-widest block mb-1">DEADLINE</span>
                <span className="text-sm font-bold text-on-surface">{task.deadline ? new Date(task.deadline).toLocaleDateString() : 'OPEN'}</span>
              </div>
              <div>
                <span className="text-[10px] text-outline uppercase tracking-widest block mb-1">POSTED</span>
                <span className="text-sm font-bold text-on-surface">{formatDistanceToNow(new Date(task.created_at))} ago</span>
              </div>
            </div>
          </motion.div>

          {/* Review Modal */}
          {showReview && (
            <div className="bg-surface-container-low border-4 border-primary-fixed p-8 hard-shadow mb-8">
              <h3 className="text-xl font-black uppercase mb-4 text-primary-fixed">SUBMIT_REVIEW</h3>
              <div className="mb-4">
                <label className="block text-[10px] text-on-surface-variant uppercase tracking-widest mb-2">RATING (1-5)</label>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map(r => (
                    <button key={r} onClick={() => setRating(r)}
                      className={`w-12 h-12 border-4 font-black text-xl pixel-press ${rating >= r ? 'bg-primary-fixed text-on-primary-fixed border-on-primary-fixed' : 'bg-surface border-outline text-on-surface-variant'}`}
                    >★</button>
                  ))}
                </div>
              </div>
              <textarea
                value={comment}
                onChange={e => setComment(e.target.value)}
                rows={3}
                placeholder="Leave a comment..."
                className="w-full bg-surface-container-high border-4 border-outline px-4 py-3 text-on-surface text-sm focus:border-primary-fixed focus:outline-none mb-4 resize-none"
              />
              <button onClick={handleSubmitReview} className="bg-primary-fixed text-on-primary-fixed px-8 py-3 font-black uppercase pixel-press border-4 border-on-primary-fixed">
                SUBMIT_REVIEW
              </button>
            </div>
          )}

          {/* Applications (Creator only, task is open) */}
          {isCreator && task.status === 'open' && (
            <div className="bg-surface-container-low border-4 border-outline p-6">
              <h3 className="text-xl font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-fixed">people</span>
                APPLICANTS ({applications.length})
              </h3>
              {applications.length === 0 ? (
                <p className="text-on-surface-variant text-sm uppercase">NO APPLICANTS YET.</p>
              ) : (
                <div className="space-y-4">
                  {applications.map(app => (
                    <div key={app.id} className="bg-surface border-4 border-outline-variant p-4 flex justify-between items-center">
                      <div>
                        {/* @ts-ignore */}
                        <p className="font-bold uppercase">{app.applicant?.name ?? 'Unknown'}</p>
                        {app.message && <p className="text-on-surface-variant text-sm mt-1">{app.message}</p>}
                      </div>
                      {app.status === 'pending' ? (
                        <button
                          onClick={() => handleAcceptApplicant(app.applicant_id, app.id)}
                          disabled={submitting}
                          className="bg-primary-fixed text-on-primary-fixed px-4 py-2 font-black uppercase text-xs pixel-press border-4 border-on-primary-fixed disabled:opacity-50"
                        >
                          ACCEPT
                        </button>
                      ) : (
                        <span className={`px-3 py-1 text-xs font-black uppercase border-4 ${app.status === 'accepted' ? 'border-primary-fixed text-primary-fixed' : 'border-outline-variant text-outline-variant'}`}>
                          {app.status.toUpperCase()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Approve completion (creator, task in_progress) */}
          {isCreator && task.status === 'in_progress' && (
            <div className="bg-surface-container-low border-4 border-outline p-6">
              <h3 className="text-xl font-bold uppercase mb-4 text-primary-fixed">APPROVE_COMPLETION</h3>
              <p className="text-on-surface-variant text-sm mb-4 uppercase">Once you approve, {task.reward_tokens} tokens will be released to the worker.</p>
              <button
                onClick={handleApproveCompletion}
                disabled={submitting}
                className="bg-primary-fixed text-on-primary-fixed px-8 py-4 font-black uppercase tracking-widest pixel-press border-4 border-on-primary-fixed disabled:opacity-50"
              >
                {submitting ? 'PROCESSING...' : 'APPROVE & RELEASE TOKENS'}
              </button>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="col-span-12 lg:col-span-4 space-y-6">
          {/* Creator */}
          {creator && (
            <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
              <h3 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4">POSTED_BY</h3>
              <Link href={`/profile/${creator.id}`} className="flex items-center gap-4 hover:opacity-80">
                <div className="w-12 h-12 bg-surface-container-highest border-2 border-outline flex items-center justify-center text-xl font-black text-primary-fixed">
                  {creator.name[0]?.toUpperCase()}
                </div>
                <div>
                  <p className="font-bold uppercase">{creator.name}</p>
                  <p className="text-xs text-on-surface-variant uppercase">LVL {creator.level} • ★{creator.rating.toFixed(1)}</p>
                </div>
              </Link>
            </div>
          )}

          {/* Apply (if open and not creator and not already applied) */}
          {task.status === 'open' && !isCreator && user && (
            <div className="bg-surface-container-low border-4 border-outline p-6 hard-shadow">
              {myApp ? (
                <div>
                  <p className="text-primary-fixed font-black uppercase mb-2">APPLICATION SUBMITTED</p>
                  <span className={`px-3 py-1 text-xs font-black uppercase border-4 ${myApp.status === 'accepted' ? 'border-primary-fixed text-primary-fixed' : myApp.status === 'rejected' ? 'border-error text-error' : 'border-outline-variant text-outline-variant'}`}>
                    STATUS: {myApp.status.toUpperCase()}
                  </span>
                </div>
              ) : (
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-widest mb-4">APPLY_FOR_TASK</h3>
                  <textarea
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    rows={3}
                    placeholder="Why are you a good fit?"
                    className="w-full bg-surface-container-high border-4 border-outline px-3 py-2 text-on-surface text-sm focus:border-primary-fixed focus:outline-none mb-4 resize-none"
                  />
                  <button
                    onClick={handleApply}
                    disabled={submitting}
                    className="w-full bg-primary-fixed text-on-primary-fixed py-3 font-black uppercase border-4 border-on-primary-fixed pixel-press disabled:opacity-50"
                  >
                    {submitting ? 'APPLYING...' : 'APPLY_NOW'}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Worker: Chat link (when in progress) */}
          {(isCreator || isWorker) && task.status === 'in_progress' && (
            <Link
              href={`/chat?task=${task.id}`}
              className="bg-secondary-container text-on-secondary-container p-6 flex items-center gap-4 border-4 border-secondary-container pixel-press hard-shadow block"
            >
              <span className="material-symbols-outlined text-3xl">forum</span>
              <div>
                <div className="font-bold uppercase">OPEN TASK CHAT</div>
                <div className="text-xs uppercase opacity-80">Collaborate with your partner</div>
              </div>
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
