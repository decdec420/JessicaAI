import { redirect } from 'next/navigation'
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs'
import { cookies } from 'next/headers'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { EnergyTracker } from '@/components/dashboard/energy-tracker'
import { ProjectOverview } from '@/components/dashboard/project-overview'
import { JessicaChat } from '@/components/jessica/jessica-chat'

export default async function DashboardPage() {
  const supabase = createServerComponentClient({ cookies })
  const { data: { session } } = await supabase.auth.getSession()

  if (!session) {
    redirect('/auth/login')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <DashboardHeader />
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <QuickActions />
            <EnergyTracker />
            <ProjectOverview />
          </div>
          <div className="lg:col-span-1">
            <JessicaChat />
          </div>
        </div>
      </div>
    </div>
  )
}