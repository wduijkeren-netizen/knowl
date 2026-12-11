import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LidWordenForm from '@/components/LidWordenForm'

type JoinedSet = { id: string; title: string; vak: string | null }

export default async function LidWordenPage({ params }: { params: { token: string } }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // De databasefunctie controleert de uitnodigingscode en maakt je (als je ingelogd bent) lid.
  const { data, error } = await supabase.rpc('join_flashcard_set', { p_token: params.token })
  let set = (data as JoinedSet | null) ?? null

  if (error) {
    // Oude manier, voor zolang de databasefunctie nog niet bestaat.
    const { data: old } = await supabase.from('flashcard_sets').select('id, title, vak').eq('edit_token', params.token).maybeSingle()
    set = old as JoinedSet | null
    if (set && user) {
      const { data: existing } = await supabase.from('flashcard_set_members').select('id').eq('set_id', set.id).eq('user_id', user.id).maybeSingle()
      if (!existing) await supabase.from('flashcard_set_members').insert({ set_id: set.id, user_id: user.id })
    }
  }

  if (!set) redirect('/flashcards')
  if (user) redirect(`/flashcards/${set.id}`)

  // Niet ingelogd: uitleg tonen en doorsturen naar login
  return <LidWordenForm set={set} token={params.token} />
}
