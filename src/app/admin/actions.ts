'use server'

import { cookies, headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ADMIN_EMAIL } from '@/lib/admin'
import { ADMIN_COOKIE, ADMIN_TTL_SECONDS, codeMatches, makeAdminToken } from '@/lib/adminAuth'

export type UnlockState = { error: string | null }

export async function unlockAdmin(_prev: UnlockState, formData: FormData): Promise<UnlockState> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || user.email !== ADMIN_EMAIL) redirect('/')

  const origin = headers().get('origin')
  const host = headers().get('host')
  if (origin && host && new URL(origin).host !== host) return { error: 'Deze aanvraag is geweigerd.' }

  const secret = process.env.ADMIN_CODE ?? ''
  const code = String(formData.get('code') ?? '')
  if (!codeMatches(code, secret)) {
    await new Promise(r => setTimeout(r, 1200))
    return { error: 'Deze code klopt niet.' }
  }

  cookies().set(ADMIN_COOKIE, makeAdminToken(user.id, secret), {
    httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/admin', maxAge: ADMIN_TTL_SECONDS,
  })
  redirect('/admin')
}

export async function lockAdmin() {
  cookies().set(ADMIN_COOKIE, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'strict', path: '/admin', maxAge: 0 })
  redirect('/admin')
}
