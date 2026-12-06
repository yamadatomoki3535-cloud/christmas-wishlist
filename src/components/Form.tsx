import { ArrowLeft, Heart, X } from 'lucide-react'
import { Emblem } from './Art'
import type { Photo } from '../lib/letter'

export function Steps({ step, back }: { step: 1 | 2; back: () => void }) {
  return <nav className="steps" aria-label="回答の進捗">
    <button type="button" className="text-button" onClick={back}><ArrowLeft size={17} /> 戻る</button>
    <div>
      <ol><li aria-current={step === 1 ? 'step' : undefined}>プレゼント</li><li aria-current={step === 2 ? 'step' : undefined}>手紙・確認</li></ol>
      <div className="progress" role="progressbar" aria-label="回答の進捗" aria-valuemin={0} aria-valuemax={2} aria-valuenow={step}><span style={{ width: `${step * 50}%` }} /></div>
    </div>
    <Heart size={19} fill="currentColor" aria-hidden="true" />
  </nav>
}

export function FormHeading({ kind, title, prompt }: { kind: 'gift' | 'letter'; title: string; prompt: string }) {
  return <header className="form-heading"><Emblem kind={kind} /><h1 tabIndex={-1}>{title}</h1><p>{prompt}</p></header>
}

export function Thumbnails({ photos, remove }: { photos: Photo[]; remove?: (index: number) => void }) {
  if (!photos.length) return null
  return <div className="thumbs">{photos.map((photo, index) => <div className="thumb" key={photo.url}>
    <img src={photo.url} alt={`参考画像 ${index + 1}`} />
    {remove && <button type="button" aria-label={`参考画像 ${index + 1} を削除`} onClick={() => remove(index)}><X size={17} /></button>}
  </div>)}</div>
}
