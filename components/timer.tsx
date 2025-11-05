"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { Clock } from "lucide-react"

interface TimerProps {
  initialTime: number // in seconds
  isActive: boolean
  onTimeUp: () => void
  label: string
  className?: string
}

export function Timer({ initialTime, isActive, onTimeUp, label, className = "" }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialTime)

  useEffect(() => {
    setTimeLeft(initialTime)
  }, [initialTime])

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null

    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1)
      }, 1000)
    }

    return () => {
      if (interval) clearInterval(interval)
    }
  }, [isActive, timeLeft])

  // Separate effect to handle time up - prevents setState during render
  useEffect(() => {
    if (timeLeft === 0 && isActive) {
      onTimeUp()
    }
  }, [timeLeft, isActive, onTimeUp])

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const isLowTime = timeLeft <= 30 // Show warning when less than 30 seconds

  return (
    <Card className={`p-4 ${className}`}>
      <div className="flex items-center gap-2 mb-2">
        <Clock className={`w-4 h-4 ${isLowTime ? 'text-red-500' : 'text-muted-foreground'}`} />
        <h3 className="font-semibold text-sm text-muted-foreground">{label}</h3>
      </div>
      <div className={`text-2xl font-mono font-bold ${isLowTime ? 'text-red-500 animate-pulse' : 'text-foreground'}`}>
        {formatTime(timeLeft)}
      </div>
      {isLowTime && (
        <p className="text-xs text-red-500 mt-1">Time running low!</p>
      )}
    </Card>
  )
}