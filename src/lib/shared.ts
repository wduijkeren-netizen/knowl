import type { SupabaseClient } from '@supabase/supabase-js'

/**
 * Gedeelde items halen we op via een databasefunctie die alleen werkt met de geheime deellink.
 * Bestaat die functie (nog) niet, dan valt dit terug op de oude manier van ophalen.
 */
export async function viaSharedRpc<T>(supabase: SupabaseClient, fn: string, token: string, fallback: () => Promise<T | null>): Promise<T | null> {
  const { data, error } = await supabase.rpc(fn, { p_token: token })
  if (!error) return (data as T | null) ?? null
  if (error.code === 'PGRST202' || /function|schema cache/i.test(error.message)) return fallback()
  return null
}
