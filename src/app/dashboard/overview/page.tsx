import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { QuickActions } from '@/components/dashboard/quick-actions'
import { ProjectOverview } from '@/components/dashboard/project-overview'
import { EnergyTracker } from '@/components/dashboard/energy-tracker'

export default function DashboardOverviewPage() {
  return (
    <div className="p-6">
      <DashboardHeader />
      
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2">
          <ProjectOverview />
        </div>
        
        <div>
          <QuickActions />
        </div>
        
        <div className="lg:col-span-2">
          <EnergyTracker />
        </div>
      </div>
    </div>
  )
}
