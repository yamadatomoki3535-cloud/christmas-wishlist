import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Copy, Download, ImageDown, LoaderCircle, MessageCircle } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { Envelope } from '../components/Art'
import { site } from '../config/site'
import { lineShareUrl, type Photo } from '../lib/letter'

function Flight() {
  return <svg className="flight-art" viewBox="0 0 200 138" aria-hidden="true">
    <path d="m89 105-28 13m39-12-24 22m45-20 22 15m-9-23 26 9" fill="none" stroke="#a77671" strokeWidth="7" strokeLinecap="round" />
    <path d="M69 94q-21 2-28-8 4 15 26 17" fill="#e5b29a" />
    <path d="M67 92q25-20 68-4l13-20 18 8-16 31q-26 21-72 5-11-5-11-20" fill="#d8a08b" stroke="#aa7468" strokeWidth="2" />
    <path d="M80 88q17-8 37 0l-4 17q-20 6-33-3z" fill="#8ab5a0" />
    <path d="M140 67q-11-12-10-20 12-2 18 15m10 2q19-14 15 2" fill="#e7a594" stroke="#ac7469" strokeWidth="2" />
    <path d="M146 61q-12-9-11-22m4 12-9-6m25 14q13-8 14-20m-5 10 11-5" fill="none" stroke="#8e625f" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M144 65q16-13 32 3 12 5 11 12-4 9-21 10-19 0-25-14-2-8 3-11" fill="#e5b39c" stroke="#ac7469" strokeWidth="2" />
    <circle cx="185" cy="78" r="6" fill="#d95365" />
    <path d="M158 72q3-4 7 0" fill="none" stroke="#784b57" strokeWidth="2" strokeLinecap="round" />
    <use href={`${import.meta.env.BASE_URL}storybook.svg#santa`} x="57" y="9" width="83" height="88" />
  </svg>
}

function Delivery() {
  const reduce = useReducedMotion()
  return <div className="delivery" aria-hidden="true">
    <span className="night-stars">✦ · ✧     ·  ✧</span>
    <motion.div className="flying-santa" animate={reduce ? undefined : { x: [-14, 12, -14], y: [5, -7, 5] }} transition={{ duration: 5, repeat: Infinity }}>
      <Flight />
    </motion.div>
    <motion.div className="delivery-envelope" animate={reduce ? undefined : {
      y: [0, 0, -25, -45], x: [0, 0, 42, 83], rotate: [0, 0, -10, -15], opacity: [1, 1, 1, 0], scale: [1, 1, .8, .35],
    }} transition={{ duration: 2.25, times: [0, .48, .74, 1] }}>
      <div className="delivery-slip" /><Envelope />
    </motion.div>
  </div>
}

async function copyText(text: string, field: HTMLTextAreaElement | null) {
  try {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Some in-app browsers restrict Clipboard API access.
  }
  field?.focus()
  field?.select()
  field?.setSelectionRange(0, text.length)
  try { return document.execCommand('copy') } catch { return false }
}

export default function Complete({ text, photos, back }: { text: string; photos: Photo[]; back: () => void }) {
  const [feedback, setFeedback] = useState('')
  const [exporting, setExporting] = useState(false)
  const [card, setCard] = useState('')
  const preview = useRef<HTMLTextAreaElement>(null)
  const cardUrl = useRef('')
  const mounted = useRef(true)

  useEffect(() => () => {
    mounted.current = false
    if (cardUrl.current) URL.revokeObjectURL(cardUrl.current)
  }, [])

  async function makeCard() {
    setFeedback('')
    setExporting(true)
    try {
      const { renderCard } = await import('../lib/card')
      const png = await renderCard(text, photos)
      if (!mounted.current) return
      cardUrl.current = URL.createObjectURL(png)
      setCard(cardUrl.current)
      setFeedback('画像ができました。下のボタンから保存できます。')
    } catch {
      if (mounted.current) setFeedback('画像を作成できませんでした。ブラウザを切り替えるか、手紙の内容をコピーしてください。')
    } finally {
      if (mounted.current) setExporting(false)
    }
  }

  return <section className="paper complete">
    <Delivery />
    <h1 tabIndex={-1}>{site.copy.doneTitle}</h1>
    <p>{site.copy.donePrompt}</p>
    <p className="script">{site.copy.doneGreeting}</p>
    <div className="share-actions">
      <a className="primary line-button" href={lineShareUrl(text)} referrerPolicy="no-referrer"><MessageCircle size={19} />LINEで手紙を送る</a>
      <button type="button" className="secondary" onClick={async () => setFeedback(await copyText(text, preview.current)
        ? '手紙をコピーしました。' : '自動でコピーできない場合は、下の手紙を選択してコピーしてください。')}>
        <Copy size={17} />手紙の内容をコピーする
      </button>
      {card ? <a className="secondary" href={card} download="riri-christmas-letter.png"><Download size={17} />手紙を画像として保存する</a>
        : <button type="button" className="secondary" disabled={exporting} onClick={() => void makeCard()}>
          {exporting ? <LoaderCircle size={17} className="spinner" /> : <ImageDown size={17} />}{exporting ? '画像を作っています…' : '手紙を画像として保存する'}
        </button>}
    </div>
    <p className="share-note">LINEで送り先を選んで送信してください。参考画像はテキストには添付されないので、画像を別に送ってね。</p>
    {feedback && <p className="feedback" role="status"><Check size={16} />{feedback}</p>}
    {card && <div className="card-preview">
      <img src={card} alt="手紙のテキストと参考画像をまとめたクリスマスカード" />
      <p className="field-note">ダウンロードできない場合は、画像を長押しして保存してください。</p>
    </div>}
    <label className="field share-text"><span>共有する手紙</span><textarea ref={preview} value={text} readOnly rows={6} /></label>
    <button className="text-button" type="button" onClick={back}><ArrowLeft size={17} /> 手紙の確認に戻る</button>
  </section>
}
