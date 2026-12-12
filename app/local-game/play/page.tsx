"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import LocalGame from "@/components/local-game"

interface Player {
  id: number
  name: string
  score: number
}

export default function LocalGamePlayPage() {
  const [players, setPlayers] = useState<Player[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const storedPlayers = localStorage.getItem("localGamePlayers")
    if (storedPlayers) {
      const playerNames = JSON.parse(storedPlayers) as string[]
      const formattedPlayers: Player[] = playerNames.map((name, index) => ({
        id: index + 1,
        name,
        score: 0,
      }))
      setPlayers(formattedPlayers)
      setIsLoading(false)
    } else {
      router.push("/local-game")
    }
  }, [router])

  if (isLoading) {
    return <div>Cargando juego...</div>
  }

  return <LocalGame players={players} />
}

