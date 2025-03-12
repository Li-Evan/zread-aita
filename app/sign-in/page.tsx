import { auth } from '@/lib/auth/helpers'
import { LoginButton } from '@/components/ui/login-button'
import { redirect } from 'next/navigation'
import Link from 'next/link'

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
      <div className="w-full max-w-md space-y-6 p-6 bg-white dark:bg-gray-800 rounded-lg shadow-md">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Sign In</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">Sign in to access your account</p>
        </div>
        <LoginButton className="w-full" />
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-300">
            Don't have an account?{" "}
            <Link href="/register" className="text-blue-600 dark:text-blue-400 hover:underline">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}