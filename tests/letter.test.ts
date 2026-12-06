import assert from 'node:assert/strict'
import { test } from 'node:test'
import { emptyDraft, letterText, lineShareUrl, restoreDraft, timeRemaining, validProductUrl } from '../src/lib/letter.ts'

test('formats the letter for LINE and omits unfilled fields', () => {
  const draft = { ...emptyDraft, product: ' ふわふわのマフラー ', url: 'https://example.com/gift?a=1&b=2', message: 'ありがとう 🎅' }
  const formatted = letterText(draft)
  assert.equal(formatted, [
    "🎄 Riri's Christmas Wishlist 🎄",
    '💌 りりちゃんからサンタさんへ',
    '🎁 欲しいプレゼント\n商品名：ふわふわのマフラー\n商品URL：https://example.com/gift?a=1&b=2',
    '💗 サンタさんへのメッセージ\nありがとう 🎅',
    'Merry Christmas ♡',
  ].join('\n\n'))
  const url = new URL(lineShareUrl(formatted))
  assert.equal(url.origin + url.pathname, 'https://line.me/R/share')
  assert.equal(url.searchParams.get('text'), formatted)
  assert.equal(url.searchParams.size, 1)
  assert.doesNotThrow(() => lineShareUrl('\ud800'))
})

test('surprise omits gift details and an empty optional message', () => {
  const result = letterText({ ...emptyDraft, surprise: true, product: 'バッグ', message: ' ' })
  assert.ok(result.includes('🎁 欲しいプレゼント\nサンタさんにおまかせ♡'))
  assert.ok(!result.includes('バッグ'))
  assert.ok(!result.includes('💗'))
})

test('draft restoration handles invalid data and preserves valid text', () => {
  assert.deepEqual(restoreDraft('{'), emptyDraft)
  assert.deepEqual(restoreDraft(null), emptyDraft)
  assert.deepEqual(restoreDraft(JSON.stringify({ product: 'マフラー', brand: 5, surprise: true })), {
    ...emptyDraft, product: 'マフラー', surprise: true,
  })
  assert.equal(restoreDraft(JSON.stringify({ message: 'a'.repeat(1801) })).message.length, 1800)
})

test('product links accept only HTTP(S) and the countdown uses JST', () => {
  assert.equal(validProductUrl('https://example.com/item'), true)
  assert.equal(validProductUrl('javascript:alert(1)'), false)
  assert.equal(validProductUrl('https://user:password@example.com'), false)
  const target = Date.parse('2026-12-25T00:00:00+09:00')
  assert.equal(new Date(target).toISOString(), '2026-12-24T15:00:00.000Z')
  assert.deepEqual(timeRemaining(target - 90_061_000, target), [1, 1, 1, 1])
  assert.deepEqual(timeRemaining(target, target), [0, 0, 0, 0])
})
