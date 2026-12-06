import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Heart, Trash2 } from 'lucide-react'
import { Particles } from './animations/Particles'
import { site } from './config/site'
import { useDraft } from './hooks/useDraft'
import { emptyDraft, letterText, maxImages, type Draft, type Photo } from './lib/letter'
import Welcome from './pages/Welcome'
import Gift from './pages/Gift'
import Letter from './pages/Letter'
import Complete from './pages/Complete'

type Step = 'welcome' | 'gift' | 'letter' | 'complete'

export default function App() {
  const { draft, setDraft, hasDraft } = useDraft()
  const [step, setStep] = useState<Step>('welcome')
  const [visited, setVisited] = useState(false)
  const [photos, setPhotos] = useState<Photo[]>([])
  const [adding, setAdding] = useState(false)
  const [photoError, setPhotoError] = useState('')
  const [deleted, setDeleted] = useState(false)
  const urls = useRef(new Set<string>())
  const loadId = useRef(0)
  const stage = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const current = urls.current
    return () => {
      current.forEach(url => URL.revokeObjectURL(url))
    }
  }, [])

  useEffect(() => {
    window.scrollTo(0, 0)
    stage.current?.querySelector<HTMLElement>('h1[tabindex="-1"]')?.focus({ preventScroll: true })
  }, [step])

  function update(patch: Partial<Draft>) {
    setDeleted(false)
    setDraft(previous => ({ ...previous, ...patch }))
  }

  async function add(files: File[]) {
    if (!files.length || adding) return
    const id = ++loadId.current
    setAdding(true)
    setPhotoError('')
    setDeleted(false)
    const available = maxImages - photos.length
    const messages = new Set<string>()
    if (files.length > available) messages.add('画像は3枚まで選べます。')
    try {
      const { loadPicture } = await import('./lib/card')
      const accepted: Photo[] = []
      for (const file of files.slice(0, available)) {
        if (file.type === 'image/svg+xml') {
          messages.add('写真画像を選んでください。')
          continue
        }
        const url = URL.createObjectURL(file)
        urls.current.add(url)
        try {
          await loadPicture(url)
          if (id !== loadId.current) return
          accepted.push({ name: file.name, url })
        } catch {
          URL.revokeObjectURL(url)
          urls.current.delete(url)
          messages.add('開けない画像がありました。JPEGやPNGの写真を選んでください。')
        }
      }
      if (id === loadId.current) setPhotos(previous => [...previous, ...accepted])
    } catch {
      messages.add('画像を読み込めませんでした。')
    } finally {
      if (id === loadId.current) {
        setAdding(false)
        setPhotoError([...messages].join(' '))
      }
    }
  }

  function remove(index: number) {
    const photo = photos[index]
    URL.revokeObjectURL(photo.url)
    urls.current.delete(photo.url)
    setPhotos(previous => previous.filter((_, item) => item !== index))
    setPhotoError('')
  }

  function clear() {
    if (!window.confirm('このブラウザにある手紙と参考画像を削除しますか？')) return
    loadId.current++
    urls.current.forEach(url => URL.revokeObjectURL(url))
    urls.current.clear()
    setPhotos([])
    setPhotoError('')
    setAdding(false)
    setDraft({ ...emptyDraft })
    setStep('welcome')
    setVisited(false)
    setDeleted(true)
  }

  const visiblePhotos = draft.surprise ? [] : photos
  return <div className={`site-shell ${step === 'complete' ? 'site-shell--done' : ''}`}>
    <Particles celebration={step === 'complete'} />
    <header className="masthead"><Heart size={17} fill="currentColor" aria-hidden="true" /><span>{site.name}</span></header>
    <main className={`stage stage--${step}`}>
      <motion.div key={step} ref={stage} initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: reduce ? 0 : .25 }}>
        {step === 'welcome' && <Welcome visited={visited} start={() => { setVisited(true); setDeleted(false); setStep('gift') }} />}
        {step === 'gift' && <Gift draft={draft} update={update} photos={photos} add={files => void add(files)} remove={remove}
          adding={adding} photoError={photoError} back={() => setStep('welcome')} next={() => setStep('letter')} />}
        {step === 'letter' && <Letter draft={draft} photos={visiblePhotos} message={value => update({ message: value })}
          back={() => setStep('gift')} finish={() => setStep('complete')} />}
        {step === 'complete' && <Complete text={letterText(draft)} photos={visiblePhotos} back={() => setStep('letter')} />}
      </motion.div>
    </main>
    <footer className="footer">
      {(hasDraft || photos.length > 0 || adding) && <button type="button" className="text-button" onClick={clear}><Trash2 size={15} />回答内容を削除する</button>}
      {deleted && <p className="delete-status" role="status">このブラウザの回答を削除しました。</p>}
      <p>{site.footer}</p>
    </footer>
  </div>
}
