import sanitizeHtml from 'sanitize-html'

/**
 * Notities worden als HTML bewaard. Voordat we die tonen, laten we alleen gewone opmaak door
 * (kopjes, vet, lijsten, tabellen, links). Scripts, event-handlers en vreemde links verdwijnen.
 */
import { NOTE_TAGS } from './noteTags.ts'

const OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: NOTE_TAGS,
  allowedAttributes: { a: ['href', 'target', 'rel'], th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
  disallowedTagsMode: 'discard',
  transformTags: {
    a: (tagName, attribs) => ({ tagName, attribs: { ...attribs, target: '_blank', rel: 'noopener noreferrer nofollow' } }),
  },
}

export function sanitizeNote(html: string | null | undefined): string {
  if (!html) return ''
  return sanitizeHtml(html, OPTIONS)
}
