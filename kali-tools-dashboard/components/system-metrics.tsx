"use client"

import { useEffect, useState, useRef } from "react"
import { Cpu, HardDrive, Activity, Server } from "lucide-react"
import gsap from "gsap"

interface SystemMetrics {
  cpu: number
  ram: number
  disk: number
  uptime: string
}

export function SystemMetrics() {
  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpu: 0,
    ram: 0,
    disk: 0,
    uptime: "0h 0m",
  })
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    // Animate cards on mount
    if (containerRef.current) {
      const cards = containerRef.current.querySelectorAll(".metric-card")
      gsap.fromTo(
        cards,
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: "power2.out",
        },
      )
    }

    // Simulate real-time metrics updates
    const updateMetrics = () => {
      setMetrics({
        cpu: Math.floor(Math.random() * 30) + 20, // 20-50%
        ram: Math.floor(Math.random() * 20) + 60, // 60-80%
        disk: Math.floor(Math.random() * 10) + 45, // 45-55%
        uptime: `${Math.floor(Math.random() * 24)}h ${Math.floor(Math.random() * 60)}m`,
      })
    }

    updateMetrics()
    const interval = setInterval(updateMetrics, 3000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (value: number) => {
    if (value < 50) return "text-green-500"
    if (value < 75) return "text-yellow-500"
    return "text-red-500"
  }

  const metrics_data = [
    {
      icon: Cpu,
      label: "CPU Usage",
      value: metrics.cpu,
      unit: "%",
      color: "text-cyan-500",
    },
    {
      icon: Activity,
      label: "RAM Usage",
      value: metrics.ram,
      unit: "%",
      color: "text-purple-500",
    },
    {
      icon: HardDrive,
      label: "Disk Usage",
      value: metrics.disk,
      unit: "%",
      color: "text-blue-500",
    },
    {
      icon: Server,
      label: "System Uptime",
      value: metrics.uptime,
      unit: "",
      color: "text-green-500",
    },
  ]

  return (
    <div ref={containerRef} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
      {metrics_data.map((metric, index) => {
        const Icon = metric.icon
        const isUptime = typeof metric.value === "string"
        const statusColor = isUptime ? metric.color : getStatusColor(metric.value as number)

        return (
          <div
            key={index}
            className="metric-card rounded-lg border border-border bg-card p-6 hover:border-primary/50 transition-colors"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`rounded-lg bg-background p-2 ${metric.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              {!isUptime && (
                <div className="h-2 w-24 bg-background rounded-full overflow-hidden">
                  <div
                    className={`h-full ${statusColor.replace("text-", "bg-")} transition-all duration-500`}
                    style={{ width: `${metric.value}%` }}
                  />
                </div>
              )}
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-1">{metric.label}</p>
              <p className={`text-2xl font-bold ${statusColor}`}>
                {metric.value}
                {metric.unit}
              </p>
            </div>
          </div>
        )
      })}
    </div>
  )
}
