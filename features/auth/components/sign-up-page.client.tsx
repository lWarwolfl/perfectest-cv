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
import { AuthBrand, AuthDivider, GoogleButton } from '@/features/auth/components/auth-brand'
import { useSignUp } from '@/features/auth/hooks/auth.hooks'
import { signUpSchema, type TSignUp } from '@/features/auth/schemas/auth.schema'

export function SignUpPageClient() {
  const signUp = useSignUp()
  const form = useForm<TSignUp>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  })

  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex justify-center lg:hidden">
        <AuthBrand />
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-[1.6rem]">Create account</CardTitle>
          <CardDescription>Build your first resume in minutes</CardDescription>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={form.handleSubmit((data) =>
              signUp.mutate({ name: data.name, email: data.email, password: data.password })
            )}
            className="flex flex-col gap-4"
          >
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Name</FieldLabel>
                  <Input {...field} id="name" placeholder="Your name" autoComplete="name" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error?.message]} />}
                </Field>
              )}
            />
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
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input {...field} id="password" type="password" autoComplete="new-password" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error?.message]} />}
                </Field>
              )}
            />
            <Controller
              name="confirmPassword"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
                  <Input
                    {...field}
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                  />
                  {fieldState.invalid && <FieldError errors={[fieldState.error?.message]} />}
                </Field>
              )}
            />
            <Button type="submit" size="lg" disabled={signUp.isPending} className="w-full">
              {signUp.isPending && <Spinner />}
              {signUp.isPending ? 'Creating account…' : 'Create account'}
            </Button>
          </form>
          <div className="mt-4 space-y-3">
            <AuthDivider />
            <GoogleButton label="Sign up with Google" />
          </div>
        </CardContent>
        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            Already have an account?{' '}
            <Link href="/auth/signin" className="text-primary font-medium hover:underline">
              Sign in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
