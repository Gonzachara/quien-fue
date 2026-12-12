"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ChevronLeft, Send, ArrowRight, Trophy, Users } from "lucide-react"

interface Player {
  id: number
  name: string
  score: number
}

interface PlayerAnswer {
  playerId: number
  text: string
}

interface PlayerGuess {
  answerId: number
  guessedPlayerId: number
}

interface PlayerScore {
  player: Player
  score: number
}

type GamePhase = "answering" | "guessing" | "results" | "gameOver"

interface LocalGameProps {
  players: Player[]
}

export default function LocalGame({ players }: LocalGameProps) {
  const router = useRouter()
  const [currentQuestion, setCurrentQuestion] = useState("")
  const [gamePhase, setGamePhase] = useState<GamePhase>("answering")
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0)
  const [answers, setAnswers] = useState<PlayerAnswer[]>([])
  const [currentAnswer, setCurrentAnswer] = useState("")
  const [guesses, setGuesses] = useState<PlayerGuess[]>([])
  const [currentGuesses, setCurrentGuesses] = useState<Record<number, number>>({})
  const [scores, setScores] = useState<PlayerScore[]>([])
  const [totalRounds, setTotalRounds] = useState(5)
  const [currentRound, setCurrentRound] = useState(1)
  const [showQuestion, setShowQuestion] = useState(true)

  // Preguntas para el juego
  const questions = [
    "¿Cuál es tu película favorita?",
    "¿Qué harías si te ganaras la lotería?",
    "¿Cuál es tu mayor miedo?",
    "¿Cuál es tu comida favorita?",
    "¿A qué lugar te gustaría viajar?",
    "¿Cuál es tu recuerdo más vergonzoso?",
    "¿Qué superpoder te gustaría tener?",
    "¿Cuál es tu mayor sueño?",
    "¿Qué harías si fueras invisible por un día?",
    "¿Cuál es tu mayor logro?",
  ]

  // Seleccionar pregunta aleatoria
  const selectRandomQuestion = () => {
    setCurrentQuestion(questions[Math.floor(Math.random() * questions.length)])
  }

  // Cargar datos del juego
  useEffect(() => {
    const savedRounds = localStorage.getItem("localGameTotalRounds")
    if (savedRounds) {
      setTotalRounds(Number.parseInt(savedRounds))
    }

    const initialScores = players.map((player) => ({
      player,
      score: 0,
    }))
    setScores(initialScores)

    selectRandomQuestion()
  }, [players]) // Removed selectRandomQuestion from dependencies

  const handleBack = () => {
    if (confirm("¿Estás seguro de que quieres salir del juego? Se perderá todo el progreso.")) {
      router.push("/local-game")
    }
  }

  const handleSubmitAnswer = () => {
    if (!currentAnswer.trim()) return

    setAnswers([...answers, { playerId: players[currentPlayerIndex].id, text: currentAnswer.trim() }])
    setCurrentAnswer("")

    const nextIndex = currentPlayerIndex + 1

    if (nextIndex < players.length) {
      setCurrentPlayerIndex(nextIndex)
    } else {
      setGamePhase("guessing")
      setCurrentPlayerIndex(0)
      setCurrentGuesses({})
    }
  }

  const handleSelectGuess = (answerId: number, guessedPlayerId: number) => {
    setCurrentGuesses((prev) => ({
      ...prev,
      [answerId]: guessedPlayerId,
    }))
  }

  const hasGuessedAll = () => {
    const playerAnswers = answers.filter((a) => a.playerId !== players[currentPlayerIndex].id)
    return Object.keys(currentGuesses).length === playerAnswers.length
  }

  const handleSubmitGuesses = () => {
    if (!hasGuessedAll()) return

    const newGuesses = Object.entries(currentGuesses).map(([answerId, guessedPlayerId]) => ({
      answerId: Number(answerId),
      guessedPlayerId,
    }))

    setGuesses([...guesses, ...newGuesses])

    const nextIndex = currentPlayerIndex + 1

    if (nextIndex < players.length) {
      setCurrentPlayerIndex(nextIndex)
      setCurrentGuesses({})
    } else {
      calculateScores()
      setGamePhase("results")
    }
  }

  const calculateScores = () => {
    const updatedScores = [...scores]

    updatedScores.forEach((score) => {
      const playerGuesses = guesses.filter((guess) => guess.guessedPlayerId === score.player.id)
      let correctGuesses = 0

      playerGuesses.forEach((guess) => {
        const answer = answers.find((a) => a.playerId === guess.answerId)
        if (answer && answer.playerId === guess.guessedPlayerId) {
          correctGuesses++
        }
      })

      score.score += correctGuesses
    })

    setScores(updatedScores)
  }

  const handleNextRound = () => {
    if (currentRound >= totalRounds) {
      setGamePhase("gameOver")
      return
    }

    setCurrentRound(currentRound + 1)
    setAnswers([])
    setGuesses([])
    setCurrentPlayerIndex(0)
    setGamePhase("answering")
    setShowQuestion(true)
    selectRandomQuestion()
  }

  if (players.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 dark:border-gray-100 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Cargando juego...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200">
      <header className="p-4 flex items-center justify-between">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
            <ChevronLeft size={24} />
          </Button>
          <h1 className="text-xl font-bold text-gray-800 dark:text-gray-200">Juego Local</h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center">
            <Users size={20} className="text-gray-600 dark:text-gray-400 mr-2" />
            <span className="text-gray-600 dark:text-gray-400">{players.length}</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 max-w-4xl mx-auto w-full">
        <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm mb-4 flex justify-between items-center">
          <div className="flex items-center">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 mr-2">Ronda:</span>
            <span className="font-bold">
              {currentRound} / {totalRounds}
            </span>
          </div>
          {gamePhase !== "gameOver" && (
            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Fase:{" "}
              {gamePhase === "answering"
                ? "Respuestas"
                : gamePhase === "guessing"
                  ? "Adivinanzas"
                  : gamePhase === "results"
                    ? "Resultados"
                    : ""}
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {gamePhase === "answering" && (
            <motion.div
              key="answering"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md"
            >
              {showQuestion ? (
                <>
                  <h2 className="text-xl font-bold mb-4">Pregunta:</h2>
                  <p className="text-lg mb-6">{currentQuestion}</p>
                  <Button onClick={() => setShowQuestion(false)} className="w-full">
                    Continuar
                    <ArrowRight size={16} className="ml-2" />
                  </Button>
                </>
              ) : (
                <>
                  <h2 className="text-xl font-bold mb-4">Turno de {players[currentPlayerIndex].name}</h2>
                  <p className="text-lg mb-6">{currentQuestion}</p>
                  <textarea
                    value={currentAnswer}
                    onChange={(e) => setCurrentAnswer(e.target.value)}
                    placeholder="Escribe tu respuesta aquí..."
                    className="w-full p-4 border border-gray-200 dark:border-gray-700 rounded-lg mb-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200"
                  />
                  <Button onClick={handleSubmitAnswer} disabled={!currentAnswer.trim()} className="w-full">
                    Enviar respuesta
                    <Send size={16} className="ml-2" />
                  </Button>
                </>
              )}
            </motion.div>
          )}

          {gamePhase === "guessing" && (
            <motion.div
              key="guessing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md"
            >
              <h2 className="text-xl font-bold mb-4">Turno de {players[currentPlayerIndex].name}</h2>
              <p className="text-lg mb-6">¿Quién dijo cada respuesta?</p>

              <div className="space-y-6">
                {answers
                  .filter((answer) => answer.playerId !== players[currentPlayerIndex].id)
                  .map((answer) => (
                    <div key={answer.playerId} className="mb-6">
                      <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg mb-4 bg-gray-50 dark:bg-gray-700">
                        <p className="text-lg font-medium mb-2">Respuesta:</p>
                        <p className="text-gray-800 dark:text-gray-200 italic">"{answer.text}"</p>
                      </div>
                      <div className="space-y-2">
                        {players
                          .filter((player) => player.id !== players[currentPlayerIndex].id)
                          .map((player) => (
                            <motion.button
                              key={player.id}
                              whileHover={{ scale: 1.02 }}
                              className={`flex items-center p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900 hover:border-blue-200 dark:hover:border-blue-700 transition-colors w-full ${
                                currentGuesses[answer.playerId] === player.id ? "bg-blue-100 dark:bg-blue-900 border-blue-300 dark:border-blue-700" : ""
                              }`}
                              onClick={() => handleSelectGuess(answer.playerId, player.id)}
                            >
                              <span className="font-medium text-left">{player.name}</span>
                            </motion.button>
                          ))}
                      </div>
                    </div>
                  ))}

                <Button onClick={handleSubmitGuesses} disabled={!hasGuessedAll()} className="w-full mt-4">
                  Enviar suposiciones
                  <Send size={16} className="ml-2" />
                </Button>
              </div>
            </motion.div>
          )}

          {gamePhase === "results" && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md"
            >
              <div className="flex items-center mb-6">
                <Trophy size={24} className="text-yellow-500 mr-2" />
                <h2 className="text-xl font-bold">Resultados de la ronda</h2>
              </div>

              <div className="space-y-6">
                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                  <h3 className="text-lg font-semibold mb-2">Pregunta:</h3>
                  <p>{currentQuestion}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Respuestas:</h3>
                  <div className="space-y-2">
                    {answers.map((answer) => (
                      <div key={answer.playerId} className="bg-white dark:bg-gray-700 p-3 rounded-lg border border-gray-200 dark:border-gray-600">
                        <p className="font-medium">{players.find((p) => p.id === answer.playerId)?.name}:</p>
                        <p className="text-gray-700 dark:text-gray-300">"{answer.text}"</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Aciertos en esta ronda:</h3>
                  <div className="space-y-2">
                    {scores.map((score) => {
                      const playerGuesses = guesses.filter((guess) => guess.guessedPlayerId === score.player.id)
                      let correctGuesses = 0
                      playerGuesses.forEach((guess) => {
                        const answer = answers.find((a) => a.playerId === guess.answerId)
                        if (answer && answer.playerId === guess.guessedPlayerId) {
                          correctGuesses++
                        }
                      })
                      return (
                        <div
                          key={score.player.id}
                          className="flex justify-between items-center bg-white dark:bg-gray-700 p-3 rounded-lg border border-gray-200 dark:border-gray-600"
                        >
                          <span>{score.player.name}</span>
                          <span className="font-bold">
                            {correctGuesses} / {players.length - 1}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-2">Puntuación total:</h3>
                  <div className="grid gap-4">
                    {[...scores]
                      .sort((a, b) => b.score - a.score)
                      .map((score, index) => (
                        <motion.div
                          key={score.player.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex items-center justify-between p-4 rounded-lg ${
                            index === 0
                              ? "bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800"
                              : index === 1
                                ? "bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
                                : index === 2
                                  ? "bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800"
                                  : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600"
                          }`}
                        >
                          <span className="font-medium">{score.player.name}</span>
                          <span className="font-bold">{score.score} pts</span>
                        </motion.div>
                      ))}
                  </div>
                </div>

                <Button onClick={handleNextRound} className="w-full mt-4">
                  {currentRound >= totalRounds ? "Ver resultados finales" : "Siguiente ronda"}
                </Button>
              </div>
            </motion.div>
          )}

          {gamePhase === "gameOver" && (
            <motion.div
              key="gameOver"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md"
            >
              <div className="flex items-center mb-6">
                <Trophy size={24} className="text-yellow-500 mr-2" />
                <h2 className="text-xl font-bold">¡Fin del juego!</h2>
              </div>

              <div className="space-y-6">
                <div className="bg-yellow-50 dark:bg-yellow-900/30 p-4 rounded-lg text-center">
                  <h3 className="text-lg font-semibold mb-2">Resultados finales</h3>
                  <p className="text-gray-600 dark:text-gray-400">Después de {totalRounds} rondas</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-4 text-center">Clasificación:</h3>
                  <div className="grid gap-4">
                    {[...scores]
                      .sort((a, b) => b.score - a.score)
                      .map((score, index) => (
                        <motion.div
                          key={score.player.id}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0, transition: { delay: index * 0.1 } }}
                          className={`flex items-center justify-between p-4 rounded-lg ${
                            index === 0
                              ? "bg-yellow-50 dark:bg-yellow-900/30 border border-yellow-200 dark:border-yellow-800"
                              : index === 1
                                ? "bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600"
                                : index === 2
                                  ? "bg-orange-50 dark:bg-orange-900/30 border border-orange-200 dark:border-orange-800"
                                  : "bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600"
                          }`}
                        >
                          <div className="flex items-center">
                            <div className="w-10 h-10 rounded-full overflow-hidden mr-3 flex items-center justify-center font-bold text-lg">
                              {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : index + 1}
                            </div>
                            <div className="flex flex-col">
                              <span className="font-medium">{score.player.name}</span>
                              <span className="text-sm text-gray-500 dark:text-gray-400">{index === 0 ? "¡Ganador!" : ""}</span>
                            </div>
                          </div>
                          <span className="font-bold text-xl">{score.score} pts</span>
                        </motion.div>
                      ))}
                  </div>
                </div>

                <Button onClick={() => router.push("/local-game")} className="w-full mt-8">
                  Volver al menú
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  )
}