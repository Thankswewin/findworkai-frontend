import { accountsConfigured } from '@/lib/account-availability'
import { AccountUnavailable } from '@/components/auth/AccountUnavailable'
import RegisterForm from '@/components/auth/RegisterForm'

export default function Page() {
  return accountsConfigured() ? <RegisterForm /> : <AccountUnavailable />
}
