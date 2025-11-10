"use client"

import { useRef } from "react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Trash2, Terminal } from "lucide-react"
import type { Tool } from "@/lib/api-client"
import { animateButton } from "@/hooks/use-gsap"

interface AdminToolCardProps {
  tool: Tool
  onDelete: (id: string) => void
}

export function AdminToolCard({ tool, onDelete }: AdminToolCardProps) {
  const deleteButtonRef = useRef<HTMLButtonElement>(null)

  const handleDelete = () => {
    if (deleteButtonRef.current) {
      animateButton(deleteButtonRef.current)
    }
    setTimeout(() => onDelete(tool.id), 100)
  }

  return (
    <Card className="group relative overflow-hidden border-border bg-card p-6 transition-all hover:border-destructive/50 hover:shadow-lg hover:shadow-destructive/10">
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
        <Button ref={deleteButtonRef} size="icon" variant="destructive" onClick={handleDelete} className="h-9 w-9">
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  )
}
