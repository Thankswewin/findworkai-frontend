import { accountsConfigured } from '@/lib/account-availability'
import { AccountUnavailable } from '@/components/auth/AccountUnavailable'
import ResetPasswordForm from '@/components/auth/ResetPasswordForm'

export default function ResetPasswordPage() {
  return accountsConfigured() ? <ResetPasswordForm /> : <AccountUnavailable />
}
