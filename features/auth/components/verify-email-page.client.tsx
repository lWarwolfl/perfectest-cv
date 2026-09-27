'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { AuthBrand } from '@/features/auth/components/auth-brand'
import { useResendVerification } from '@/features/auth/hooks/auth.hooks'

export function VerifyEmailPageClient() {
  const resend = useResendVerification()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    if (sent) {
      const t = setTimeout(() => setSent(false), 30000)
      return () => clearTimeout(t)
    }
  }, [sent])

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex justify-center lg:hidden">
        <AuthBrand />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-[1.6rem]">Verify your email</CardTitle>
          <CardDescription>
            We sent a verification link to your inbox. Open it to activate your account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Field>
            <FieldLabel htmlFor="email">Didn&apos;t get it? Resend to</FieldLabel>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </Field>
          <Button
            size="lg"
            className="mt-4 w-full"
            disabled={resend.isPending || sent || !email}
            onClick={() => resend.mutate({ email }, { onSuccess: () => setSent(true) })}
          >
            {resend.isPending && <Spinner />}
            {sent
              ? 'Sent, check your inbox'
              : resend.isPending
                ? 'Sending…'
                : 'Resend verification email'}
          </Button>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            <Link href="/auth/signin" className="text-primary font-medium hover:underline">
              Back to sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
