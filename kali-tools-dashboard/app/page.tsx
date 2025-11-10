"use client"

import { useEffect, useState } from "react"
import { apiClient, type Tool, type CommandResult, CommandRequest } from "@/lib/api-client"
import { ToolCard } from "@/components/tool-card"
import { RunCommandDialog } from "@/components/run-command-dialog"
import { TerminalOutput } from "@/components/terminal-output"
import { LoadingSpinner } from "@/components/loading-spinner"
import { Navigation } from "@/components/navigation"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Terminal } from "lucide-react"
import { useGsapFadeIn, useGsapStaggerOnChange } from "@/hooks/use-gsap"

export default function DashboardPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedTool, setSelectedTool] = useState<Tool | null>(null)
  const [runDialogOpen, setRunDialogOpen] = useState(false)
  const [output, setOutput] = useState<CommandResult>({
    stdout: "",
    stderr: "",
    status: "idle" as const,
  })
  const { toast } = useToast()

  const toolsContainerRef = useGsapStaggerOnChange(".tool-card-wrapper", [tools.length], 0.1)
  const outputRef = useGsapFadeIn(0.3)

  useEffect(() => {
    loadTools()
  }, [])

  const loadTools = async () => {
    try {
      setLoading(true)
      const data = await apiClient.getTools()
      setTools(data)
    } catch (error) {
      console.error("[v0] Failed to fetch tools:", error)
      toast({
        title: "Error",
        description: "Failed to load tools. Please check your API connection.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleRunTool = (tool: Tool) => {
    setSelectedTool(tool)
    setRunDialogOpen(true)
  }

  const handleRunCommand = async (cmd: CommandRequest) => {
    try {
      setOutput({ stdout: "", stderr: "", status: "running", success: undefined ,partial_results: false, timed_out: false, return_code: undefined})
      const result = await apiClient.runCommand(cmd)
      setOutput(result)
      toast({
        title: result.success === true ? "Command Completed" : "Command Failed",
        description: `${cmd.command} ${(cmd.args ?? []).join(" ")}`,
        variant: result.success === false ? "destructive" : "default",
      })
    } catch (error) {
      console.error("[v0] Failed to run command:", error)
      setOutput({
        stdout: "",
        stderr: error instanceof Error ? error.message : "Unknown error",
        status: "error",
      })
      toast({
        title: "Execution Error",
        description: "Failed to run command.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-6 py-8">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-foreground">Available Tools</h2>
              <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                {tools.length} {tools.length === 1 ? "tool" : "tools"}
              </span>
            </div>

            {loading ? (
              <LoadingSpinner />
            ) : tools.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
                <div className="mx-auto mb-4 rounded-lg bg-primary/10 p-4 w-fit">
                  <Terminal className="h-12 w-12 text-primary" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">No tools yet</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  Visit the Admin Dashboard to add your first Kali Linux tool.
                </p>
              </div>
            ) : (
              <div ref={toolsContainerRef} className="space-y-3">
                {tools.map((tool) => (
                  <div key={tool.id} className="tool-card-wrapper">
                    <ToolCard tool={tool} onRun={handleRunTool} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div ref={outputRef} className="space-y-4">
            <h2 className="text-xl font-semibold text-foreground">Command Output</h2>
            <TerminalOutput stdout={output.stdout} stderr={output.stderr} status={output.status} />
          </div>
        </div>
      </main>

      <RunCommandDialog
        tool={selectedTool}
        open={runDialogOpen}
        onClose={() => setRunDialogOpen(false)}
        onRun={handleRunCommand}
      />

      <Toaster />
    </div>
  )
}
