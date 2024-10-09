import { auth } from '@/lib/auth/helpers'
import { LoginButton } from '@/components/ui/login-button'
import { redirect } from 'next/navigation'

export default async function SignInPage() {
  const session = await auth()
  console.log("login page, session: ", session)
  // console.log("login page, process.env: ", process.env)
  // redirect to home if user is already logged in
  if (session?.user) {
    redirect('/')
  }
  return (
    <div className="flex h-[calc(100vh-theme(spacing.16))] items-center justify-center py-10">
      <LoginButton />
    </div>
  )
}