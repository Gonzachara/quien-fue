"use client"

import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { signOut } from "@/lib/auth"
import { LogOut, Users, User } from "lucide-react"
import { auth } from "@/lib/firebase"
import { ThemeToggle } from "@/components/theme-toggle"

export default function MenuPage() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [signOutLoading, setSignOutLoading] = useState(false)

  useEffect(() => {
    // Verificar si hay un usuario autenticado
    const checkAuth = () => {
      const currentUser = auth.currentUser
      if (currentUser) {
        setUser(currentUser)
        setIsLoading(false)
      } else {
        // Si no hay usuario, redirigir a la página de inicio
        router.push("/")
      }
    }

    // Ejecutar después del montaje del componente
    const timer = setTimeout(checkAuth, 0)
    return () => clearTimeout(timer)
  }, [router])

  const handleLocalMode = () => {
    router.push("/local-game")
  }

  const handleOnlineMode = () => {
    router.push("/online-game")
  }

  const handleProfile = () => {
    router.push("/profile")
  }

  const handleSignOut = async () => {
    setSignOutLoading(true)
    try {
      await signOut()
      router.push("/")
    } catch (error) {
      console.error("Error signing out:", error)
    } finally {
      setSignOutLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-500 border-t-transparent"></div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 transition-colors duration-200">
      <header className="p-4 flex justify-between items-center">
        <div className="flex items-center justify-start w-full">
          {/* Espacio para logo o título si es necesario */}
        </div>
        <div className="flex items-center">
          <div className="flex items-center mr-4 cursor-pointer" onClick={handleProfile}>
            <div className="w-8 h-8 rounded-full overflow-hidden mr-2">
              {user?.photoURL ? (
                <Image
                  src={user.photoURL || "/placeholder.svg"}
                  alt={user?.displayName || "Usuario"}
                  width={32}
                  height={32}
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-300">{user?.displayName?.charAt(0) || "U"}</span>
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 hidden sm:inline">{user?.displayName || "Usuario"}</span>
          </div>
          <ThemeToggle />
          <button
            onClick={handleSignOut}
            disabled={signOutLoading}
            className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors ml-2"
          >
            <LogOut size={20} className="text-[#e23e4f] dark:text-[#ff6b6b]" />
          </button>
        </div>
      </header>

      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 flex flex-col p-6 items-center justify-start"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md space-y-8 flex flex-col items-center"
        >
          <div className="w-52 h-24 flex items-center justify-center relative">
            <Image
              src="/logo_definitivo.png?height=102&width=512"
              alt="¿Quién fue? Logo"
              width={208}
              height={96}
              className="object-contain"
            />
          </div>
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 dark:text-gray-100 mb-4">Elige un modo de juego</h2>
            <p className="text-gray-600 dark:text-gray-400">Jugá con amigos en el mismo dispositivo o unite a una sala en línea</p>
          </div>

          <div className="space-y-4">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleLocalMode}
              className="w-full py-4 px-6 bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-600 dark:to-blue-700 rounded-xl shadow-lg text-white font-medium text-lg flex items-center justify-center space-x-2 transition-all duration-200"
            >
              <User size={24} />
              <span>Modo Local</span>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleOnlineMode}
              className="w-full py-4 px-20 bg-gradient-to-r from-[#e23e4f] to-[#ff6b6b] dark:from-[#e23e4f] dark:to-[#e23e4f] rounded-xl shadow-lg text-white font-medium text-lg flex items-center justify-center space-x-2 transition-all duration-200"
            >
              <Users size={24} />
              <span>Modo Online</span>
            </motion.button>
          </div>
        </motion.div>
      </motion.main>
    </div>
  )
}