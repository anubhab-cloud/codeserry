export function readSessionDraft(id: string, fallback = '') {
  try { return sessionStorage.getItem(`codyssey.draft.${id}`)?.slice(0, 4096) ?? fallback }
  catch { return fallback }
}

export function saveSessionDraft(id: string, value: string) {
  try { sessionStorage.setItem(`codyssey.draft.${id}`, value.slice(0, 4096)) }
  catch { /* The open workspace still retains the draft. */ }
}
