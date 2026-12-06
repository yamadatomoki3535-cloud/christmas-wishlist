import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'

const base = '/christmas-wishlist/'
const draftKey = 'riri.christmas-wishlist.draft.v1'
const picture = {
  name: 'gift.png', mimeType: 'image/png',
  buffer: Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAFElEQVR4nGO8mdzAgA0wYRUdtBIAXtgBzDPXnvAAAAAASUVORK5CYII=', 'base64'),
}

async function openLetter(page: Page) {
  await page.getByRole('button', { name: 'りりちゃんへの封筒を開ける' }).click()
  await expect(page.getByText('今年のクリスマスは何が欲しい？')).toBeVisible()
  await page.getByRole('button', { name: /サンタさんに手紙を書く/ }).click()
  await expect(page.getByRole('heading', { name: /一番欲しいプレゼント/ })).toBeVisible()
}

test('published subpath, photo selection, review, LINE text, and downloadable PNG', async ({ page }) => {
  const failed: string[] = []
  page.on('response', response => { if (response.status() >= 400) failed.push(response.url()) })
  await page.goto(base)
  const symbol = page.locator('.envelope-stamp use')
  await expect(symbol).toHaveAttribute('href', `${base}storybook.svg#santa`)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
  await openLetter(page)
  await page.getByLabel('欲しいもの・商品名').fill('ふわふわのマフラー')
  await page.getByLabel('商品URL').fill('https://example.com/item?color=pink&size=m')
  await page.locator('#photos').setInputFiles(Array.from({ length: 4 }, (_, index) => ({ ...picture, name: `gift-${index}.png` })))
  await expect(page.getByRole('alert')).toHaveText('画像は3枚まで選べます。')
  await expect(page.locator('.thumb img')).toHaveCount(3)
  await page.getByRole('button', { name: '参考画像 1 を削除' }).click()
  await expect(page.locator('.thumb img')).toHaveCount(2)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  await page.getByRole('button', { name: '次へ進む ♡' }).click()
  await page.getByLabel('サンタさんへのメッセージ').fill('いつもありがとう🎄')
  await page.getByRole('button', { name: '修正する' }).click()
  await expect(page.getByLabel('欲しいもの・商品名')).toHaveValue('ふわふわのマフラー')
  await expect(page.locator('.thumb img')).toHaveCount(2)
  await page.getByRole('button', { name: '次へ進む ♡' }).click()
  await expect(page.getByLabel('サンタさんへのメッセージ')).toHaveValue('いつもありがとう🎄')
  await page.getByRole('button', { name: /サンタさんに手紙を届ける/ }).click()
  await expect(page.getByRole('heading', { name: 'りりちゃんの手紙が完成しました！' })).toBeVisible()
  await expect(page.getByText('送信済み', { exact: false })).toHaveCount(0)
  const href = await page.getByRole('link', { name: 'LINEで手紙を送る' }).getAttribute('href')
  const url = new URL(href!)
  expect(url.hostname).toBe('line.me')
  expect(url.searchParams.get('text')).toBe(await page.getByLabel('共有する手紙').inputValue())
  expect(url.searchParams.get('text')).toContain('いつもありがとう🎄')
  await page.getByRole('button', { name: '手紙を画像として保存する' }).click()
  const preview = page.getByAltText('手紙のテキストと参考画像をまとめたクリスマスカード')
  await expect(preview).toBeVisible()
  expect(await preview.evaluate((image: HTMLImageElement) => image.decode().then(() => image.naturalHeight))).toBeGreaterThan(800)
  const download = page.waitForEvent('download')
  await page.getByRole('link', { name: '手紙を画像として保存する' }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('riri-christmas-letter.png')
  expect((await readFile((await file.path())!)).subarray(1, 4).toString()).toBe('PNG')
  expect(failed).toEqual([])
})

test('reload restores drafts, surprise skips gift fields, copy and delete work', async ({ page, browserName }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', { value: {
      writeText: async (value: string) => sessionStorage.setItem('clipboard-test', value),
    } })
  })
  await page.goto(base)
  await openLetter(page)
  await page.getByLabel('欲しいもの・商品名').fill('バッグ')
  await page.locator('#photos').setInputFiles(picture)
  await expect(page.locator('.thumb img')).toHaveCount(1)
  await page.reload()
  await openLetter(page)
  await expect(page.getByLabel('欲しいもの・商品名')).toHaveValue('バッグ')
  await expect(page.locator('.thumb img')).toHaveCount(0)
  await page.getByRole('checkbox', { name: 'サンタさんにおまかせ♡' }).check()
  await expect(page.getByLabel('欲しいもの・商品名')).toHaveCount(0)
  await page.getByRole('button', { name: '次へ進む ♡' }).click()
  await page.getByRole('button', { name: /サンタさんに手紙を届ける/ }).click()
  await page.getByRole('button', { name: '手紙の内容をコピーする' }).click()
  await expect(page.getByText('手紙をコピーしました。')).toBeVisible()
  const copied = await page.evaluate(() => sessionStorage.getItem('clipboard-test'))
  expect(copied).toContain('サンタさんにおまかせ♡')
  expect(copied).not.toContain('バッグ')
  page.once('dialog', dialog => dialog.accept())
  await page.getByRole('button', { name: '回答内容を削除する' }).click()
  await expect(page.getByText('このブラウザの回答を削除しました。')).toBeVisible()
  await expect.poll(() => page.evaluate(key => localStorage.getItem(key), draftKey)).toBeNull()
  // The platform name also identifies each test in combined reports.
  expect(['chromium', 'webkit']).toContain(browserName)
})
