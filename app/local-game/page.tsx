"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import LocalGameSetup from "@/components/local-game-setup"
import { getSession } from "@/lib/auth"

export default function LocalGamePage() {
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const session = await getSession()
      if (!session) {
        router.push("/")
      } else {
        setIsLoading(false)
      }
    }

    checkSession()
  }, [router])

  if (isLoading) {
    return <div>Cargando...</div>
  }

  return <LocalGameSetup />
}

