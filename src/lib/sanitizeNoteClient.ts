import DOMPurify from 'dompurify'
import { NOTE_TAGS } from './noteTags'

/** Dezelfde regels als sanitizeNote, maar dan in de browser (voor de editor en plakken). */
export function sanitizeNoteClient(html: string | null | undefined): string {
  if (!html) return ''
  const clean = DOMPurify.sanitize(html, {
    ALLOWED_TAGS: NOTE_TAGS,
    ALLOWED_ATTR: ['href', 'target', 'rel', 'colspan', 'rowspan'],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:)/i,
  })
  const doc = new DOMParser().parseFromString(clean, 'text/html')
  doc.querySelectorAll('a').forEach(a => { a.setAttribute('target', '_blank'); a.setAttribute('rel', 'noopener noreferrer nofollow') })
  return doc.body.innerHTML
}
