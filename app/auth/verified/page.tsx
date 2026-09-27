import Link from 'next/link'
import { CircleCheckBig } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { AuthBrand } from '@/features/auth/components/auth-brand'

export default function VerifiedPage() {
  return (
    <div className="w-full max-w-sm">
      <div className="mb-6 flex justify-center lg:hidden">
        <AuthBrand />
      </div>
      <Card>
        <CardHeader className="justify-items-center text-center">
          <span className="bg-primary/10 text-primary flex size-11 items-center justify-center rounded-full">
            <CircleCheckBig className="size-5" />
          </span>
          <CardTitle className="text-[1.6rem]">Email verified</CardTitle>
          <CardDescription>
            Your email address is confirmed. You can sign in to your account now.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button size="lg" className="w-full" render={<Link href="/auth/signin" />}>
            Continue to sign in
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
