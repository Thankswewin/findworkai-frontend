import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowUpRight, Github, MessageSquare, UserRound } from 'lucide-react'
import { LandingHeader } from '@/components/layouts/LandingHeader'
import { Footer } from '@/components/layouts/Footer'

export const metadata: Metadata = {
  title: 'Contact | FindWorkAI',
  description: 'Report a problem, suggest an improvement, or find the creator of FindWorkAI.',
}

export default function ContactPage() {
  const linkStyle = 'mt-7 inline-flex min-h-11 items-center gap-2 rounded-md font-semibold text-blue-700 underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4'

  return (
    <div className="min-h-screen bg-[#faf9f6] text-slate-900">
      <LandingHeader />
      <main className="mx-auto max-w-6xl px-5 py-16 sm:px-8 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Let’s make it better</p>
        <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">A good product starts with a conversation.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-600">Found something that needs fixing? Have an idea for your workflow? Here are the project’s public channels.</p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9" aria-labelledby="feedback-heading">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><MessageSquare className="h-6 w-6" aria-hidden="true" /></span>
            <h2 id="feedback-heading" className="mt-6 text-2xl font-semibold tracking-tight">Feedback &amp; bug reports</h2>
            <p className="mt-3 leading-relaxed text-slate-600">Check existing discussions or open an issue in the FindWorkAI repository. For a bug, include what you expected and the steps that led to the problem.</p>
            <a href="https://github.com/Thankswewin/findworkai-frontend/issues" className={linkStyle}>Open GitHub issues <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
            <p className="mt-4 text-xs leading-relaxed text-slate-500">Issues are public. Leave out credentials, private contact details, and customer data.</p>
          </section>
          <section className="rounded-3xl border border-slate-200 bg-white p-7 sm:p-9" aria-labelledby="creator-heading">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-700"><UserRound className="h-6 w-6" aria-hidden="true" /></span>
            <h2 id="creator-heading" className="mt-6 text-2xl font-semibold tracking-tight">Meet the creator</h2>
            <p className="mt-3 leading-relaxed text-slate-600">FindWorkAI is created by Pheelymon. Visit the creator’s GitHub profile to learn about this project and other work.</p>
            <a href="https://github.com/Thankswewin" className={linkStyle}>Find Pheelymon on GitHub <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></a>
          </section>
        </div>

        <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl bg-slate-900 p-7 text-white sm:flex-row sm:items-center">
          <div className="flex items-start gap-4"><Github className="mt-1 h-6 w-6 shrink-0 text-blue-300" aria-hidden="true" /><div><h2 className="font-semibold">Curious how it works?</h2><p className="mt-1 text-sm leading-relaxed text-slate-300">Explore the sample workspace before sharing feedback.</p></div></div>
          <Link href="/search" className="inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold text-white underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 focus-visible:ring-offset-4 focus-visible:ring-offset-slate-900">Explore workspace <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
