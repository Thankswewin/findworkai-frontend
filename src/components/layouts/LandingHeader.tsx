'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Menu, Sparkles } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'

const navigation = [
  { name: 'How it works', href: '/#how-it-works' },
  { name: 'Availability', href: '/pricing' },
  { name: 'Contact', href: '/contact' },
]

const focusStyle = 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-4'

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()

  return (
    <header className="border-b border-slate-200/80 bg-[#faf9f6] text-slate-900">
      <div className="mx-auto flex min-h-20 max-w-7xl items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="FindWorkAI home" className={`flex shrink-0 items-center gap-2.5 rounded-md ${focusStyle}`}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xl font-semibold tracking-tight">FindWork<span className="text-blue-600">AI</span></span>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 md:flex">
          {navigation.map((item) => (
            <Link key={item.href} href={item.href} aria-current={pathname === item.href ? 'page' : undefined}
              className={`rounded-sm py-3 text-sm font-medium transition-colors hover:text-blue-700 ${pathname === item.href ? 'text-blue-700' : 'text-slate-600'} ${focusStyle}`}>
              {item.name}
            </Link>
          ))}
          <Link href="/search" className={`inline-flex min-h-11 items-center gap-2 rounded-full bg-slate-900 px-5 text-sm font-medium text-white transition-colors hover:bg-blue-700 ${focusStyle}`}>
            Explore workspace <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </nav>

        <div className="md:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <button type="button" aria-label="Open navigation menu" className={`flex h-11 w-11 items-center justify-center rounded-xl border border-slate-300 bg-white ${focusStyle}`}>
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[min(340px,90vw)] bg-[#faf9f6] text-slate-900">
              <SheetHeader className="text-left">
                <SheetTitle>FindWorkAI</SheetTitle>
                <SheetDescription>Discover the product and explore the sample workspace.</SheetDescription>
              </SheetHeader>
              <nav aria-label="Mobile navigation" className="mt-8 flex flex-col gap-2">
                {navigation.map((item) => (
                  <Link key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)}
                    aria-current={pathname === item.href ? 'page' : undefined}
                    className={`rounded-lg px-3 py-3 font-medium hover:bg-white ${focusStyle}`}>
                    {item.name}
                  </Link>
                ))}
                <Link href="/search" onClick={() => setMobileMenuOpen(false)}
                  className={`mt-5 inline-flex min-h-12 items-center justify-between gap-2 rounded-xl bg-slate-900 px-4 font-medium text-white hover:bg-blue-700 ${focusStyle}`}>
                  Explore workspace <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </nav>
              <p className="mt-6 text-sm leading-relaxed text-slate-600">Try the workflow with clearly labeled sample businesses. No account required.</p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
