"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import OnlineGameLobby from "@/components/online-game-lobby"
import { getSession } from "@/lib/auth"
import { User } from "firebase/auth" // Importamos el tipo User de Firebase

export default function OnlineGamePage() {
  const [user, setUser] = useState<User | null>(null) // Tipamos user como User | null
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const checkSession = async () => {
      const session = await getSession()
      if (!session) {
        router.push("/")
      } else {
        setUser(session.user) // session.user es de tipo User
        setIsLoading(false)
      }
    }

    checkSession()
  }, [router])

  if (isLoading) {
    return <div>Cargando...</div>
  }

  // Aseguramos que user no sea null antes de pasar a OnlineGameLobby
  if (!user) {
    return null // O podrías redirigir nuevamente aquí si lo prefieres
  }

  return <OnlineGameLobby user={user} />
}