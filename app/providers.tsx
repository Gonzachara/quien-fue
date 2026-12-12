"use client"

import type React from "react"

import { ThemeProvider } from "@/context/theme-context"

export function Providers({ children }: { children: React.ReactNode }) {
  return <ThemeProvider>{children}</ThemeProvider>
}

