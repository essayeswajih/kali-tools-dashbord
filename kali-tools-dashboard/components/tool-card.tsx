"use client"

import { useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Play, Terminal } from "lucide-react"
import type { Tool } from "@/lib/api-client"
import { animateButton } from "@/hooks/use-gsap"

interface ToolCardProps {
  tool: Tool
  onRun: (tool: Tool) => void
}

export function ToolCard({ tool, onRun }: ToolCardProps) {
  const runButtonRef = useRef<HTMLButtonElement>(null)

  const handleRun = () => {
    if (runButtonRef.current) {
      animateButton(runButtonRef.current)
    }
    setTimeout(() => onRun(tool), 100)
  }

  return (
    <Card className="group relative overflow-hidden border-border bg-card p-6 transition-all hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <Terminal className="h-5 w-5 text-primary" />
            <h3 className="font-mono text-lg font-semibold text-card-foreground">{tool.name}</h3>
          </div>
          {tool.description && <p className="text-sm text-muted-foreground">{tool.description}</p>}
          <div className="flex items-center gap-2">
            <code className="rounded bg-secondary px-2 py-1 font-mono text-xs text-secondary-foreground">
              {tool.command}
            </code>
            {tool.category && (
              <span className="rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">{tool.category}</span>
            )}
          </div>
        </div>
        <Button ref={runButtonRef} size="icon" variant="default" onClick={handleRun} className="h-9 w-9">
          <Play className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
}
