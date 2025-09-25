import { redirect } from 'next/navigation'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { Hero } from '@/components/marketing/hero'
import { Features } from '@/components/marketing/features'
import { CTA } from '@/components/marketing/cta'

export default async function HomePage() {
  // Temporarily disabled auth check for Next.js 15 compatibility
  // TODO: Upgrade to @supabase/ssr for Next.js 15 support
  const session = null // await getSession()
  
  // const cookieStore = await cookies()
  // const supabase = createServerComponentClient({ cookies: () => cookieStore })
  // const { data: { session } } = await supabase.auth.getSession()

  if (session) {
    redirect('/dashboard')
  }

  return (
    <main className="min-h-screen">
      <Hero />
      <Features />
      <CTA />
    </main>
  )
}