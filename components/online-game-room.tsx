    "use client"

    import { useState, useEffect } from "react"
    import { useRouter } from "next/navigation"
    import { motion, AnimatePresence } from "framer-motion"
    import Image from "next/image"
    import { ChevronLeft, Users, Send, Trophy, Copy, Share2, Settings } from "lucide-react"
    import { Button } from "@/components/ui/button"
    import type { User } from "firebase/auth"
    import {
    startGame,
    submitAnswer,
    submitGuess,
    startNewRound,
    endGame,
    leaveGameRoom,
    updateTotalRounds,
    } from "@/lib/game"
    import { ThemeToggle } from "@/components/theme-toggle"
    import { toast } from "@/components/ui/use-toast"
    import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    } from "@/components/ui/dialog"
    import { Input } from "@/components/ui/input"
    import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
    import { Label } from "@/components/ui/label"

    interface OnlineGameRoomProps {
    user: User
    roomData: any
    roomCode: string
    }

    export default function OnlineGameRoom({ user, roomData, roomCode }: OnlineGameRoomProps) {
    const router = useRouter()
    const [currentAnswer, setCurrentAnswer] = useState("")
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [currentGuesses, setCurrentGuesses] = useState<Record<string, string>>({})
    const [showShareDialog, setShowShareDialog] = useState(false)
    const [showSettingsDialog, setShowSettingsDialog] = useState(false)
    const [totalRounds, setTotalRounds] = useState(roomData.totalRounds || 5)
    const [selectedRounds, setSelectedRounds] = useState(roomData.totalRounds?.toString() || "5")
    const [shareLink, setShareLink] = useState("")

    const isHost = roomData.players[user.uid]?.isHost || false
    const currentPhase = roomData.phase || "waiting"
    const hasAnswered = roomData.answers?.[user.uid]
    const hasGuessed = roomData.guesses?.[user.uid]
    const playerCount = Object.keys(roomData.players || {}).length
    const currentRound = roomData.currentRound || 0
    const maxRounds = roomData.totalRounds || 5

    useEffect(() => {
        // Generar el enlace para compartir
        if (typeof window !== "undefined") {
        const baseUrl = window.location.origin
        setShareLink(`${baseUrl}/join-game?code=${roomCode}`)
        }

        // Actualizar el estado de totalRounds y selectedRounds cuando cambie en roomData
        if (roomData.totalRounds) {
        setTotalRounds(roomData.totalRounds)
        setSelectedRounds(roomData.totalRounds.toString())
        }
    }, [roomCode, roomData.totalRounds])

    const handleBack = async () => {
        if (confirm("¿Estás seguro de que quieres salir de la sala?")) {
        try {
            await leaveGameRoom(roomCode, user.uid)
            router.push("/online-game")
        } catch (error) {
            console.error("Error al salir de la sala:", error)
        }
        }
    }

    const handleStartGame = async () => {
        if (playerCount < 3) {
        setError("Se necesitan al menos 3 jugadores para comenzar")
        return
        }

        setIsLoading(true)
        setError("")
        try {
        await startGame(roomCode)
        } catch (error) {
        setError("Error al iniciar el juego")
        } finally {
        setIsLoading(false)
        }
    }

    const handleCopyCode = async () => {
        try {
        await navigator.clipboard.writeText(roomCode)
        toast({
            title: "Código copiado",
            description: "El código de la sala ha sido copiado al portapapeles",
            duration: 3000,
        })
        } catch (error) {
        toast({
            title: "Error al copiar",
            description: "No se pudo copiar el código",
            variant: "destructive",
            duration: 3000,
        })
        }
    }

    const handleCopyLink = async () => {
        try {
        await navigator.clipboard.writeText(shareLink)
        toast({
            title: "Enlace copiado",
            description: "El enlace ha sido copiado al portapapeles",
            duration: 3000,
        })
        setShowShareDialog(false)
        } catch (error) {
        toast({
            title: "Error al copiar",
            description: "No se pudo copiar el enlace",
            variant: "destructive",
            duration: 3000,
        })
        }
    }

    const handleShare = () => {
        if (navigator.share) {
        navigator
            .share({
            title: "¡Únete a mi sala de Quién Fue!",
            text: `Únete a mi sala de Quién Fue con el código: ${roomCode}`,
            url: shareLink,
            })
            .catch((error) => console.error("Error compartiendo:", error))
        } else {
        setShowShareDialog(true)
        }
    }

    const handleSubmitAnswer = async () => {
        if (!currentAnswer.trim()) return
        setIsLoading(true)
        setError("")
        try {
        await submitAnswer(roomCode, user.uid, currentAnswer.trim())
        setCurrentAnswer("")
        } catch (error) {
        setError("Error al enviar la respuesta")
        } finally {
        setIsLoading(false)
        }
    }

    const handleSubmitGuess = async (guessedUserId: string) => {
        setIsLoading(true)
        setError("")
        try {
        await submitGuess(roomCode, user.uid, guessedUserId)
        } catch (error) {
        setError("Error al enviar la suposición")
        } finally {
        setIsLoading(false)
        }
    }

    const handleNextRound = async () => {
        setIsLoading(true)
        setError("")
        try {
        await startNewRound(roomCode)
        } catch (error) {
        setError("Error al iniciar la siguiente ronda")
        } finally {
        setIsLoading(false)
        }
    }

    const handleEndGame = async () => {
        if (!confirm("¿Estás seguro de que quieres finalizar el juego?")) return

        setIsLoading(true)
        setError("")
        try {
        await endGame(roomCode)
        router.push("/online-game")
        } catch (error) {
        setError("Error al finalizar el juego")
        setIsLoading(false)
        }
    }

    const handleUpdateSettings = async () => {
        if (!isHost) return

        setIsLoading(true)
        try {
        // Convertir selectedRounds a número
        const numRounds = Number.parseInt(selectedRounds)

        // Actualizar el estado local y luego enviar al servidor
        setTotalRounds(numRounds)
        await updateTotalRounds(roomCode, numRounds)

        toast({
            title: "Configuración actualizada",
            description: `El juego tendrá ${numRounds} rondas`,
            duration: 3000,
        })
        setShowSettingsDialog(false)
        } catch (error) {
        setError("Error al actualizar la configuración")
        } finally {
        setIsLoading(false)
        }
    }

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200">
        <header className="p-4">
            <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
                <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
                <ChevronLeft size={24} />
                </Button>
                <h1 className="text-xl font-bold">Sala: {roomCode}</h1>
            </div>
            <ThemeToggle />
            </div>

            {/* Buttons row - below the room code */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
            {isHost && currentPhase === "waiting" && (
                <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettingsDialog(true)}
                className="flex-grow sm:flex-grow-0 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:text-gray-800"
                >
                <Settings size={16} className="mr-2" /> Configuración
                </Button>
            )}
            <Button
                variant="outline"
                size="sm"
                onClick={handleCopyCode}
                className="flex-grow sm:flex-grow-0 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:text-gray-800"
            >
                <Copy size={16} className="mr-2" /> Copiar Código
            </Button>
            <Button
                variant="outline"
                size="sm"
                onClick={handleShare}
                className="flex-grow sm:flex-grow-0 dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:text-gray-800"
            >
                <Share2 size={16} className="mr-2" /> Compartir
            </Button>
            <div className="flex items-center ml-auto">
                <Users size={20} className="text-gray-600 dark:text-gray-400 mr-2" />
                <span className="text-gray-600 dark:text-gray-400">{playerCount}</span>
            </div>
            </div>
        </header>

        <main className="flex-1 p-4 max-w-4xl mx-auto w-full">
            {error && (
            <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-50 dark:bg-red-900/30 text-red-500 dark:text-red-400 p-4 rounded-lg mb-4"
            >
                {error}
            </motion.div>
            )}

            {currentPhase !== "waiting" && (
            <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm mb-4 flex justify-between items-center">
                <div className="flex items-center">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">Ronda:</span>
                <span className="font-bold">
                    {currentRound} / {maxRounds}
                </span>
                </div>
                <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                Fase:{" "}
                {currentPhase === "answering"
                    ? "Respuestas"
                    : currentPhase === "guessing"
                    ? "Adivinanzas"
                    : currentPhase === "results"
                        ? "Resultados"
                        : ""}
                </div>
            </div>
            )}

            <div className="grid md:grid-cols-[1fr,300px] gap-6">
            <div className="space-y-6">
                {/* Fase de espera */}
                {currentPhase === "waiting" && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4">
                    Esperando jugadores
                    <div className="flex justify-center mt-2">
                        <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Number.POSITIVE_INFINITY, repeatType: "loop", duration: 0.6 }}
                        className="text-2xl"
                        >
                        .
                        </motion.span>
                        <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Number.POSITIVE_INFINITY, repeatType: "loop", duration: 0.6, delay: 0.2 }}
                        className="text-2xl"
                        >
                        .
                        </motion.span>
                        <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ repeat: Number.POSITIVE_INFINITY, repeatType: "loop", duration: 0.6, delay: 0.4 }}
                        className="text-2xl"
                        >
                        .
                        </motion.span>
                    </div>
                    </h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Se necesitan al menos 3 jugadores para comenzar.
                    </p>
                    <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg mb-4">
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Configuración del juego:</p>
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Número de rondas:</span>
                        <span className="font-bold">{totalRounds}</span>
                    </div>
                    </div>
                    {isHost && (
                    <Button onClick={handleStartGame} disabled={isLoading || playerCount < 3} className="w-full">
                        {isLoading ? "Iniciando..." : "Comenzar juego"}
                    </Button>
                    )}
                </div>
                )}

                {/* Fase de respuestas */}
                {currentPhase === "answering" && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4">Pregunta:</h2>
                    <p className="text-lg mb-6">{roomData.currentQuestion}</p>

                    {!hasAnswered ? (
                    <>
                        <textarea
                        value={currentAnswer}
                        onChange={(e) => setCurrentAnswer(e.target.value)}
                        placeholder="Escribe tu respuesta aquí..."
                        className="w-full p-4 border border-gray-200 dark:border-gray-700 rounded-lg mb-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                        />
                        <Button
                        onClick={handleSubmitAnswer}
                        disabled={isLoading || !currentAnswer.trim()}
                        className="w-full"
                        >
                        {isLoading ? "Enviando..." : "Enviar respuesta"}
                        <Send size={16} className="ml-2" />
                        </Button>
                    </>
                    ) : (
                    <div className="text-center text-gray-600 dark:text-gray-400 p-6">
                        <p>Has enviado tu respuesta</p>
                        <p className="text-sm mt-2">
                        Esperando a los demás jugadores...
                        <div className="flex justify-center mt-2">
                            <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ repeat: Number.POSITIVE_INFINITY, repeatType: "loop", duration: 0.6 }}
                            className="text-2xl"
                            >
                            .
                            </motion.span>
                            <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                                repeat: Number.POSITIVE_INFINITY,
                                repeatType: "loop",
                                duration: 0.6,
                                delay: 0.2,
                            }}
                            className="text-2xl"
                            >
                            .
                            </motion.span>
                            <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{
                                repeat: Number.POSITIVE_INFINITY,
                                repeatType: "loop",
                                duration: 0.6,
                                delay: 0.4,
                            }}
                            className="text-2xl"
                            >
                            .
                            </motion.span>
                        </div>
                        </p>
                    </div>
                    )}
                </div>
                )}

                {/* Fase de adivinanzas */}
                {currentPhase === "guessing" && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <h2 className="text-xl font-bold mb-4">¿Quién lo dijo?</h2>
                    <p className="text-lg mb-2">{roomData.currentQuestion}</p>

                    {!hasGuessed && (
                    <div className="space-y-4 mt-6">
                        {Object.values(roomData.answers || {})
                        .filter((answer: any) => answer.userId !== user.uid)
                        .map((answer: any) => (
                            <motion.div
                            key={answer.userId}
                            whileHover={{ scale: 1.02 }}
                            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-700"
                            >
                            <p className="text-lg mb-3">"{answer.answer}"</p>
                            <Button
                                onClick={() => handleSubmitGuess(answer.userId)}
                                disabled={isLoading}
                                className="w-full"
                            >
                                Elegir esta respuesta
                            </Button>
                            </motion.div>
                        ))}
                    </div>
                    )}
                </div>
                )}

                {/* Fase de resultados */}
                {currentPhase === "results" && (
                <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
                    <div className="flex items-center mb-6">
                    <Trophy size={24} className="text-yellow-500 mr-2" />
                    <h2 className="text-xl font-bold">Resultados de la ronda</h2>
                    </div>

                    <div className="space-y-6">
                    <div className="grid gap-4">
                        {Object.entries(roomData.scores || {})
                        .sort(([, a]: any, [, b]: any) => b - a)
                        .map(([playerId, score]: [string, any], index) => (
                            <motion.div
                            key={playerId}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            className={`flex items-center justify-between p-4 rounded-lg ${
                                index === 0
                                ? "bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800/50"
                                : index === 1
                                    ? "bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-700"
                                    : index === 2
                                    ? "bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800/50"
                                    : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
                            }`}
                            >
                            <div className="flex items-center">
                                <div className="w-8 h-8 rounded-full overflow-hidden mr-3 bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                {roomData.players[playerId].photoURL ? (
                                    <Image
                                    src={roomData.players[playerId].photoURL || "/placeholder.svg?height=32&width=32"}
                                    alt={roomData.players[playerId].name}
                                    width={32}
                                    height={32}
                                    className="object-cover"
                                    unoptimized
                                    />
                                ) : (
                                    <span className="text-sm font-medium">{roomData.players[playerId].name.charAt(0)}</span>
                                )}
                                </div>
                                <span className="font-medium">{roomData.players[playerId].name}</span>
                            </div>
                            <span className="font-bold">{score} pts</span>
                            </motion.div>
                        ))}
                    </div>

                    {isHost && (
                        <div className="flex gap-4 mt-8">
                        <Button onClick={handleNextRound} disabled={isLoading} className="flex-1">
                            {currentRound >= maxRounds ? "Ver resultados finales" : "Siguiente ronda"}
                        </Button>
                        <Button onClick={handleEndGame} disabled={isLoading} variant="outline" className="flex-1">
                            Finalizar juego
                        </Button>
                        </div>
                    )}
                    </div>
                </div>
                )}
            </div>

            {/* Panel lateral de jugadores */}
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md h-fit">
                <h3 className="text-lg font-bold mb-4 flex items-center">
                <Users size={20} className="mr-2" />
                Jugadores
                </h3>
                <div className="space-y-3">
                <AnimatePresence>
                    {Object.values(roomData.players || {}).map((player: any) => (
                    <motion.div
                        key={player.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex items-center p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <div className="w-8 h-8 rounded-full overflow-hidden mr-3 bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                        {player.photoURL ? (
                            <Image
                            src={player.photoURL || "/placeholder.svg?height=32&width=32"}
                            alt={player.name}
                            width={32}
                            height={32}
                            className="object-cover"
                            unoptimized
                            />
                        ) : (
                            <span className="text-sm font-medium">{player.name.charAt(0)}</span>
                        )}
                        </div>
                        <div>
                        <p className="font-medium">{player.name}</p>
                        {player.isHost && <span className="text-xs text-gray-500 dark:text-gray-400">Anfitrión</span>}
                        </div>
                    </motion.div>
                    ))}
                </AnimatePresence>
                </div>
            </div>
            </div>
        </main>

        {/* Diálogo para compartir enlace */}
        <Dialog open={showShareDialog} onOpenChange={setShowShareDialog}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">
            <DialogHeader>
                <DialogTitle>Compartir sala</DialogTitle>
                <DialogDescription>Comparte este enlace con tus amigos para que se unan a la sala</DialogDescription>
            </DialogHeader>
            <div className="flex flex-col space-y-4 mt-4">
                <div className="flex items-center">
                <Input value={shareLink} readOnly className="mr-2 flex-grow bg-white dark:bg-gray-700" />
                <Button size="sm" onClick={handleCopyLink}>
                    <Copy size={16} />
                </Button>
                </div>
                <Button onClick={() => setShowShareDialog(false)} className="w-full">
                Cerrar
                </Button>
            </div>
            </DialogContent>
        </Dialog>

        {/* Diálogo para configuración */}
        <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogContent className="sm:max-w-[425px] bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200">
            <DialogHeader>
                <DialogTitle>Configuración del juego</DialogTitle>
                <DialogDescription>Configura las opciones del juego antes de comenzar</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
                <div className="space-y-2">
                <Label htmlFor="rounds">Número de rondas</Label>
                <Select value={selectedRounds} onValueChange={(value) => setSelectedRounds(value)}>
                    <SelectTrigger
                    id="rounds"
                    className="w-full bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700"
                    >
                    <SelectValue placeholder="Selecciona el número de rondas" />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700">
                    <SelectItem value="1">1 ronda</SelectItem>
                    <SelectItem value="3">3 rondas</SelectItem>
                    <SelectItem value="5">5 rondas</SelectItem>
                    <SelectItem value="7">7 rondas</SelectItem>
                    <SelectItem value="10">10 rondas</SelectItem>
                    </SelectContent>
                </Select>
                </div>
            </div>
            <DialogFooter className="flex flex-col sm:flex-row gap-2 sm:justify-end">
                <Button variant="outline" onClick={() => setShowSettingsDialog(false)} className="w-full">
                Cancelar
                </Button>
                <br />
                <Button onClick={handleUpdateSettings} disabled={isLoading} className="w-full">
                Guardar
                </Button>
            </DialogFooter>
            </DialogContent>
        </Dialog>
        </div>
    )
    }

