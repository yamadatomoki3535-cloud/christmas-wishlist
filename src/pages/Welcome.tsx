import { useEffect, useState } from 'react'
import { ArrowRight, Heart, Sparkles } from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Art, Envelope, Postmark } from '../components/Art'
import { site } from '../config/site'
import { timeRemaining } from '../lib/letter'

const deadline = Date.parse(site.christmas)

function Countdown() {
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    if (Date.now() >= deadline) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      if (current >= deadline) window.clearInterval(timer)
    }, 250)
    return () => window.clearInterval(timer)
  }, [])
  if (now >= deadline) return <p className="christmas-today">Merry Christmas!</p>
  return <div className="countdown" aria-label="クリスマスまでのカウントダウン">
    {timeRemaining(now, deadline).map((value, index) => <div key={index}>
      <strong>{String(value).padStart(2, '0')}</strong><span>{['日', '時間', '分', '秒'][index]}</span>
    </div>)}
  </div>
}

export default function Welcome({ start, visited }: { start: () => void; visited: boolean }) {
  const [open, setOpen] = useState(visited)
  const [opening, setOpening] = useState(false)
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!opening) return
    const timer = window.setTimeout(() => setOpen(true), reduce ? 0 : 720)
    return () => window.clearTimeout(timer)
  }, [opening, reduce])

  return <section className="welcome" aria-label={site.name}>
    <div className="scenery" aria-hidden="true">
      <Art name="tree" className="scene-tree" /><Art name="deer" className="scene-deer" />
      <Art name="snowman" className="scene-snowman" /><Art name="gift" className="scene-gift" />
      <Sparkles className="stars-left" /><Sparkles className="stars-right" />
    </div>
    <AnimatePresence mode="wait" initial={false}>
      {!open ? <motion.div key="envelope" className="welcome-content" exit={{ opacity: 0 }} transition={{ duration: reduce ? 0 : .18 }}>
        <div className="from-santa"><span /><Heart size={12} fill="currentColor" /> サンタさんからのお手紙 <span /></div>
        <h1>{site.recipient}へ<span>♡</span></h1>
        <button type="button" className="envelope-button" onClick={() => setOpening(true)} disabled={opening} aria-label={`${site.recipient}への封筒を開ける`}>
          <Envelope opened={opening} /><Postmark />
          <span className="envelope-address">{site.recipient}へ♡</span>
          <span className="envelope-stamp"><Art name="santa" /></span>
        </button>
        <p className="envelope-hint"><Sparkles size={16} /> タップして封筒を開けてね</p>
      </motion.div> : <motion.div key="card" className="welcome-content paper christmas-card"
        initial={{ opacity: 0, y: reduce ? 0 : 23 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduce ? 0 : .4 }}>
        <Art name="santa" className="card-santa" />
        <p className="script">{site.copy.greeting}</p>
        <h1 tabIndex={-1} ref={heading => heading?.focus({ preventScroll: true })}>{site.recipient}へ</h1>
        <p className="welcome-question">{site.copy.question}</p>
        <p className="welcome-invitation">{site.copy.invitation}</p>
        <Countdown />
        <button className="primary" onClick={start}>{site.copy.start}<ArrowRight size={18} /></button>
      </motion.div>}
    </AnimatePresence>
  </section>
}
