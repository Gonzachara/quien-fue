"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { safeSignOut } from "@/lib/firebase-utils"
import type { User } from "firebase/auth"
import { LogOut } from "lucide-react"
import { toast } from "@/components/ui/use-toast"

interface MainMenuProps {
  user: User
}

export default function MainMenu({ user }: MainMenuProps) {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isNavigating, setIsNavigating] = useState(false)
  const [imageError, setImageError] = useState(false)

  // Limpiar estados al desmontar
  useEffect(() => {
    return () => {
      setIsLoading(false)
      setIsNavigating(false)
    }
  }, [])

  // Prevenir múltiples intentos de navegación
  const handleLocalMode = () => {
    if (isLoading || isNavigating) return
    setIsNavigating(true)

    try {
      router.push("/local-game")
    } catch (error) {
      console.error("Error navegando a modo local:", error)
      setIsNavigating(false)
      toast({
        title: "Error de navegación",
        description: "No se pudo navegar al modo local. Intenta de nuevo.",
        variant: "destructive",
      })
    }
  }

  const handleOnlineMode = () => {
    if (isLoading || isNavigating) return
    setIsNavigating(true)

    try {
      router.push("/online-game")
    } catch (error) {
      console.error("Error navegando a modo online:", error)
      setIsNavigating(false)
      toast({
        title: "Error de navegación",
        description: "No se pudo navegar al modo online. Intenta de nuevo.",
        variant: "destructive",
      })
    }
  }

  const handleSignOut = async () => {
    if (isLoading || isNavigating) return
    setIsLoading(true)

    try {
      // Usar la función segura para cerrar sesión
      const success = await safeSignOut()
      if (success) {
        setIsNavigating(true)
        router.push("/")
      } else {
        throw new Error("No se pudo cerrar sesión")
      }
    } catch (error) {
      console.error("Error al cerrar sesión:", error)
      setIsLoading(false)
      toast({
        title: "Error al cerrar sesión",
        description: "No se pudo cerrar la sesión. Intenta de nuevo.",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100">
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center justify-center w-full"></div>
        <div className="flex items-center">
          <div className="flex items-center mr-4">
            <div className="w-8 h-8 rounded-full overflow-hidden mr-2 bg-gray-200">
              {/* Manejar errores de imagen */}
              {!imageError ? (
                <Image
                  src="/usuario.png"
                  alt={user.displayName || "Usuario"}
                  width={32}
                  height={32}
                  className="object-cover"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-300 text-gray-600">
                  {(user.displayName || "U").charAt(0)}
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700 hidden sm:inline">{user.displayName || "Usuario"}</span>
          </div>
          <button
            onClick={handleSignOut}
            disabled={isLoading || isNavigating}
            className="p-2 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <LogOut size={20} className="text-[#e23e4f]" />
          </button>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col p-0 items-center justify-start"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8 flex flex-col items-center"
        >
          <div className="w-52 h-24 flex items-center justify-center relative">
            {/* Manejar errores de imagen */}
            <Image
              src="/logo.png"
              alt="¿Quién fue? Logo"
              fill
              className="object-contain"
              onError={(e) => {
                // Fallback a un texto si la imagen falla
                const target = e.target as HTMLElement
                if (target.parentElement) {
                  target.parentElement.innerHTML = '<div class="text-2xl font-bold text-center">¿Quién fue?</div>'
                }
              }}
            />
          </div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-4">Elige un modo de juego</h2>
            <p className="text-gray-600">Jugá con amigos en el mismo dispositivo o unite a una sala en línea</p>
          </div>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleLocalMode}
              disabled={isLoading || isNavigating}
              className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg text-white font-medium text-lg flex items-center justify-center space-x-2 transition-all duration-200 disabled:opacity-70"
            >
              <span>Modo Local</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOnlineMode}
              disabled={isLoading || isNavigating}
              className="w-full py-4 px-20 bg-gradient-to-r from-[#e23e4f] to-[#ff6b6b] rounded-xl shadow-lg text-white font-medium text-lg flex items-center justify-center space-x-2 transition-all duration-200 disabled:opacity-70"
            >
              <span>Modo Online</span>
            </motion.button>
          </div>
        </motion.div>
      </motion.main>
    </div>
  )
}

