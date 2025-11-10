"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { CommandRequest, Tool } from "@/lib/api-client"
import { Plus, X } from "lucide-react"
import { animateModal } from "@/hooks/use-gsap"

interface RunCommandDialogProps {
  tool: Tool | null
  open: boolean
  onClose: () => void
  onRun: (cmd:CommandRequest) => Promise<void>
}

export function RunCommandDialog({ tool, open, onClose, onRun }: RunCommandDialogProps) {
  const [args, setArgs] = useState<string[]>([""])
  const [loading, setLoading] = useState(false)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (contentRef.current) {
      animateModal(contentRef.current, open)
    }
  }, [open])

  const handleAddArg = () => {
    setArgs([...args, ""])
  }

  const handleRemoveArg = (index: number) => {
    setArgs(args.filter((_, i) => i !== index))
  }

  const handleArgChange = (index: number, value: string) => {
    const newArgs = [...args]
    newArgs[index] = value
    setArgs(newArgs)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!tool) return

    setLoading(true)
    try {
      const filteredArgs = args.filter((arg) => arg.trim() !== "")
      const commandRequest: CommandRequest = { command: tool.name, args: filteredArgs }
      await onRun(commandRequest)
      setArgs([""])
      onClose()
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent ref={contentRef} className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Run {tool?.name}</DialogTitle>
            <DialogDescription>Configure arguments for the command execution.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Command</Label>
              <code className="rounded bg-secondary px-3 py-2 font-mono text-sm text-secondary-foreground">
                {tool?.command_template}
              </code>
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label>Arguments</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddArg}
                  className="h-7 gap-1 bg-transparent"
                >
                  <Plus className="h-3 w-3" />
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {args.map((arg, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      placeholder={`Argument ${index + 1}`}
                      value={arg}
                      onChange={(e) => handleArgChange(index, e.target.value)}
                      className="font-mono"
                    />
                    {args.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => handleRemoveArg(index)}
                        className="h-10 w-10 shrink-0"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Running..." : "Run Command"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
