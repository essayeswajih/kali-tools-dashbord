"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { authService } from "@/lib/auth"
import { apiClient, type Tool } from "@/lib/api-client"
import { AdminToolCard } from "@/components/admin-tool-card"
import { AddToolDialog } from "@/components/add-tool-dialog"
import { LoadingSpinner } from "@/components/loading-spinner"
import { Navigation } from "@/components/navigation"
import { SystemMetrics } from "@/components/system-metrics"
import { useToast } from "@/hooks/use-toast"
import { Toaster } from "@/components/ui/toaster"
import { Shield, Plus } from "lucide-react"
import { useGsapFadeIn, useGsapStaggerOnChange } from "@/hooks/use-gsap"

export default function AdminDashboardPage() {
  const [tools, setTools] = useState<Tool[]>([])
  const [loading, setLoading] = useState(true)
  const [authChecking, setAuthChecking] = useState(true)
  const { toast } = useToast()
  const router = useRouter()

  const headerRef = useGsapFadeIn(0)
  const toolsContainerRef = useGsapStaggerOnChange(".admin-tool-card-wrapper", [tools.length], 0.1)

  useEffect(() => {
    const isAuth = authService.isAuthenticated()
    if (!isAuth) {
      toast({
        title: "Authentication Required",
        description: "Please login to access the admin dashboard.",
        variant: "destructive",
      })
      router.push("/login")
    } else {
      setAuthChecking(false)
      loadTools()
    }
  }, [router, toast])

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

  const handleAddTool = async (toolData: Omit<Tool, "id">) => {
    try {
      const newTool = await apiClient.addTool(toolData)
      setTools([...tools, newTool])
      toast({
        title: "Success",
        description: `${toolData.name} has been added successfully.`,
      })
    } catch (error) {
      console.error("[v0] Failed to add tool:", error)
      toast({
        title: "Error",
        description: "Failed to add tool.",
        variant: "destructive",
      })
      throw error
    }
  }

  const handleDeleteTool = async (id: string) => {
    try {
      await apiClient.deleteTool(id)
      setTools(tools.filter((tool) => tool.id !== id))
      toast({
        title: "Success",
        description: "Tool has been deleted successfully.",
      })
    } catch (error) {
      console.error("[v0] Failed to delete tool:", error)
      toast({
        title: "Error",
        description: "Failed to delete tool.",
        variant: "destructive",
      })
    }
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <LoadingSpinner />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <main className="container mx-auto px-6 py-8">
        <div ref={headerRef} className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-destructive/10 p-3">
              <Shield className="h-8 w-8 text-destructive" />
            </div>
            <div>
              <h2 className="text-3xl font-bold text-foreground">Admin Dashboard</h2>
              <p className="text-sm text-muted-foreground">Add and manage Kali Linux tools</p>
            </div>
          </div>
          <AddToolDialog onAdd={handleAddTool} />
        </div>

        <SystemMetrics />

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-semibold text-foreground">All Tools</h3>
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              {tools.length} {tools.length === 1 ? "tool" : "tools"}
            </span>
          </div>

          {loading ? (
            <LoadingSpinner />
          ) : tools.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border bg-card p-12 text-center">
              <div className="mx-auto mb-4 rounded-lg bg-primary/10 p-4 w-fit">
                <Plus className="h-12 w-12 text-primary" />
              </div>
              <h3 className="mt-4 text-lg font-semibold text-foreground">No tools yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">Get started by adding your first Kali Linux tool.</p>
            </div>
          ) : (
            <div ref={toolsContainerRef} className="grid gap-4 md:grid-cols-2">
              {tools.map((tool) => (
                <div key={tool.id} className="admin-tool-card-wrapper">
                  <AdminToolCard tool={tool} onDelete={handleDeleteTool} />
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <Toaster />
    </div>
  )
}
