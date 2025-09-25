import { Card } from "@/components/ui/card"

export function ProjectOverview() {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Project Overview</h3>
      <div className="space-y-4">
        <div>
          <div className="text-sm font-medium text-muted-foreground">Total Conversations</div>
          <div className="text-2xl font-bold">24</div>
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Memory Insights</div>
          <div className="text-2xl font-bold">12</div>
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Active Sessions</div>
          <div className="text-2xl font-bold">3</div>
        </div>
        <div>
          <div className="text-sm font-medium text-muted-foreground">Last Activity</div>
          <div className="text-sm">2 minutes ago</div>
        </div>
      </div>
    </Card>
  )
}
