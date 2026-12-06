import { Pencil, Send } from 'lucide-react'
import { FormHeading, Steps, Thumbnails } from '../components/Form'
import { site } from '../config/site'
import { giftEntries, messageLimit, type Draft, type Photo } from '../lib/letter'

export default function Letter({ draft, photos, message, back, finish }: {
  draft: Draft; photos: Photo[]; message: (value: string) => void; back: () => void; finish: () => void
}) {
  const entries = giftEntries(draft)
  return <section className="form-stage">
    <Steps step={2} back={back} />
    <form className="paper letter-form" onSubmit={event => { event.preventDefault(); finish() }}>
      <FormHeading kind="letter" title={`${site.recipient}からサンタさんへ 💌`} prompt={site.copy.letterPrompt} />
      <label className="field"><span>サンタさんへのメッセージ</span><textarea className="letter-paper" rows={5}
        maxLength={messageLimit} value={draft.message} onChange={event => message(event.target.value)} placeholder="サンタさんへ（任意）" /></label>
      <section className="review" aria-label="プレゼントの回答内容">
        <div className="review-head"><h2>プレゼントの確認</h2><button type="button" className="text-button" onClick={back}><Pencil size={16} /> 修正する</button></div>
        {entries.length ? <dl className="summary">{entries.map(({ label, value }) => <div key={label}><dt>{label}</dt>{value && <dd>{value}</dd>}</div>)}</dl>
          : <p className="field-note">プレゼントの詳細は入力されていません。</p>}
        <Thumbnails photos={photos} />
      </section>
      <button type="submit" className="primary">{site.copy.finish}<Send size={18} /></button>
    </form>
  </section>
}
