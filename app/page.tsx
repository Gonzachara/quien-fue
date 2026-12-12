"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import AuthScreen from "@/components/auth-screen"
import { setupAuthListener, getSession } from "@/lib/auth"
import LoadingSpinner from "@/components/loading-spinner"

export default function Home() {
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    let isMounted = true

    const checkSession = async () => {
      try {
        const session = await getSession()
        if (!session) {
          if (isMounted) setIsLoading(false)
          return
        }

        // Check if there's a redirect after login
        const redirectPath = localStorage.getItem("redirectAfterLogin")
        if (redirectPath) {
          localStorage.removeItem("redirectAfterLogin")
          router.push(redirectPath)
        } else {
          router.push("/menu")
        }
      } catch (error) {
        console.error("Error checking session:", error)
        if (isMounted) setIsLoading(false)
      }
    }

    checkSession()

    const unsubscribe = setupAuthListener((user) => {
      if (!isMounted) return

      if (user) {
        // Check if there's a redirect after login
        const redirectPath = localStorage.getItem("redirectAfterLogin")
        if (redirectPath) {
          localStorage.removeItem("redirectAfterLogin")
          router.push(redirectPath)
        } else {
          router.push("/menu")
        }
      } else {
        setIsLoading(false)
      }
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [router])

  if (isLoading) {
    return <LoadingSpinner />
  }

  return <AuthScreen />
}

