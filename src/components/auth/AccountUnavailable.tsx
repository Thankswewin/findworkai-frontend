import Link from 'next/link'
import { ArrowRight, Info } from 'lucide-react'

export function AccountUnavailable() {
  return (
    <main className="min-h-[75vh] bg-[#f7f8fa] px-5 py-16 text-slate-900 sm:py-24">
      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-7 sm:p-10">
        <Link href="/" className="font-semibold text-blue-700">FindWorkAI</Link>
        <Info aria-hidden="true" className="mb-5 mt-10 h-10 w-10 text-blue-600" />
        <h1 className="text-3xl font-semibold tracking-tight">Accounts are unavailable here</h1>
        <p className="mt-4 leading-7 text-slate-600">
          Sign-in, registration, and account tools are not connected on this version of FindWorkAI.
          You can explore the sample workspace without creating an account.
        </p>
        <Link href="/search" className="mt-7 inline-flex min-h-12 items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600">
          Explore sample workspace <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
        <p className="mt-4 text-sm text-slate-500">Sample businesses are fictional. No account is required.</p>
      </div>
    </main>
  )
}
