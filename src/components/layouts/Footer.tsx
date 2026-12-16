import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

export function Footer() {
  const linkStyle = 'rounded-sm py-2 text-sm text-slate-600 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2'

  return (
    <footer className="border-t border-slate-200 bg-[#faf9f6] text-slate-900">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <Link href="/" className="rounded-sm text-lg font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">FindWork<span className="text-blue-600">AI</span></Link>
          <p className="mt-2 text-sm text-slate-600">Find an opportunity. Make a thoughtful first move.</p>
          <p className="mt-2 text-xs text-slate-500">Created by <a href="https://github.com/Thankswewin" className="underline decoration-slate-300 underline-offset-4 hover:text-blue-700">Pheelymon</a>.</p>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link href="/search" className={linkStyle}>Workspace</Link>
          <Link href="/pricing" className={linkStyle}>Availability</Link>
          <Link href="/contact" className={linkStyle}>Contact</Link>
          <a href="https://github.com/Thankswewin/findworkai-frontend" className={`${linkStyle} inline-flex items-center gap-1`}>GitHub <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" /></a>
        </nav>
      </div>
    </footer>
  )
}
