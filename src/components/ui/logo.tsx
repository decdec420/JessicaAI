import { Brain } from 'lucide-react'
import { cn } from '@/lib/utils'

interface LogoProps {
  className?: string
  showText?: boolean
}

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <Brain className="h-8 w-8 text-jessica-primary animate-jessica-pulse" />
        <div className="absolute -top-1 -right-1 h-3 w-3 bg-jessica-accent rounded-full animate-ping" />
      </div>
      {showText && (
        <span className="text-2xl font-bold bg-gradient-to-r from-jessica-primary to-jessica-secondary bg-clip-text text-transparent">
          JessicaAI
        </span>
      )}
    </div>
  )
}