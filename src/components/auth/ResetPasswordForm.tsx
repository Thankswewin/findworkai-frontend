'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function ResetPasswordForm() {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setError('')
    if (password !== confirmation) {
      setError('Your passwords do not match.')
      return
    }
    setPending(true)
    try {
      const supabase = createClient()
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        setError('This reset link has expired. Request a new link to continue.')
        return
      }
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }
      setPassword('')
      setConfirmation('')
      setSaved(true)
    } catch {
      setError('We could not update your password. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-slate-50 p-5">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8">
        <Link href="/" className="font-semibold text-blue-600">FindWorkAI</Link>
        <h1 className="mb-6 mt-6 text-2xl font-semibold">Choose a new password</h1>
        {saved ? <div role="status">
          <p>Your password has been updated.</p>
          <Link href="/dashboard" className="mt-5 inline-block text-blue-700 underline">Continue to your account</Link>
        </div> : <form onSubmit={submit} className="space-y-5">
          {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={event => setPassword(event.target.value)} disabled={pending} />
            <p className="text-sm text-slate-500">Use at least 8 characters.</p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirm new password</Label>
            <Input id="confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmation} onChange={event => setConfirmation(event.target.value)} disabled={pending} />
          </div>
          <Button className="w-full" disabled={pending}>{pending ? 'Updating…' : 'Update password'}</Button>
          <Link href="/forgot-password" className="block text-sm text-blue-700 underline">Request a new reset link</Link>
        </form>}
      </div>
    </main>
  )
}
