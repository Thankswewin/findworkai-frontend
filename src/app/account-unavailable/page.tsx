import { AccountUnavailable } from '@/components/auth/AccountUnavailable'

export const metadata = {
  title: 'Accounts unavailable | FindWorkAI',
  robots: { index: false, follow: true },
}

export default function AccountUnavailablePage() {
  return <AccountUnavailable />
}
