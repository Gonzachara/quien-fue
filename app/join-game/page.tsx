"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { joinGameRoom } from "@/lib/game"
import { auth } from "@/lib/firebase"
import { signInWithGoogle } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { Loader2, LogIn } from "lucide-react"

export default function JoinGamePage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const [error, setError] = useState("")
  const [roomCode, setRoomCode] = useState<string | null>(null)
  const [needsAuth, setNeedsAuth] = useState(false)

  useEffect(() => {
    // Verificar que searchParams no sea null antes de usarlo
    if (!searchParams) {
      setIsLoading(false)
      setError("Error al cargar los parámetros de la URL")
      return
    }

    const code = searchParams.get("code")
    if (!code) {
      setError("No se proporcionó un código de sala")
      setIsLoading(false)
      return
    }

    setRoomCode(code)

    // Configurar el listener de autenticación
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        // Usuario autenticado, intentar unirse a la sala
        try {
          setIsLoading(true)
          const success = await joinGameRoom(code, user)
          if (success) {
            router.push(`/online-game/room/${code}`)
          } else {
            setError("No se pudo unir a la sala. La sala puede estar llena o el juego ya ha comenzado.")
            setIsLoading(false)
          }
        } catch (error) {
          console.error("Error al unirse a la sala:", error)
          setError("Error al unirse a la sala")
          setIsLoading(false)
        }
      } else {
        // Usuario no autenticado, mostrar opción para iniciar sesión
        setNeedsAuth(true)
        setIsLoading(false)
      }
    })

    return () => unsubscribe()
  }, [router, searchParams])

  const handleLogin = async () => {
    try {
      setIsAuthenticating(true)
      await signInWithGoogle()
      // No necesitamos hacer nada más aquí, el listener de autenticación se encargará de redirigir
    } catch (error) {
      console.error("Error al iniciar sesión:", error)
      setError("Error al iniciar sesión. Por favor, inténtalo de nuevo.")
      setIsAuthenticating(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800">
      <div className="w-full max-w-md p-8 bg-white dark:bg-gray-800 rounded-xl shadow-md">
        <h1 className="text-2xl font-bold text-center mb-6 text-gray-800 dark:text-gray-200">Unirse a la sala</h1>

        {isLoading && !needsAuth ? (
          <div className="flex flex-col items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500 mb-4" />
            <p className="text-gray-600 dark:text-gray-400">Conectando a la sala...</p>
          </div>
        ) : needsAuth ? (
          <div className="space-y-6">
            <p className="text-center text-gray-600 dark:text-gray-400">
              Para unirte a la sala <span className="font-bold">{roomCode}</span>, primero debes iniciar sesión.
            </p>
            <Button
              onClick={handleLogin}
              disabled={isAuthenticating}
              className="w-full flex items-center justify-center"
            >
              {isAuthenticating ? (
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
              ) : (
                <LogIn className="h-5 w-5 mr-2" />
              )}
              {isAuthenticating ? "Iniciando sesión..." : "Iniciar sesión con Google"}
            </Button>
          </div>
        ) : error ? (
          <div className="space-y-4">
            <div className="p-4 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg">{error}</div>
            <Button onClick={() => router.push("/online-game")} className="w-full">
              Volver al menú
            </Button>
          </div>
        ) : null}
      </div>
    </div>
  )
}

