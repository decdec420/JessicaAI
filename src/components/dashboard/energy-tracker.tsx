"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Battery, Zap, Coffee, Moon } from 'lucide-react'
import { useState } from 'react'

const energyLevels = [
  { value: 1, label: 'Drained', icon: Battery, color: 'text-red-500' },
  { value: 2, label: 'Low', icon: Moon, color: 'text-orange-500' },
  { value: 3, label: 'Moderate', icon: Coffee, color: 'text-yellow-500' },
  { value: 4, label: 'High', icon: Zap, color: 'text-green-500' },
]

export function EnergyTracker() {
  const [currentEnergy, setCurrentEnergy] = useState(3)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-jessica-primary" />
          Energy Level
        </CardTitle>
        <CardDescription>
          Track your cognitive energy to optimize your day
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-4 gap-2">
          {energyLevels.map((level) => {
            const Icon = level.icon
            return (
              <Button
                key={level.value}
                variant={currentEnergy === level.value ? 'default' : 'outline'}
                className="flex flex-col h-20"
                onClick={() => setCurrentEnergy(level.value)}
              >
                <Icon className={`h-6 w-6 mb-1 ${level.color}`} />
                <span className="text-xs">{level.label}</span>
              </Button>
            )
          })}
        </div>
        <div className="mt-4 p-4 rounded-lg bg-muted">
          <p className="text-sm text-muted-foreground">
            {currentEnergy >= 3 
              ? "Great energy for deep work! Consider tackling complex tasks."
              : "Low energy detected. Focus on lighter tasks and self-care."
            }
          </p>
        </div>
      </CardContent>
    </Card>
  )
}