import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Check, CircleDashed } from 'lucide-react'
import { LandingHeader } from '@/components/layouts/LandingHeader'
import { Footer } from '@/components/layouts/Footer'

export const metadata: Metadata = {
  title: 'Availability | FindWorkAI',
  description: 'Explore the FindWorkAI sample workspace and understand which features are available.',
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900">
      <LandingHeader />
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Product availability</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">Get a feel for your next opportunity.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">Start with the sample workspace. Explore the journey from a business worth a closer look to a draft you can review.</p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <section className="flex flex-col rounded-3xl border border-blue-200 bg-white p-7 sm:p-9" aria-labelledby="sample-heading">
            <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">Available now</span>
            <h2 id="sample-heading" className="mt-6 text-2xl font-semibold tracking-tight">Sample workspace</h2>
            <p className="mt-3 text-slate-600">Free to explore. No account or payment details needed.</p>
            <ul className="my-7 space-y-4 text-sm leading-relaxed text-slate-700">
              {['Explore clearly labeled fictional businesses', 'Practice reviewing opportunities and making a shortlist', 'Prepare a draft for your own review', 'Keep your work in this browser'].map((item) => (
                <li key={item} className="flex gap-3"><Check className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
            <Link href="/search" className="mt-auto inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4">Explore workspace <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
          </section>

          <section className="flex flex-col rounded-3xl border border-slate-200 bg-slate-100/60 p-7 sm:p-9" aria-labelledby="connected-heading">
            <span className="w-fit rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">Requires connected services</span>
            <h2 id="connected-heading" className="mt-6 text-2xl font-semibold tracking-tight">Live workspace</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Live features depend on the services connected to the deployment you use.</p>
            <ul className="my-7 space-y-4 text-sm leading-relaxed text-slate-700">
              {['Live business discovery needs a configured data service', 'Accounts and cloud storage need authentication services', 'AI generation needs a configured server connection'].map((item) => (
                <li key={item} className="flex gap-3"><CircleDashed className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" /><span>{item}</span></li>
              ))}
            </ul>
            <p className="mt-auto border-t border-slate-200 pt-5 text-sm leading-relaxed text-slate-600">Paid plans and checkout are not available here. The sample workspace does not send outreach.</p>
          </section>
        </div>

        <div className="mt-10 flex flex-col gap-3 rounded-2xl border border-slate-200 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="font-semibold">Have a question or an idea?</h2><p className="mt-1 text-sm text-slate-600">Share feedback through the project’s public channels.</p></div>
          <Link href="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-lg font-medium text-blue-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">Contact the project <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
