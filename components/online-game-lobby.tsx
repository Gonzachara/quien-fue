"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import { ChevronLeft, Copy, Share2, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { User } from "firebase/auth"
import { createGameRoom, joinGameRoom } from "@/lib/game"
import { ThemeToggle } from "@/components/theme-toggle"
import { toast } from "@/components/ui/use-toast"

interface OnlineGameLobbyProps {
  user: User
}

export default function OnlineGameLobby({ user }: OnlineGameLobbyProps) {
  const router = useRouter()
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)
  const [roomCode, setRoomCode] = useState("")
  const [error, setError] = useState("")
  const [isNavigating, setIsNavigating] = useState(false)

  // Use useCallback to prevent recreation of these functions on each render
  const handleBack = useCallback(() => {
    if (isNavigating) return
    setIsNavigating(true)
    router.push("/menu")
  }, [router, isNavigating])

  const handleCreateRoom = useCallback(async () => {
    if (isCreating || isNavigating) return
    setIsCreating(true)
    setError("")

    try {
      const generatedCode = Math.random().toString(36).substring(2, 8).toUpperCase()
      await createGameRoom(generatedCode, user)
      setIsNavigating(true)
      router.push(`/online-game/${generatedCode}`)
    } catch (error) {
      console.error("Error creating room", error)
      setError("Error al crear la sala. Inténtalo de nuevo.")
      setIsCreating(false)
    }
  }, [router, user, isCreating, isNavigating])

  const handleJoinRoom = useCallback(async () => {
    if (!roomCode.trim()) {
      setError("Ingresa un código de sala")
      return
    }

    if (isJoining || isNavigating) return
    setIsJoining(true)
    setError("")

    try {
      const exists = await joinGameRoom(roomCode.trim().toUpperCase(), user)
      if (!exists) {
        setError("La sala no existe o ya ha comenzado el juego")
        setIsJoining(false)
        return
      }
      setIsNavigating(true)
      router.push(`/online-game/${roomCode.trim().toUpperCase()}`)
    } catch (error) {
      console.error("Error joining room", error)
      setError("Error al unirse a la sala. Inténtalo de nuevo.")
      setIsJoining(false)
    }
  }, [router, user, roomCode, isJoining, isNavigating])

  const handleCopyCode = async () => {
    if (!roomCode.trim()) {
      setError("Ingresa un código de sala primero")
      return
    }

    try {
      await navigator.clipboard.writeText(roomCode.trim().toUpperCase())
      toast({
        title: "Código copiado",
        description: "El código ha sido copiado al portapapeles",
        duration: 3000,
      })
    } catch (error) {
      console.error("Error copying code", error)
      setError("No se pudo copiar el código")
    }
  }

  const handleShare = () => {
    if (!roomCode.trim()) {
      setError("Ingresa un código de sala primero")
      return
    }

    const formattedCode = roomCode.trim().toUpperCase()
    const shareUrl = `${window.location.origin}/join-game?code=${formattedCode}`

    if (navigator.share) {
      navigator
        .share({
          title: "¡Únete a mi sala de Quién Fue!",
          text: `Únete a mi sala de Quién Fue con el código: ${formattedCode}`,
          url: shareUrl,
        })
        .catch((error) => console.error("Error compartiendo:", error))
    } else {
      // Copiar al portapapeles si Web Share API no está disponible
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          toast({
            title: "Enlace copiado",
            description: "El enlace ha sido copiado al portapapeles",
            duration: 3000,
          })
        })
        .catch((err) => {
          console.error("Error al copiar:", err)
          setError("No se pudo copiar el enlace")
        })
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200">
      <header className="p-4 flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2" disabled={isNavigating}>
            <ChevronLeft size={24} />
          </Button>
          <h1 className="text-xl font-bold">Modo Online</h1>
        </div>
        <ThemeToggle />
      </header>

      <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Jugá con amigos</h2>
          <p className="text-gray-600 dark:text-gray-400">Creá una sala o unite a una existente para jugar en línea</p>
        </div>

        <div className="space-y-8">
          <motion.div whileHover={{ scale: 1.02 }} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <Users size={24} className="mr-2 text-[#e23e4f]" />
              Crear una sala
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Creá una nueva sala y compartí el código con tus amigos
            </p>
            <Button
              onClick={handleCreateRoom}
              disabled={isCreating || isNavigating}
              className="w-full py-4 bg-gradient-to-r from-[#e23e4f] to-[#ff6b6b] rounded-xl shadow text-white font-medium"
            >
              {isCreating ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Creando sala...
                </>
              ) : (
                "Crear sala"
              )}
            </Button>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} className="p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md">
            <h3 className="text-xl font-bold mb-4 flex items-center">
              <Share2 size={24} className="mr-2 text-blue-500" />
              Unirse a una sala
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Ingresá el código de 6 caracteres para unirte a una sala
            </p>
            <div className="flex mb-4">
              <Input
                type="text"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="Código de sala"
                className="flex-1 mr-2 text-center text-lg uppercase bg-white dark:bg-gray-700"
                maxLength={6}
              />
              <Button
                variant="outline"
                size="icon"
                onClick={handleCopyCode}
                className="h-10 w-10 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                <Copy size={18} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={handleShare}
                className="h-10 w-10 ml-2 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                <Share2 size={18} />
              </Button>
            </div>
            <Button
              onClick={handleJoinRoom}
              disabled={isJoining || isNavigating || !roomCode.trim()}
              className="w-full py-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow text-white font-medium"
            >
              {isJoining ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                  Uniéndose...
                </>
              ) : (
                "Unirse a la sala"
              )}
            </Button>
          </motion.div>
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mt-4 text-red-500 text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg"
          >
            {error}
          </motion.p>
        )}
      </main>
    </div>
  )
}

