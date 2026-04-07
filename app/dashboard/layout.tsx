import React, { type ReactNode } from "react"
import DashboardSidebar from "@/components/dashboard/DashboardSidebar"
import ProtectedRoute from "@/components/dashboard/ProtectedRoute"
import ChatWidget from "@/components/dashboard/ChatWidget"

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute>
      <div className="qf-dashboard min-h-screen bg-slate-50 dark:bg-slate-950">
        <DashboardSidebar />
        <main
          className="lg:ml-64 min-h-screen lg:pt-0"
          style={{ paddingTop: "calc(3.5rem + env(safe-area-inset-top))" } as React.CSSProperties}
        >
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </main>
        <ChatWidget />
      </div>
    </ProtectedRoute>
  )
}
