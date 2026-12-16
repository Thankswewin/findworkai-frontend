import { accountsConfigured } from '@/lib/account-availability'
import { AccountUnavailable } from '@/components/auth/AccountUnavailable'
import ForgotPasswordForm from '@/components/auth/ForgotPasswordForm'

export default function Page() {
  return accountsConfigured() ? <ForgotPasswordForm /> : <AccountUnavailable />
}
