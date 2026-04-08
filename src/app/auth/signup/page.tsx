'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function SignupPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      })

      if (signUpError) {
        setError(signUpError.message)
        setLoading(false)
        return
      }

      if (data.user) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const db = supabase as any
        // Create user profile
        const { error: profileError } = await db.from('users').insert({
          id: data.user.id,
          name,
          email,
          tokens: 50,
          rating: 0,
          completion_rate: 0,
          level: 1,
          skills: [],
        })

        if (profileError && profileError.code !== '23505') {
          setError(profileError.message)
          setLoading(false)
          return
        }

        setSuccess(true)
        setTimeout(() => router.push('/dashboard'), 2000)
      }
      setLoading(false)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err?.message || 'A network error occurred. Please refresh the page and try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      <div className="fixed inset-0 -z-10" style={{
        backgroundImage: 'linear-gradient(rgba(195,244,0,0.03) 2px, transparent 2px), linear-gradient(90deg, rgba(195,244,0,0.03) 2px, transparent 2px)',
        backgroundSize: '40px 40px',
      }} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md"
      >
        <Link href="/" className="text-2xl font-black text-primary-fixed tracking-[0.2em] uppercase mb-12 block text-center">
          SKILLSWAP
        </Link>

        <div className="bg-surface-container-low border-4 border-outline p-8 hard-shadow">
          <div className="mb-8">
            <h1 className="text-3xl font-black uppercase tracking-tight text-on-surface mb-1">CREATE_NODE</h1>
            <p className="text-on-surface-variant text-sm uppercase tracking-widest">JOIN THE SKILL ECONOMY</p>
            <div className="mt-3 flex items-center gap-2">
              <span className="bg-primary-fixed text-on-primary-fixed px-2 py-0.5 text-[10px] font-black uppercase">BONUS</span>
              <span className="text-primary-fixed text-xs font-bold">+50 TOKENS on signup</span>
            </div>
          </div>

          {error && (
            <div className="bg-error-container border-4 border-error p-3 mb-6 text-on-error-container text-sm font-bold uppercase">
              ERROR: {error}
            </div>
          )}

          {success && (
            <div className="bg-primary-fixed/20 border-4 border-primary-fixed p-3 mb-6 text-primary-fixed text-sm font-bold uppercase">
              NODE CREATED! Redirecting...
            </div>
          )}

          <form onSubmit={handleSignup} className="space-y-4">
            <button
              type="button"
              onClick={() => router.push('/auth/login')}
              className="w-full bg-primary-fixed text-on-primary-fixed py-4 font-black uppercase tracking-widest border-4 border-on-primary-fixed pixel-press hard-shadow"
            >
              USE ADMIN TESTER NODE INSTEAD
            </button>
          </form>

          <p className="mt-6 text-center text-on-surface-variant text-sm">
            Already a player?{' '}
            <Link href="/auth/login" className="text-primary-fixed font-bold uppercase hover:underline">
              LOGIN_HERE
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
