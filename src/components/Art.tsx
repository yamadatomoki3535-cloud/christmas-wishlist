import { motion } from 'framer-motion'
import { Heart, Sparkles } from 'lucide-react'

const views = {
  santa: '0 0 160 170', deer: '0 0 150 158', tree: '0 0 130 160',
  gift: '0 0 110 105', snowman: '0 0 130 150',
}

export function Art({ name, className }: { name: keyof typeof views; className?: string }) {
  return <svg aria-hidden="true" viewBox={views[name]} className={className}>
    <use href={`${import.meta.env.BASE_URL}storybook.svg#${name}`} />
  </svg>
}

export function Envelope({ opened = false }: { opened?: boolean }) {
  return <div className="envelope" aria-hidden="true">
    <div className="envelope-back" />
    <motion.div className="envelope-letter" animate={{ y: opened ? '-43%' : '0%' }} transition={{ duration: .5, delay: opened ? .22 : 0 }}>
      <Heart fill="currentColor" size={18} />
    </motion.div>
    <svg className="envelope-folds" viewBox="0 0 400 245" preserveAspectRatio="none">
      <path d="M0 0 206 132 400 0v245H0z" fill="#f4beca" />
      <path d="M0 245 169 111q31-26 62 0l169 134" fill="#fbd3dc" stroke="#e9a8ba" />
    </svg>
    <motion.div className="envelope-flap" animate={{ rotateX: opened ? -180 : 0 }} transition={{ duration: .48 }}>
      <svg viewBox="0 0 400 245" preserveAspectRatio="none">
        <path d="M0 0h400L221 142q-21 16-42 0z" fill="#f8c7d1" stroke="#e9a8ba" />
      </svg>
      <span className="seal"><Heart size={24} fill="currentColor" strokeWidth={1.5} /></span>
    </motion.div>
  </div>
}

export function Postmark() {
  return <svg className="postmark" viewBox="0 0 108 54" aria-hidden="true">
    <circle cx="26" cy="27" r="23" /><circle cx="26" cy="27" r="18" strokeDasharray="2 3" />
    <path d="m26 18 2.5 6 6.5.5-5 4 1.5 6-5.5-3.3-5.5 3.3 1.5-6-5-4 6.5-.5zM50 16c11-9 15 8 27 0s16 8 27 0M50 27c11-9 15 8 27 0s16 8 27 0M50 38c11-9 15 8 27 0s16 8 27 0" />
  </svg>
}

export function Emblem({ kind }: { kind: 'gift' | 'letter' }) {
  return <div className={`emblem emblem--${kind}`} aria-hidden="true">
    {kind === 'gift' ? <Art name="gift" /> : <Envelope />}
    <Sparkles size={22} className="emblem-stars" />
  </div>
}
