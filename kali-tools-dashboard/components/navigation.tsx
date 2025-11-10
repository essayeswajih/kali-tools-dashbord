"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Terminal, Shield, LogOut, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { authService } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"

export function Navigation() {
  const pathname = usePathname()
  const router = useRouter()
  const { toast } = useToast()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [username, setUsername] = useState<string | null>(null)

  useEffect(() => {
    setIsAuthenticated(authService.isAuthenticated())
    setUsername(authService.getUser())
  }, [pathname])

  const handleLogout = () => {
    authService.logout()
    setIsAuthenticated(false)
    setUsername(null)
    toast({
      title: "Logged Out",
      description: "You have been successfully logged out.",
    })
    router.push("/")
  }

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm">
      <div className="container mx-auto flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-primary/10 p-2">
            <Terminal className="h-8 w-8 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Kali Tools Dashboard</h1>
            <p className="text-sm text-muted-foreground">Manage and execute penetration testing tools</p>
          </div>
        </div>
        <nav className="flex items-center gap-2">
          <Link href="/">
            <Button variant={pathname === "/" ? "default" : "ghost"} className="gap-2">
              <Terminal className="h-4 w-4" />
              Dashboard
            </Button>
          </Link>
          {isAuthenticated ? (
            <>
              <Link href="/admin-dashboard">
                <Button variant={pathname === "/admin-dashboard" ? "default" : "ghost"} className="gap-2">
                  <Shield className="h-4 w-4" />
                  Admin
                </Button>
              </Link>
              <Button variant="ghost" onClick={handleLogout} className="gap-2">
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button variant="ghost" className="gap-2">
                <LogIn className="h-4 w-4" />
                Admin Login
              </Button>
            </Link>
          )}
        </nav>
      </div>
    </header>
  )
}
