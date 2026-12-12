"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { useRouter } from "next/navigation"
import { ChevronLeft, Plus, Trash2, Play, Users } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import Image from "next/image"
import usuarioImg from "../public/usuario.png"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { ThemeToggle } from "@/components/theme-toggle"

export default function LocalGameSetup() {
  const [players, setPlayers] = useState<string[]>([])
  const [newPlayer, setNewPlayer] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [totalRounds, setTotalRounds] = useState(5)
  const router = useRouter()

  const handleAddPlayer = () => {
    if (newPlayer.trim() === "") {
      setError("El nombre del jugador no puede estar vacío")
      return
    }

    if (players.includes(newPlayer.trim())) {
      setError("Este jugador ya ha sido añadido")
      return
    }

    setPlayers([...players, newPlayer.trim()])
    setNewPlayer("")
    setError(null)
  }

  const handleRemovePlayer = (index: number) => {
    const newPlayers = [...players]
    newPlayers.splice(index, 1)
    setPlayers(newPlayers)
  }

  const handleStartGame = () => {
    if (players.length < 3) {
      setError("Se necesitan al menos 3 jugadores para comenzar el juego")
      return
    }

    // Guardar los jugadores y el número de rondas en localStorage
    localStorage.setItem("localGamePlayers", JSON.stringify(players))
    localStorage.setItem("localGameTotalRounds", totalRounds.toString())

    // Navegar a la página de juego local
    router.push("/local-game/play")
  }

  const handleBack = () => {
    // Cambio aquí: en lugar de router.back(), navegar a "/menu"
    router.push("/menu")
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200">
      <header className="p-4 flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
            <ChevronLeft size={24} />
          </Button>
          <h1 className="text-xl font-bold">Modo Local</h1>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center">
            <Users size={20} className="mr-2" />
            <span>{players.length}</span>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="flex-1 p-4 max-w-2xl mx-auto w-full">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-300 p-4 rounded-lg mb-4"
          >
            {error}
          </motion.div>
        )}

        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold mb-4">Configurar jugadores</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-4">Añadí al menos 3 jugadores para comenzar el juego</p>

            <div className="flex mb-6">
              <Input
                type="text"
                value={newPlayer}
                onChange={(e) => setNewPlayer(e.target.value)}
                placeholder="Nombre del jugador"
                className="flex-1 mr-2 bg-white dark:bg-gray-800"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleAddPlayer()
                  }
                }}
              />
              <Button onClick={handleAddPlayer} size="icon">
                <Plus size={20} />
              </Button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              <AnimatePresence>
                {players.map((player, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                  >
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full overflow-hidden mr-3 bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                        <Image src={usuarioImg || "/placeholder.svg"} alt="User" width={32} height={32} className="object-cover" />
                      </div>
                      <span className="font-medium">{player}</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemovePlayer(index)}
                      className="h-8 w-8 text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                    >
                      <Trash2 size={18} />
                    </Button>
                  </motion.div>
                ))}
              </AnimatePresence>
              {players.length === 0 && <p className="text-gray-400 dark:text-gray-500 text-center py-4">No hay jugadores añadidos</p>}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <h2 className="text-xl font-bold mb-4">Configuración del juego</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="rounds">Número de rondas</Label>
                <Select value={totalRounds.toString()} onValueChange={(value) => setTotalRounds(parseInt(value))}>
                  <SelectTrigger id="rounds" className="bg-white dark:bg-gray-800">
                    <SelectValue placeholder="Selecciona el número de rondas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="1">1 ronda</SelectItem>
                    <SelectItem value="3">3 rondas</SelectItem>
                    <SelectItem value="5">5 rondas</SelectItem>
                    <SelectItem value="7">7 rondas</SelectItem>
                    <SelectItem value="10">10 rondas</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <Button
            onClick={handleStartGame}
            disabled={players.length < 3}
            className="w-full py-6 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 dark:from-blue-600 dark:to-blue-700 dark:hover:from-blue-700 dark:hover:to-blue-800 rounded-xl shadow-lg text-white font-medium text-lg flex items-center justify-center space-x-2"
          >
            <Play size={20} className="mr-2" />
            Comenzar Juego
          </Button>
        </div>
      </main>
    </div>
  )
}