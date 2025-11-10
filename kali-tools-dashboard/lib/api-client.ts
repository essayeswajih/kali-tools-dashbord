// API client for Kali Linux tools backend

export interface Tool {
  id: string
  name: string
  command_template: string
}

export interface CommandResult {
  stdout: string
  stderr: string
  return_code?: number
  success?: boolean
  timed_out?: boolean
  partial_results?:boolean
  status: "success" | "error" | "running" | "idle"
  exitCode?: number
}

export interface CommandRequest {
  command: string
  args?: string[]
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000"

class ApiClient {
  private baseUrl: string

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl
  }

  async getTools(): Promise<Tool[]> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tools/list`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      })
      if (!response.ok) {
        throw new Error(`Failed to fetch tools: ${response.status} ${response.statusText}`)
      }
      return response.json()
    } catch (error) {
      console.error("[v0] API Error - getTools:", error)
      throw error
    }
  }

  async addTool(tool: Omit<Tool, "id">): Promise<Tool> {
    try {
      const response = await fetch(`${this.baseUrl}/api/command/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tool),
      })
      if (!response.ok) {
        throw new Error(`Failed to add tool: ${response.status} ${response.statusText}`)
      }
      return response.json()
    } catch (error) {
      console.error("[v0] API Error - addTool:", error)
      throw error
    }
  }

  async deleteTool(id: string): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/command/delete/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error(`Failed to delete tool: ${response.status} ${response.statusText}`)
      }
    } catch (error) {
      console.error("[v0] API Error - deleteTool:", error)
      throw error
    }
  }

  async runCommand(request: CommandRequest): Promise<CommandResult> {
    try {
      // Build payload: args0 = command, args1.. = args array entries
      const payload: Record<string, string> = {}
      payload["args0"] = request.command

      ;(request.args ?? [])
        .map((a) => a.trim())
        .filter((a) => a !== "")
        .forEach((arg, idx) => {
          payload[`args${idx + 1}`] = arg
        })

      const response = await fetch(`${this.baseUrl}/api/command`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`Failed to run command: ${response.status} ${response.statusText}`)
      }

      const result = (await response.json()) as CommandResult
      return result
    } catch (error) {
      console.error("[v0] API Error - runCommand:", error)
      throw error
    }
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
