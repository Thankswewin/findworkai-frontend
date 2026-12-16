import DashboardLayout from '@/components/layouts/DashboardLayout'
import { accountsConfigured } from '@/lib/account-availability'
import { AccountUnavailable } from '@/components/auth/AccountUnavailable'

// Account pages depend on request-time sessions and must not be prerendered.
export const dynamic = 'force-dynamic'

export default function Layout({ children }: { children: React.ReactNode }) {
  if (!accountsConfigured()) return <AccountUnavailable />
  return <DashboardLayout>{children}</DashboardLayout>
}
