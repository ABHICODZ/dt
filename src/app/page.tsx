'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import dynamic from 'next/dynamic'
import LandingNav from '@/components/landing/LandingNav'

const ArcadeBackground = dynamic(() => import('@/components/landing/ArcadeBackground'), { ssr: false })

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
}

const stagger = {
  show: { transition: { staggerChildren: 0.15 } },
}

export default function LandingPage() {
  return (
    <div className="bg-[#0e0c1f] text-[#e7e2fe] overflow-x-hidden">
      <ArcadeBackground />

      {/* NAV */}
      <LandingNav />

      {/* HERO */}
      <main className="relative min-h-screen flex flex-col items-center justify-center pt-24 overflow-hidden">
        <motion.div
          className="container mx-auto px-6 text-center z-10"
          variants={stagger}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-1.5 border-2 border-[#CCFF00]/40 bg-[#CCFF00]/5 mb-8">
            <span className="flex h-3 w-3 bg-[#CCFF00] animate-pulse" />
            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#CCFF00]">System Status: Operational</span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-6xl md:text-[8rem] font-black text-white uppercase tracking-tighter leading-[0.85] mb-6"
          >
            TRADE SKILLS.<br />
            <span className="text-[#CCFF00] lp-glow-primary">NOT MONEY.</span>
          </motion.h1>

          <motion.p variants={fadeUp} className="max-w-2xl mx-auto text-[#aca8c2] text-xl md:text-2xl font-medium mb-4 leading-tight">
            A student-powered platform where knowledge is currency. <br />
            Swap what you know for what you need.
          </motion.p>

          <motion.div variants={fadeUp} className="text-[#ff51fa] font-mono text-sm tracking-[0.3em] uppercase mb-12 lp-glow-secondary">
            [INSERT_COIN_TO_START]
          </motion.div>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-8 justify-center">
            <Link
              href="/auth/signup"
              className="bg-[#CCFF00] text-black px-12 py-5 text-xl font-black uppercase tracking-tighter border-4 border-[#CCFF00] shadow-[4px_4px_0_#000] pixel-press"
            >
              START SWAPPING
            </Link>
            <Link
              href="/tasks"
              className="border-4 border-white text-white px-12 py-5 text-xl font-black uppercase tracking-tighter bg-white/5 hover:bg-white/10 transition-all pixel-press shadow-[4px_4px_0_#000]"
            >
              EXPLORE TASKS
            </Link>
          </motion.div>
        </motion.div>

        {/* Gamification accent */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="absolute bottom-20 right-20 hidden xl:block p-4 border-4 border-[#CCFF00] bg-[#0e0c1f] shadow-[8px_8px_0_rgba(0,0,0,0.5)]"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#CCFF00]/20 flex items-center justify-center border-2 border-[#CCFF00]">
              <span className="material-symbols-outlined text-[#CCFF00]">add_task</span>
            </div>
            <div>
              <div className="text-[10px] font-bold text-[#CCFF00] tracking-widest uppercase">TASK COMPLETED</div>
              <div className="text-sm font-bold text-white">+10 TOKENS EARNED</div>
            </div>
          </div>
        </motion.div>
      </main>

      {/* PROBLEM SECTION */}
      <section className="py-32 bg-[#15122b] relative border-y-8 border-white/5">
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-20 items-center">
          <motion.div
            className="space-y-8"
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-6xl font-black text-white uppercase leading-none">
              STUDENTS HAVE <span className="text-[#ff51fa]">SKILLS</span>.<br />BUT NO MARKET.
            </h2>
            <div className="h-2 w-32 bg-[#ff51fa]" />
            <div className="space-y-6 text-[#aca8c2] text-lg leading-relaxed">
              <p>You&apos;re stuck writing essays while an expert coder across campus is struggling with their history thesis. You both have value, but the current market forces you to pay middlemen.</p>
              <p className="font-bold text-white uppercase border-l-4 border-[#ff51fa] pl-6">Why let someone else monetize your time when you can trade it directly?</p>
            </div>
            <div className="flex items-center gap-4 text-[#ff51fa] font-bold">
              <span className="material-symbols-outlined animate-bounce">keyboard_double_arrow_down</span>
              <span className="uppercase tracking-widest text-sm">EXIT THE BROKE STUDENT CYCLE</span>
            </div>
          </motion.div>

          <motion.div
            className="relative"
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <div className="border-4 border-[#ff51fa] shadow-[4px_4px_0_#000] bg-[#0e0c1f] p-8 relative z-10">
              <div className="flex justify-between items-center mb-6">
                <span className="text-xs font-mono text-white/40 uppercase">Economic_Leakage_Alert</span>
                <span className="material-symbols-outlined text-[#ff51fa]">error</span>
              </div>
              <div className="text-5xl font-black text-white mb-4 tabular-nums">$0.00 <span className="text-lg font-normal text-white/50">Market Access</span></div>
              <p className="text-sm text-[#aca8c2] font-mono">Traditional freelance sites take 20% + fees. SkillSwap takes zero. You keep 100% of your knowledge value.</p>
            </div>
            <div className="absolute -bottom-4 -right-4 w-full h-full border-4 border-white/10 -z-10" />
          </motion.div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-32 bg-[#0e0c1f]">
        <div className="container mx-auto px-6">
          <motion.div
            className="grid md:grid-cols-3 gap-8"
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
          >
            {[
              { num: '01', title: 'POST OR FIND', desc: 'List a task you need help with, or browse requests that match your skill set.', accent: '#CCFF00', sub: 'MATCH_FOUND_UI_ACTIVE' },
              { num: '02', title: 'EARN OR SPEND', desc: 'Complete tasks to earn Skill Tokens, or spend yours to get help immediately.', accent: '#ff51fa', sub: 'LEVEL UP!', badge: true, translate: true },
              { num: '03', title: 'BUILD REPUTATION', desc: 'Every successful swap boosts your community rank and unlocks premium tiers.', accent: '#00ffff', sub: 'TRUST_SCORE: 99.8%' },
            ].map((item, i) => (
              <motion.div
                key={i}
                variants={fadeUp}
                className={`border-4 ${i === 1 ? 'border-[#ff51fa] md:-translate-y-8' : 'border-[#48455b]'} bg-[#15122b] p-10 space-y-6 shadow-[8px_8px_0_#000]`}
              >
                <div className="text-6xl font-black text-white/10 font-mono">{item.num}</div>
                <h3 className="text-2xl font-black uppercase" style={{ color: item.accent }}>{item.title}</h3>
                <p className="text-[#aca8c2]">{item.desc}</p>
                <div className="pt-4 border-t-2 border-white/5">
                  {item.badge
                    ? <span className="bg-[#ff51fa] text-black font-black text-[0.65rem] px-2 py-0.5">LEVEL UP!</span>
                    : <span className="text-[10px] font-bold text-white/40 tracking-widest uppercase">{item.sub}</span>
                  }
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-32 bg-[#15122b] border-y-8 border-white/5">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-4">
            <div>
              <h2 className="text-4xl font-black text-white uppercase mb-2">SYSTEM <span className="text-[#CCFF00]">FEATURES</span></h2>
              <p className="text-[#aca8c2]">Designed for students, optimized for trust.</p>
            </div>
            <div className="text-xs font-mono text-white/40 uppercase tracking-[0.4em]">VER_2.4.0_CORE</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: 'handshake', title: 'Smart Matching', desc: 'AI-powered suggestions based on your profile history.', color: '#CCFF00' },
              { icon: 'forum', title: 'Secure Chat', desc: 'Integrated workspace to collaborate directly.', color: '#ff51fa' },
              { icon: 'gpp_good', title: 'Token Escrow', desc: 'Tokens held safely until both parties confirm completion.', color: '#00ffff' },
              { icon: 'verified', title: 'Reputation Engine', desc: 'Robust review system ensuring high-quality exchanges.', color: '#CCFF00' },
            ].map((feat, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                className="border-4 border-[#48455b] bg-[#0e0c1f] p-8 hover:border-[#CCFF00] transition-colors group cursor-pointer"
              >
                <span className="material-symbols-outlined text-4xl mb-4 group-hover:scale-110 inline-block transition-transform" style={{ color: feat.color }}>{feat.icon}</span>
                <h4 className="font-bold uppercase mb-2 text-white">{feat.title}</h4>
                <p className="text-sm text-[#aca8c2]">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIAL */}
      <section className="py-32 bg-[#0e0c1f] relative overflow-hidden">
        <div className="absolute -right-20 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none select-none">
          <span className="text-[300px] font-black italic tracking-tighter text-[#ff51fa] leading-none">ARCADE</span>
        </div>
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white uppercase mb-12">
            IT&apos;S NOT FREELANCING.<br />
            <span className="text-[#ff51fa] lp-glow-secondary">IT&apos;S A SKILL ECONOMY.</span>
          </h2>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="max-w-2xl mx-auto border-4 border-[#48455b] bg-[#15122b] p-12 relative shadow-[8px_8px_0_#000]"
          >
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#0e0c1f] border-4 border-[#CCFF00] px-4 py-1 text-[10px] font-black text-[#CCFF00]">PLAYER_TESTIMONIAL</div>
            <p className="text-xl leading-relaxed text-[#e7e2fe] italic">&ldquo;I traded three hours of video editing for a custom Python script. No money left my wallet, but I gained a new automated workflow. This is how students win.&rdquo;</p>
            <div className="mt-8 font-bold text-white uppercase tracking-widest text-sm">— ALEX K., DESIGN MAJOR</div>
          </motion.div>
        </div>
      </section>

      {/* TOKEN STORE */}
      <section className="py-32 bg-[#15122b] border-t-8 border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <motion.div
              className="relative"
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <div className="absolute inset-0 bg-[#CCFF00]/10 blur-[100px]" />
              <div className="relative border-4 border-[#48455b] bg-[#0e0c1f] p-8 shadow-[8px_8px_0_#000]">
                <div className="space-y-4">
                  {[
                    { name: 'UI Kit Template v2', cost: '500 TOKENS' },
                    { name: 'Full JS Masterclass', cost: '1,200 TOKENS' },
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-4 border-2 border-white/5 hover:border-[#CCFF00] transition-colors cursor-pointer bg-[#15122b]">
                      <span className="font-bold text-white">{item.name}</span>
                      <span className="text-[#CCFF00] font-mono font-bold">{item.cost}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center p-4 border-2 border-white/5 bg-black/20 opacity-40">
                    <span className="font-bold text-white/60">Exclusive Mentorship</span>
                    <span className="text-white/40 font-mono font-bold">LOCKED (LVL 20)</span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="space-y-8"
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-6xl font-black text-white uppercase leading-none">
                UNLOCK THE<br /><span className="text-[#CCFF00] lp-glow-primary">TOKEN STORE</span>
              </h2>
              <p className="text-lg text-[#aca8c2] font-medium">Don&apos;t just swap skills—invest your earned tokens into high-value assets. Access curated courses, premium templates, and workshops without spending real cash.</p>
              <Link href="/store" className="bg-[#0e0c1f] border-4 border-white text-white px-8 py-4 font-black uppercase tracking-widest hover:bg-white/5 transition-all inline-flex items-center gap-3 pixel-press shadow-[4px_4px_0_#000]">
                BROWSE STORE <span className="material-symbols-outlined">shopping_cart</span>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-32 bg-[#0e0c1f] relative">
        <div className="container mx-auto px-6 text-center">
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-5xl md:text-9xl font-black text-white uppercase mb-12 tracking-tighter leading-none"
          >
            READY TO <span className="text-[#CCFF00] lp-glow-primary">SWAP?</span>
          </motion.h2>
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            viewport={{ once: true }}
            className="flex flex-col sm:flex-row gap-6 justify-center"
          >
            <Link
              href="/auth/signup"
              className="bg-[#CCFF00] text-black px-16 py-6 text-2xl font-black uppercase tracking-tighter border-4 border-[#CCFF00] shadow-[4px_4px_0_#000] pixel-press"
            >
              JOIN THE ECONOMY
            </Link>
          </motion.div>
          <div className="mt-16 flex flex-wrap items-center justify-center gap-8 text-white/30 font-mono text-[10px] tracking-widest uppercase">
            <span>NO_FEES</span>
            <span className="text-[#CCFF00]">●</span>
            <span>NO_BANKS</span>
            <span className="text-[#CCFF00]">●</span>
            <span>PURE_KNOWLEDGE</span>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full py-12 px-10 border-t-8 border-white/5 bg-[#0e0c1f] text-[10px] font-mono tracking-[0.2em] uppercase">
        <div className="container mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-[#ff51fa] font-bold flex items-center gap-4">
            <span className="flex h-3 w-3 bg-[#ff51fa] animate-pulse" />
            SYSTEM_STATUS: PEER_SYNC_ACTIVE // ©2024_SKILLSWAP_NET
          </div>
          <div className="flex gap-10">
            <Link href="#" className="text-white/40 hover:text-[#ff51fa] transition-colors">COMMUNITY_GUIDELINES</Link>
            <Link href="#" className="text-white/40 hover:text-[#ff51fa] transition-colors">SWAP_SAFETY</Link>
            <Link href="#" className="text-white/40 hover:text-[#ff51fa] transition-colors">LEGAL_NODE</Link>
          </div>
          <div className="flex gap-4">
            <div className="w-10 h-10 border-2 border-white/10 flex items-center justify-center hover:border-[#CCFF00] group cursor-pointer transition-all">
              <span className="text-white/40 group-hover:text-[#CCFF00]">𝕏</span>
            </div>
            <div className="w-10 h-10 border-2 border-white/10 flex items-center justify-center hover:border-[#CCFF00] group cursor-pointer transition-all">
              <span className="text-white/40 group-hover:text-[#CCFF00]">IG</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
