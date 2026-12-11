import { createClient } from '@/lib/supabase/server'
import { viaSharedRpc } from '@/lib/shared'

type SharedSet = { id: string; title: string; vak: string | null; cards: { id: string; front: string; back: string }[] }

async function loadSet(token: string) {
  const supabase = await createClient()
  return viaSharedRpc<SharedSet>(supabase, 'get_shared_flashcards', token, async () => {
    const { data: set } = await supabase.from('flashcard_sets').select('id, title, vak').eq('share_token', token).eq('is_public', true).maybeSingle()
    if (!set) return null
    const { data: cards } = await supabase.from('flashcards').select('id, front, back').eq('set_id', set.id).order('created_at')
    return { ...set, cards: cards ?? [] } as SharedSet
  })
}
import FlashcardStudeer from '@/components/FlashcardStudeer'
import { notFound } from 'next/navigation'

export async function generateMetadata({ params }: { params: { token: string } }) {
  const set = await loadSet(params.token)
  if (!set) return { title: 'Flashcards — Knowl' }
  return {
    title: `${set.title} — Flashcards | Knowl`,
    description: `Oefen met deze flashcard-set${set.vak ? ` over ${set.vak}` : ''}. Gratis studeren via Knowl.`,
  }
}

export default async function DeelPage({ params }: { params: { token: string } }) {
  const set = await loadSet(params.token)
  if (!set) notFound()

  return <FlashcardStudeer set={{ id: set.id, title: set.title, vak: set.vak }} cards={set.cards ?? []} srMap={{}} />
}
