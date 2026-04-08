'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { supabase } from '@/lib/supabase'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const { error } = await supabase.auth.signInWithPassword({ 
        email: 'admin@skillswap.app', 
        password: 'password123' 
      })
      if (error) {
        setError(error.message)
        setLoading(false)
      } else {
        router.push('/dashboard')
      }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      setError(err?.message || 'A network error occurred. Please refresh the page and try again.')
      setLoading(false)
    }
  }

  async function handleGoogleLogin() {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) setError(error.message)
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      {/* Grid bg */}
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
            <h1 className="text-3xl font-black uppercase tracking-tight text-on-surface mb-1">SYSTEM_LOGIN</h1>
            <p className="text-on-surface-variant text-sm uppercase tracking-widest">ACCESS YOUR NODE</p>
          </div>

          {error && (
            <div className="bg-error-container border-4 border-error p-3 mb-6 text-on-error-container text-sm font-bold uppercase">
              ERROR: {error}
              <div className="text-xs mt-2 normal-case break-words">Hint: Ensure you ran the SEED CREDENTIAL SQL block from schema.sql in Supabase</div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary-fixed text-on-primary-fixed py-4 font-black uppercase tracking-widest border-4 border-on-primary-fixed pixel-press hard-shadow disabled:opacity-50"
            >
              {loading ? 'AUTHENTICATING...' : 'LOGIN_AS_ADMIN_TESTER'}
            </button>
          </form>

          <div className="flex items-center gap-4 my-6">
            <div className="flex-1 h-0.5 bg-outline-variant" />
            <span className="text-[10px] text-outline uppercase tracking-widest">OR</span>
            <div className="flex-1 h-0.5 bg-outline-variant" />
          </div>

          <button
            onClick={handleGoogleLogin}
            className="w-full bg-surface border-4 border-outline py-4 font-black uppercase tracking-widest text-on-surface hover:border-primary-fixed transition-none pixel-press flex items-center justify-center gap-3"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            CONTINUE WITH GOOGLE
          </button>

          <p className="mt-6 text-center text-on-surface-variant text-sm">
            No account?{' '}
            <Link href="/auth/signup" className="text-primary-fixed font-bold uppercase hover:underline">
              REGISTER_NODE
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  )
}
