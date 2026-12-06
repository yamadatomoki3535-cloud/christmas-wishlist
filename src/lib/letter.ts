import { site } from '../config/site.ts'

export const maxImages = 3
export const giftFields = [
  { key: 'product', label: '欲しいもの・商品名', share: '商品名', max: 180, placeholder: '例　ずっと気になっていたバッグ' },
  { key: 'brand', label: 'ブランド名', share: 'ブランド', max: 100, placeholder: 'ブランドやお店の名前' },
  { key: 'color', label: '欲しい色', share: '色', max: 80, placeholder: '例　アイボリー' },
  { key: 'size', label: 'サイズ', share: 'サイズ', max: 80, placeholder: '例　Mサイズ' },
  { key: 'url', label: '商品URL', share: '商品URL', max: 1500, placeholder: 'https://…' },
  { key: 'notes', label: 'その他の要望', share: 'その他の要望', max: 1200, placeholder: '具体的な商品が決まっていなくても、自由に書いてね。' },
] as const
export type GiftKey = typeof giftFields[number]['key']
export type Draft = Record<GiftKey, string> & { surprise: boolean; message: string }
export type Photo = { url: string; name: string }
export const messageLimit = 1800
export const emptyDraft: Draft = { product: '', brand: '', color: '', size: '', url: '', notes: '', message: '', surprise: false }

export function restoreDraft(json: string | null): Draft {
  const result = { ...emptyDraft }
  if (!json) return result
  try {
    const value: unknown = JSON.parse(json)
    if (!value || typeof value !== 'object' || Array.isArray(value)) return result
    const saved = value as Partial<Draft>
    for (const { key, max } of giftFields) {
      if (typeof saved[key] === 'string') result[key] = saved[key].slice(0, max)
    }
    if (typeof saved.message === 'string') result.message = saved.message.slice(0, messageLimit)
    result.surprise = saved.surprise === true
  } catch {
    // A stale draft can contain invalid JSON.
  }
  return result
}

export function giftEntries(draft: Draft) {
  return draft.surprise
    ? [{ label: 'サンタさんにおまかせ♡', value: '' }]
    : giftFields.flatMap(({ key, share }) => {
      const value = draft[key].trim()
      return value ? [{ label: share, value }] : []
    })
}

export function letterText(draft: Draft) {
  const sections = [`🎄 ${site.name} 🎄`, `💌 ${site.recipient}からサンタさんへ`]
  const gifts = giftEntries(draft)
  if (gifts.length) sections.push(['🎁 欲しいプレゼント', ...gifts.map(({ label, value }) => value ? `${label}：${value}` : label)].join('\n'))
  if (draft.message.trim()) sections.push(`💗 サンタさんへのメッセージ\n${draft.message.trim()}`)
  sections.push(site.copy.greeting)
  return sections.join('\n\n')
}

export function lineShareUrl(text: string) {
  // A character limit can split a surrogate pair. Replace it before URL encoding.
  return `https://line.me/R/share?text=${encodeURIComponent(new TextDecoder().decode(new TextEncoder().encode(text)))}`
}

export function validProductUrl(value: string) {
  try {
    const url = new URL(value.trim())
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
  } catch {
    return false
  }
}

export function timeRemaining(now: number, target: number) {
  const seconds = Math.max(0, Math.ceil((target - now) / 1000))
  return [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
}
