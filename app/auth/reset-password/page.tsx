import { ResetPasswordPageClient } from '@/features/auth/components/reset-password-page.client'
import { Suspense } from 'react'

export default function ResetPasswordPage() {
  return (
    <Suspense>
      <ResetPasswordPageClient />
    </Suspense>
  )
}
