import type { PDFUploadResponse } from './pdf'

const LIMIT = 11500 // the backend accepts up to 12000 characters
const STOP = new Set('the and for are was what which who how why does did this that with from about explain tell give page document book please can you'.split(' '))

// Keeps Tamil vowel signs (\p{M}) so Tamil words are not split apart
const words = (text: string): string[] => text.toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) ?? []

export function buildPassage(pages: PDFUploadResponse['pages'], question: string, openPage: number) {
  const chunks = pages.flatMap(({ page, text }) =>
    (text.trim().match(/[\s\S]{1,1500}/g) ?? []).map(part => ({ page, part })))
  const terms = [...new Set(words(question))].filter(w => !STOP.has(w))
  const scored = chunks.map((chunk, i) => {
    const found = new Set(words(chunk.part))
    return { i, score: terms.filter(t => found.has(t)).length }
  })
  let order = scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score).map(s => s.i)

  // No keyword match (summaries, or a question in another language):
  // take the open page, then a spread across the whole document
  if (order.length === 0) {
    const step = Math.max(1, Math.ceil(chunks.length / 7))
    order = [
      ...chunks.flatMap((c, i) => (c.page === openPage ? [i] : [])),
      ...chunks.flatMap((_, i) => (i % step === 0 ? [i] : [])),
    ]
  }

  const picked: number[] = []
  let size = 0
  for (const i of new Set(order)) {
    const length = chunks[i].part.length + 20
    if (size + length > LIMIT) break
    picked.push(i)
    size += length
  }
  return picked.sort((a, b) => a - b).map(i => `[Page ${chunks[i].page}]\n${chunks[i].part}`).join('\n\n')
}
