import { cn } from "@/lib/utils"

interface SidebarProps extends React.HTMLAttributes<HTMLDivElement> {}

export function Sidebar({ className, ...props }: SidebarProps) {
  return (
    <aside
      className={cn(
        "w-64 bg-card border-r border-border flex flex-col",
        className
      )}
      {...props}
    >
      <div className="p-4 border-b border-border">
        <h2 className="text-lg font-semibold">Navigation</h2>
      </div>
      <nav className="flex-1 p-4">
        <ul className="space-y-2">
          <li>
            <a
              href="/dashboard"
              className="block px-3 py-2 rounded-md text-sm hover:bg-accent hover:text-accent-foreground"
            >
              Dashboard
            </a>
          </li>
          <li>
            <a
              href="/dashboard/chat"
              className="block px-3 py-2 rounded-md text-sm hover:bg-accent hover:text-accent-foreground"
            >
              Chat with Jessica
            </a>
          </li>
          <li>
            <a
              href="/dashboard/memory"
              className="block px-3 py-2 rounded-md text-sm hover:bg-accent hover:text-accent-foreground"
            >
              Memory
            </a>
          </li>
          <li>
            <a
              href="/dashboard/settings"
              className="block px-3 py-2 rounded-md text-sm hover:bg-accent hover:text-accent-foreground"
            >
              Settings
            </a>
          </li>
        </ul>
      </nav>
    </aside>
  )
}
