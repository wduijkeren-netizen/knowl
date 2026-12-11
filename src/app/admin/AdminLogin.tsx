'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { Lock } from 'lucide-react'
import { unlockAdmin, type UnlockState } from './actions'

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button disabled={pending} className="w-full bg-indigo-600 text-white text-sm font-semibold rounded-xl px-4 py-2.5 hover:bg-indigo-700 disabled:opacity-60">
      {pending ? 'Controleren…' : 'Ontgrendelen'}
    </button>
  )
}

export default function AdminLogin({ configured }: { configured: boolean }) {
  const [state, action] = useFormState<UnlockState, FormData>(unlockAdmin, { error: null })
  return (
    <div className="min-h-screen bg-[#f8f7ff] flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-white rounded-2xl border border-indigo-100 shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-4 flex items-center gap-3">
          <span className="w-9 h-9 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center"><Lock className="w-4 h-4 text-white" strokeWidth={2} /></span>
          <div>
            <h1 className="text-base font-semibold text-white">Beheer</h1>
            <p className="text-sm text-white/85">Vul de beheercode in</p>
          </div>
        </div>
        {configured ? (
          <form action={action} className="p-5 space-y-3">
            <label className="block text-xs font-medium text-slate-700">Beheercode
              <input name="code" type="password" autoComplete="current-password" required autoFocus
                className="mt-1 w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400" />
            </label>
            {state.error && <p className="text-sm text-red-700" role="alert">{state.error}</p>}
            <Submit />
          </form>
        ) : (
          <p className="p-5 text-sm text-slate-700">De beheercode is nog niet ingesteld. Voeg op Vercel de instelling <code className="font-mono text-xs bg-slate-100 rounded px-1">ADMIN_CODE</code> toe (minstens 8 tekens) en zet de site opnieuw online.</p>
        )}
      </div>
    </div>
  )
}
