import { accountsConfigured } from '@/lib/account-availability'
import { AccountUnavailable } from '@/components/auth/AccountUnavailable'
import LoginForm from '@/components/auth/LoginForm'

export default function Page() {
  return accountsConfigured() ? <LoginForm /> : <AccountUnavailable />
}
