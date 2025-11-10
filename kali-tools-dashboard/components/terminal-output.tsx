"use client"

import { useEffect, useRef } from "react"
import { Card } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { CheckCircle2, XCircle, Loader2 } from "lucide-react"
import gsap from "gsap"

interface TerminalOutputProps {
  stdout: string
  stderr: string
  status: "success" | "error" | "running" | "idle"
}

export function TerminalOutput({ stdout, stderr, status }: TerminalOutputProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const outputRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [stdout, stderr])

  useEffect(() => {
    if (outputRef.current && (stdout || stderr)) {
      const lines = outputRef.current.querySelectorAll(".output-line")
      if (lines.length > 0) {
        const lastLine = lines[lines.length - 1]
        gsap.fromTo(lastLine, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.3, ease: "power2.out" })
      }
    }
  }, [stdout, stderr])

  return (
    <Card className="overflow-hidden border-border bg-[var(--terminal-bg)]">
      <div className="flex items-center justify-between border-b border-border bg-card px-4 py-2">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-destructive" />
            <div className="h-3 w-3 rounded-full bg-warning" />
            <div className="h-3 w-3 rounded-full bg-success" />
          </div>
          <span className="font-mono text-sm text-muted-foreground">Terminal Output</span>
        </div>
        <div className="flex items-center gap-2">
          {status === "running" && (
            <>
              <Loader2 className="h-4 w-4 animate-spin text-primary" />
              <span className="text-xs text-primary">Running...</span>
            </>
          )}
          {status === "success" && (
            <>
              <CheckCircle2 className="h-4 w-4 text-success" />
              <span className="text-xs text-success">Completed</span>
            </>
          )}
          {status === "error" && (
            <>
              <XCircle className="h-4 w-4 text-destructive" />
              <span className="text-xs text-destructive">Error</span>
            </>
          )}
        </div>
      </div>
      <ScrollArea className="h-[400px]" ref={scrollRef}>
        <div ref={outputRef} className="p-4 font-mono text-sm">
          {stdout && (
            <div className="space-y-1">
              {stdout.split("\n").map((line, i) => (
                <div key={`stdout-${i}`} className="output-line text-foreground">
                  <span className="text-success">$</span> {line}
                </div>
              ))}
            </div>
          )}
          {stderr && (
            <div className="mt-2 space-y-1">
              {stderr.split("\n").map((line, i) => (
                <div key={`stderr-${i}`} className="output-line text-destructive">
                  <span className="text-destructive">!</span> {line}
                </div>
              ))}
            </div>
          )}
          {status === "idle" && <div className="text-muted-foreground">Select a tool and run it to see output...</div>}
        </div>
      </ScrollArea>
    </Card>
  )
}
