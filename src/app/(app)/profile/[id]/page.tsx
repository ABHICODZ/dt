'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Database } from '@/lib/database.types'

type UserProfile = Database['public']['Tables']['users']['Row']
type Task = Database['public']['Tables']['tasks']['Row']
type Review = Database['public']['Tables']['reviews']['Row']

export default function ProfilePage() {
  const { id: rawId } = useParams()
  const id = Array.isArray(rawId) ? rawId[0] : (rawId ?? '') as string
  const { user, profile: myProfile, refreshProfile } = useAuth()
  const isOwnProfile = user?.id === id

  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [completedTasks, setCompletedTasks] = useState<Task[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [isFollowing, setIsFollowing] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState('')
  const [editBio, setEditBio] = useState('')
  const [editSkills, setEditSkills] = useState('')
  const [saving, setSaving] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (id) fetchProfile()
  }, [id])

  async function fetchProfile() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db = supabase as any
    const [{ data: prof }, { data: tasks }, { data: revs }] = await Promise.all([
      db.from('users').select('*').eq('id', id).single() as Promise<{ data: UserProfile | null }>,
      db.from('tasks').select('*').eq('worker_id', id).eq('status', 'completed').limit(6) as Promise<{ data: Task[] | null }>,
      db.from('reviews').select('*').eq('reviewee_id', id).limit(5) as Promise<{ data: Review[] | null }>,
    ])
    setProfile(prof as UserProfile | null)
    setCompletedTasks((tasks ?? []) as Task[])
    setReviews((revs ?? []) as Review[])
    setEditName((prof as UserProfile | null)?.name ?? '')
    setEditBio((prof as UserProfile | null)?.bio ?? '')
    setEditSkills(((prof as UserProfile | null)?.skills ?? []).join(', '))

    if (user && user.id !== id) {
      const { data: follow } = await db.from('follows')
        .select('*').eq('follower_id', user.id).eq('following_id', id).single()
      setIsFollowing(!!follow)
    }
    setLoading(false)
  }

  async function handleSave() {
    if (!user) return
    setSaving(true)
    const skills = editSkills.split(',').map(s => s.trim()).filter(Boolean)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db2 = supabase as any
    await db2.from('users').update({ name: editName, bio: editBio, skills }).eq('id', user.id)
    await refreshProfile()
    await fetchProfile()
    setEditing(false)
    setSaving(false)
  }

  async function handleFollow() {
    if (!user) return
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const db2 = supabase as any
    if (isFollowing) {
      await db2.from('follows').delete().eq('follower_id', user.id).eq('following_id', id)
    } else {
      await db2.from('follows').insert({ follower_id: user.id, following_id: id })
    }
    setIsFollowing(!isFollowing)
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-96">
        <div className="text-primary-fixed font-black uppercase tracking-widest animate-pulse">LOADING_NODE...</div>
      </div>
    )
  }

  if (!profile) {
    return <div className="p-8 text-center text-on-surface-variant uppercase font-bold">USER_NOT_FOUND</div>
  }

  const xpPercent = Math.min(((profile.tokens % 1000) / 1000) * 100, 100)

  return (
    <div className="p-8 pb-24">
      {/* Header */}
      <div className="mb-12 flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-black uppercase tracking-[0.1em] text-primary-fixed mb-2">USER_NODE_ACTIVE</h1>
          <div className="flex items-center gap-4">
            <span className="text-on-surface-variant text-xs uppercase tracking-widest">SYSTEM_STATUS: NOMINAL</span>
            <div className="h-2 w-32 bg-surface-container-high">
              <div className="h-full bg-primary-fixed" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-8">
        {/* Left: Profile Card */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-8">
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-surface-container-low border-4 border-outline p-6 hard-shadow"
          >
            <div className="flex items-start gap-6 mb-8">
              <div className="w-24 h-24 bg-surface-container-highest border-4 border-primary-fixed flex items-center justify-center text-4xl font-black text-primary-fixed">
                {profile.name[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                {editing ? (
                  <input
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    className="w-full bg-surface-container-high border-4 border-primary-fixed px-3 py-2 text-on-surface font-bold uppercase text-lg focus:outline-none mb-2"
                  />
                ) : (
                  <h2 className="text-2xl font-bold uppercase tracking-tight mb-1 text-on-surface">{profile.name}</h2>
                )}
                <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 text-xs font-black uppercase">LEVEL {profile.level}</span>
                <div className="mt-4">
                  <span className="text-on-surface-variant text-[10px] uppercase block mb-1">TOKEN_BALANCE</span>
                  <span className="text-2xl font-bold text-primary-fixed">{profile.tokens.toLocaleString()} SKL</span>
                </div>
              </div>
            </div>

            {editing ? (
              <div className="space-y-4 mb-4">
                <div>
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">BIO</label>
                  <textarea
                    value={editBio}
                    onChange={e => setEditBio(e.target.value)}
                    rows={3}
                    className="w-full bg-surface-container-high border-4 border-outline px-3 py-2 text-on-surface text-sm focus:border-primary-fixed focus:outline-none resize-none"
                    placeholder="Tell others about yourself..."
                  />
                </div>
                <div>
                  <label className="text-[10px] text-on-surface-variant uppercase tracking-widest block mb-1">SKILLS (comma separated)</label>
                  <input
                    value={editSkills}
                    onChange={e => setEditSkills(e.target.value)}
                    className="w-full bg-surface-container-high border-4 border-outline px-3 py-2 text-on-surface text-sm focus:border-primary-fixed focus:outline-none"
                    placeholder="React, Python, Design..."
                  />
                </div>
                <div className="flex gap-3">
                  <button onClick={handleSave} disabled={saving} className="flex-1 bg-primary-fixed text-on-primary-fixed py-3 font-black uppercase border-4 border-on-primary-fixed pixel-press disabled:opacity-50">
                    {saving ? 'SAVING...' : 'SAVE_PROFILE'}
                  </button>
                  <button onClick={() => setEditing(false)} className="px-4 bg-surface border-4 border-outline py-3 font-black uppercase pixel-press text-on-surface-variant">
                    CANCEL
                  </button>
                </div>
              </div>
            ) : (
              <>
                {profile.bio && <p className="text-on-surface-variant text-sm mb-4">{profile.bio}</p>}
                {isOwnProfile ? (
                  <button
                    onClick={() => setEditing(true)}
                    className="w-full bg-primary-fixed text-on-primary-fixed py-3 font-black uppercase border-4 border-on-primary-fixed pixel-press hard-shadow"
                  >
                    EDIT_PROFILE
                  </button>
                ) : user && (
                  <button
                    onClick={handleFollow}
                    className={`w-full py-3 font-black uppercase border-4 pixel-press hard-shadow ${isFollowing ? 'bg-surface text-on-surface border-outline hover:border-error' : 'bg-secondary-container text-on-secondary-container border-secondary-container'}`}
                  >
                    {isFollowing ? 'UNFOLLOW' : 'FOLLOW_USER'}
                  </button>
                )}
              </>
            )}
          </motion.section>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-surface-container-low border-4 border-outline p-4 flex flex-col items-center hard-shadow">
              <span className="text-on-surface-variant text-[10px] uppercase mb-2 tracking-widest">TASKS_DONE</span>
              <span className="text-4xl font-black text-primary-fixed">{completedTasks.length}</span>
            </div>
            <div className="bg-surface-container-low border-4 border-outline p-4 flex flex-col items-center hard-shadow">
              <span className="text-on-surface-variant text-[10px] uppercase mb-2 tracking-widest">TRUST_RATING</span>
              <span className="text-4xl font-black text-secondary-container">★{profile.rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Skills */}
          {profile.skills.length > 0 && (
            <div className="bg-surface-container-low border-4 border-outline p-4 hard-shadow">
              <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-3">SKILLS_ARRAY</h3>
              <div className="flex flex-wrap gap-2">
                {profile.skills.map(skill => (
                  <span key={skill} className="bg-surface-container-high border-2 border-outline-variant px-2 py-1 text-[10px] font-bold uppercase">{skill}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right */}
        <div className="col-span-12 lg:col-span-8 space-y-8">
          {/* Portfolio */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-surface-container-low border-4 border-outline p-6"
          >
            <h3 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary-fixed">work_history</span>
              COMPLETED_QUESTS ({completedTasks.length})
            </h3>
            {completedTasks.length === 0 ? (
              <p className="text-on-surface-variant text-sm uppercase">NO COMPLETED TASKS YET.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {completedTasks.map(task => (
                  <Link key={task.id} href={`/tasks/${task.id}`}>
                    <div className="bg-surface border-4 border-outline-variant p-4 hover:border-primary-fixed transition-none">
                      <div className="flex flex-wrap gap-1 mb-2">
                        {(task.tags ?? []).slice(0, 2).map(tag => (
                          <span key={tag} className="bg-surface-container-high px-2 py-0.5 text-[10px] font-bold uppercase text-on-surface-variant">{tag}</span>
                        ))}
                      </div>
                      <h4 className="font-bold uppercase text-sm mb-1">{task.title}</h4>
                      <span className="text-primary-fixed font-bold text-xs">+{task.reward_tokens} SKL EARNED</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.section>

          {/* Reviews */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-surface-container-low border-4 border-outline p-6"
          >
            <h3 className="text-xl font-bold uppercase tracking-widest mb-6 flex items-center gap-3">
              <span className="material-symbols-outlined text-secondary-container">reviews</span>
              REVIEWS ({reviews.length})
            </h3>
            {reviews.length === 0 ? (
              <p className="text-on-surface-variant text-sm uppercase">NO REVIEWS YET.</p>
            ) : (
              <div className="space-y-4">
                {reviews.map(rev => (
                  <div key={rev.id} className="bg-surface border-4 border-outline-variant p-4">
                    <div className="flex items-center gap-2 mb-2">
                      {'★'.repeat(rev.rating)}<span className="text-xs text-on-surface-variant ml-2">({rev.rating}/5)</span>
                    </div>
                    {rev.comment && <p className="text-on-surface-variant text-sm">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            )}
          </motion.section>
        </div>
      </div>
    </div>
  )
}
