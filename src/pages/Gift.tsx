import { useState } from 'react'
import { ArrowRight, Camera, Heart } from 'lucide-react'
import { FormHeading, Steps, Thumbnails } from '../components/Form'
import { site } from '../config/site'
import { giftFields, maxImages, validProductUrl, type Draft, type Photo } from '../lib/letter'

export default function Gift({ draft, update, photos, add, remove, adding, photoError, back, next }: {
  draft: Draft; update: (patch: Partial<Draft>) => void; photos: Photo[]; add: (files: File[]) => void
  remove: (index: number) => void; adding: boolean; photoError: string; back: () => void; next: () => void
}) {
  const [error, setError] = useState('')
  return <section className="form-stage">
    <Steps step={1} back={back} />
    <form className="paper gift-form" noValidate onSubmit={event => {
      event.preventDefault()
      if (adding) return
      if (!draft.surprise && draft.url.trim() && !validProductUrl(draft.url)) {
        setError('商品URLは https:// または http:// から始まる形式で入力してください。')
        document.getElementById('gift-url')?.focus()
        return
      }
      next()
    }}>
      <FormHeading kind="gift" title={site.copy.giftTitle} prompt={site.copy.giftPrompt} />
      <label className="surprise">
        <Heart size={21} fill="currentColor" aria-hidden="true" /><span>サンタさんにおまかせ♡</span>
        <input type="checkbox" checked={draft.surprise} onChange={event => update({ surprise: event.target.checked })} />
      </label>
      {!draft.surprise && <>
        <p className="field-note">わかるところだけで大丈夫。すべて任意です。</p>
        <div className="gift-fields">{giftFields.filter(field => field.key !== 'notes').map(({ key, label, max, placeholder }) =>
          <label className="field" key={key} htmlFor={`gift-${key}`}><span>{label}</span>
            <input id={`gift-${key}`} type={key === 'url' ? 'url' : 'text'} maxLength={max} placeholder={placeholder} value={draft[key]}
              onChange={event => { update({ [key]: event.target.value }); if (key === 'url') setError('') }} />
          </label>,
        )}</div>
        {error && <p className="error" role="alert">{error}</p>}
        <div className="photo-field">
          <label htmlFor="photos"><Camera size={20} /> 参考画像 <small>（{photos.length} / {maxImages}枚）</small></label>
          <input id="photos" type="file" accept="image/*" multiple disabled={adding || photos.length >= maxImages} onChange={event => {
            const files = Array.from(event.currentTarget.files ?? [])
            event.currentTarget.value = ''
            add(files)
          }} />
          <p className="field-note">最大3枚。ページを再読み込みすると、画像の選択は解除されます。</p>
          {adding && <p className="field-note" role="status">画像を読み込んでいます…</p>}
          {photoError && <p className="error" role="alert">{photoError}</p>}
          <Thumbnails photos={photos} remove={remove} />
        </div>
        <label className="field"><span>その他の要望</span><textarea rows={3} maxLength={1200} value={draft.notes}
          placeholder="具体的な商品が決まっていなくても、自由に書いてね。" onChange={event => update({ notes: event.target.value })} /></label>
      </>}
      <button className="primary" type="submit" disabled={adding}>次へ進む ♡<ArrowRight size={18} /></button>
    </form>
  </section>
}
