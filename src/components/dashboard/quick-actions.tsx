import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export function QuickActions() {
  return (
    <Card className="p-6">
      <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
      <div className="grid grid-cols-2 gap-4">
        <Button variant="outline" className="h-20 flex flex-col">
          <div className="text-sm font-medium">New Chat</div>
          <div className="text-xs text-muted-foreground">Start conversation</div>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col">
          <div className="text-sm font-medium">Review Memory</div>
          <div className="text-xs text-muted-foreground">View insights</div>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col">
          <div className="text-sm font-medium">Settings</div>
          <div className="text-xs text-muted-foreground">Configure</div>
        </Button>
        <Button variant="outline" className="h-20 flex flex-col">
          <div className="text-sm font-medium">Help</div>
          <div className="text-xs text-muted-foreground">Get support</div>
        </Button>
      </div>
    </Card>
  )
}
