import { useEffect, useState } from 'react'
import { emptyDraft, restoreDraft } from '../lib/letter'

export const draftKey = 'riri.christmas-wishlist.draft.v1'

export function useDraft() {
  const [draft, setDraft] = useState(() => {
    try { return restoreDraft(localStorage.getItem(draftKey)) }
    catch { return { ...emptyDraft } }
  })
  const hasDraft = Object.values(draft).some(Boolean)

  useEffect(() => {
    try {
      if (hasDraft) localStorage.setItem(draftKey, JSON.stringify(draft))
      else localStorage.removeItem(draftKey)
    } catch {
      // Input still remains available in memory when local storage is restricted.
    }
  }, [draft, hasDraft])

  return { draft, setDraft, hasDraft }
}
