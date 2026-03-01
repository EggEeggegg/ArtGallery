"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import Link from "next/link"
import { isAuthenticated, removeToken } from "@/lib/auth"

const NAV = [
  { href: "/admin/artworks", label: "Artworks" },
  { href: "/admin/categories", label: "Categories" },
]

export function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (pathname === "/admin/login") {
      setReady(true)
      return
    }
    if (!isAuthenticated()) {
      router.replace("/admin/login")
    } else {
      setReady(true)
    }
  }, [pathname, router])

  if (!ready) return null

  if (pathname === "/admin/login") return <>{children}</>

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex">
      {/* Sidebar */}
      <aside className="w-52 border-r border-neutral-800 flex flex-col p-6 shrink-0">
        <Link href="/gallery" className="text-white/50 text-xs tracking-widest uppercase hover:text-white transition-colors mb-8">
          Gallery
        </Link>

        <nav className="flex flex-col gap-1 flex-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-3 py-2 rounded text-sm transition-colors ${
                pathname.startsWith(item.href)
                  ? "bg-white/10 text-white"
                  : "text-neutral-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <button
          onClick={() => {
            removeToken()
            router.push("/admin/login")
          }}
          className="text-neutral-500 text-xs hover:text-neutral-300 transition-colors text-left"
        >
          Sign out
        </button>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
