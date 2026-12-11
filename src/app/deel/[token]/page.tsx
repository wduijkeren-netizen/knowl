import { createClient } from '@/lib/supabase/server'
import { viaSharedRpc } from '@/lib/shared'

type SharedMoment = { title: string; description: string | null; category: string | null; learned_at: string; duration_minutes: number | null; photo_url: string | null }

async function loadMoment(token: string) {
  const supabase = await createClient()
  return viaSharedRpc<SharedMoment>(supabase, 'get_shared_moment', token, async () => {
    const { data } = await supabase.from('learning_moments').select('title, description, category, learned_at, duration_minutes, photo_url').eq('share_token', token).eq('is_public', true).maybeSingle()
    return data as SharedMoment | null
  })
}
import { notFound } from 'next/navigation'
import DeelView from './DeelView'

export async function generateMetadata({ params }: { params: { token: string } }) {
  const moment = await loadMoment(params.token)
  if (!moment) return { title: 'Leermoment — Knowl' }
  return {
    title: `${moment.title} — Knowl`,
    description: moment.description
      ? moment.description.slice(0, 160)
      : `Bekijk dit leermoment${moment.category ? ` over ${moment.category}` : ''} gedeeld via Knowl.`,
  }
}

export default async function DeelPage({ params }: { params: { token: string } }) {
  const moment = await loadMoment(params.token)
  if (!moment) notFound()

  return <DeelView moment={moment} />
}
