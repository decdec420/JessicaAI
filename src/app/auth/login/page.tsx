import { LoginForm } from '@/components/auth/login-form'
import { Logo } from '@/components/ui/logo'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-jessica-primary/10 to-jessica-secondary/10">
      <div className="max-w-md w-full space-y-8 p-8">
        <div className="text-center">
          <Logo className="mx-auto h-12 w-auto" />
          <h2 className="mt-6 text-3xl font-extrabold text-foreground">
            Welcome back to JessicaAI
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Your cognitive companion is waiting
          </p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}