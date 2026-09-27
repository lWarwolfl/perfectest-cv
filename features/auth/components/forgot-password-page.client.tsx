'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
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
import { Field, FieldError, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Spinner } from '@/components/ui/spinner'
import { AuthBrand } from '@/features/auth/components/auth-brand'
import { useForgotPassword } from '@/features/auth/hooks/auth.hooks'
import { forgotPasswordSchema, type TForgotPassword } from '@/features/auth/schemas/auth.schema'

export function ForgotPasswordPageClient() {
  const forgot = useForgotPassword()
  const form = useForm<TForgotPassword>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex justify-center lg:hidden">
        <AuthBrand />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-[1.6rem]">Forgot password</CardTitle>
          <CardDescription>Enter your email and we&apos;ll send you a reset link</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit((data) => forgot.mutate(data))}
            className="flex flex-col gap-4"
          >
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error?.message]} />}
                </Field>
              )}
            />
            <Button type="submit" size="lg" disabled={forgot.isPending} className="w-full">
              {forgot.isPending && <Spinner />}
              {forgot.isPending ? 'Sending…' : 'Send reset link'}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            Remembered it?{' '}
            <Link href="/auth/signin" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
