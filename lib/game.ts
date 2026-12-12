import { database } from "./firebase" // Importa la base de datos desde firebase.ts
import { ref, set, get, update, onValue, off, remove } from "firebase/database"
import type { User } from "firebase/auth"

export const createGameRoom = async (roomCode: string, user: User, totalRounds = 5) => {
  console.log("Iniciando creación de sala:", roomCode)

  try {
    // Verificar que el usuario sea válido
    if (!user || !user.uid) {
      console.error("Usuario inválido al crear sala")
      throw new Error("Invalid user")
    }

    const roomRef = ref(database, `rooms/${roomCode}`)
    console.log("Verificando si la sala ya existe...")

    const snapshot = await get(roomRef)
    if (snapshot.exists()) {
      console.error("La sala ya existe:", roomCode)
      throw new Error("Room already exists")
    }

    console.log("Creando nueva sala en Firebase...")

    // Crear la sala con datos iniciales
    const roomData = {
      createdAt: Date.now(),
      createdBy: user.uid,
      status: "waiting",
      totalRounds: totalRounds,
      players: {
        [user.uid]: {
          id: user.uid,
          name: user.displayName || "Usuario",
          photoURL: user.photoURL || null,
          isHost: true,
          joinedAt: Date.now(),
        },
      },
    }

    await set(roomRef, roomData)

    // Verificar que la sala se creó correctamente
    console.log("Verificando creación de sala...")
    const verifySnapshot = await get(roomRef)
    if (!verifySnapshot.exists()) {
      console.error("Falló la verificación de creación de sala")
      throw new Error("Failed to create room")
    }

    console.log("Sala creada exitosamente:", roomCode)
    return roomCode
  } catch (error) {
    console.error("Error detallado al crear sala:", error)
    throw error // Re-lanzar el error para manejarlo en el componente
  }
}

// Modificar la función joinGameRoom para mejorar el manejo de errores
export const joinGameRoom = async (roomCode: string, user: User) => {
  console.log("Intentando unirse a sala:", roomCode)

  try {
    // Verificar que el usuario sea válido
    if (!user || !user.uid) {
      console.error("Usuario inválido al unirse a sala")
      return false
    }

    const roomRef = ref(database, `rooms/${roomCode}`)
    console.log("Verificando si la sala existe...")

    const snapshot = await get(roomRef)
    if (!snapshot.exists()) {
      console.error("La sala no existe:", roomCode)
      return false
    }

    const roomData = snapshot.val()
    if (roomData.status !== "waiting") {
      console.error("La sala no está en estado de espera:", roomData.status)
      return false
    }

    // Check if user is already in the room
    if (roomData.players && roomData.players[user.uid]) {
      console.log("El usuario ya está en la sala")
      return true // User is already in the room, allow them to join
    }

    console.log("Añadiendo usuario a la sala...")

    // Add user to the room
    await update(ref(database, `rooms/${roomCode}/players/${user.uid}`), {
      id: user.uid,
      name: user.displayName || "Usuario",
      photoURL: user.photoURL || null,
      isHost: false,
      joinedAt: Date.now(),
    })

    console.log("Usuario añadido exitosamente a la sala")
    return true
  } catch (error) {
    console.error("Error detallado al unirse a sala:", error)
    return false
  }
}

// Modificar la función leaveGameRoom para eliminar la sala cuando el anfitrión sale
export const leaveGameRoom = async (roomCode: string, userId: string) => {
  const roomRef = ref(database, `rooms/${roomCode}`)
  const snapshot = await get(roomRef)

  if (!snapshot.exists()) {
    return false
  }

  const roomData = snapshot.val()
  const isHost = roomData.players[userId]?.isHost

  // Si el jugador que sale es el anfitrión, eliminar la sala completamente
  if (isHost) {
    // Eliminar la sala completamente
    await remove(roomRef)
    return true
  }

  // Si no es el anfitrión, solo eliminar al jugador
  const playerRef = ref(database, `rooms/${roomCode}/players/${userId}`)
  await remove(playerRef)

  // Verificar si quedan jugadores en la sala
  const updatedRoomRef = ref(database, `rooms/${roomCode}`)
  const updatedSnapshot = await get(updatedRoomRef)

  if (updatedSnapshot.exists()) {
    const updatedRoomData = updatedSnapshot.val()
    const remainingPlayers = updatedRoomData.players ? Object.keys(updatedRoomData.players).length : 0

    // Si no quedan jugadores, eliminar la sala
    if (remainingPlayers === 0) {
      await remove(updatedRoomRef)
      return true
    }
  }

  return true
}

export const listenToRoom = (roomCode: string, callback: (data: any) => void) => {
  const roomRef = ref(database, `rooms/${roomCode}`)
  onValue(roomRef, (snapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val())
    } else {
      callback(null)
    }
  })

  return () => off(roomRef)
}

// Start the game
export const startGame = async (roomCode: string) => {
  const roomRef = ref(database, `rooms/${roomCode}`)

  // Get room data
  const snapshot = await get(roomRef)
  if (!snapshot.exists()) {
    throw new Error("Room does not exist")
  }

  const roomData = snapshot.val()

  // Check if there are enough players (at least 3)
  const playerCount = Object.keys(roomData.players || {}).length
  if (playerCount < 3) {
    throw new Error("Need at least 3 players to start")
  }

  // Generate a random question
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

  const randomQuestion = questions[Math.floor(Math.random() * questions.length)]

  // Update room status and set current question
  await update(roomRef, {
    status: "playing",
    currentQuestion: randomQuestion,
    currentRound: 1,
    gameStartedAt: Date.now(),
    phase: "answering",
    answers: null,
    guesses: null,
    roundScores: null,
    scores: Object.keys(roomData.players).reduce((acc: Record<string, number>, playerId) => {
      acc[playerId] = 0
      return acc
    }, {}),
    gameEnded: false, // Add this flag to control game end state
  })
}

// Submit an answer
export const submitAnswer = async (roomCode: string, userId: string, answer: string) => {
  const answerRef = ref(database, `rooms/${roomCode}/answers/${userId}`)
  await set(answerRef, {
    userId,
    answer,
    submittedAt: Date.now(),
  })

  // Check if all players have answered
  const roomRef = ref(database, `rooms/${roomCode}`)
  const snapshot = await get(roomRef)
  if (!snapshot.exists()) return

  const roomData = snapshot.val()
  const playerCount = Object.keys(roomData.players || {}).length
  const answerCount = Object.keys(roomData.answers || {}).length

  if (answerCount === playerCount) {
    // All players have answered, move to guessing phase
    await update(ref(database, `rooms/${roomCode}`), {
      phase: "guessing",
    })
  }
}

// Fix the submitGuess function to handle string or object input
export const submitGuess = async (roomCode: string, userId: string, guessedUserId: string | object) => {
  let guessesObj

  // Check if guessedUserId is already an object or a JSON string
  if (typeof guessedUserId === "string") {
    try {
      // Try to parse as JSON if it's a string that looks like JSON
      if (guessedUserId.startsWith("{")) {
        guessesObj = JSON.parse(guessedUserId)
      } else {
        // It's a simple userId string, create a simple object
        guessesObj = { [guessedUserId]: guessedUserId }
      }
    } catch (e) {
      // If parsing fails, treat it as a simple userId
      guessesObj = { [guessedUserId]: guessedUserId }
    }
  } else {
    // It's already an object
    guessesObj = guessedUserId
  }

  const guessRef = ref(database, `rooms/${roomCode}/guesses/${userId}`)

  // Get the room data
  const roomRef = ref(database, `rooms/${roomCode}`)
  const snapshot = await get(roomRef)
  if (!snapshot.exists()) return

  const roomData = snapshot.val()

  // Calculate correct guesses and save them
  let correctGuesses = 0
  const guessDetails: Record<string, any> = {}

  // For each guess, check if it's correct
  Object.entries(guessesObj).forEach(([answerId, guessedUserId]) => {
    const isCorrect = answerId === guessedUserId
    guessDetails[answerId] = {
      guessedUserId,
      isCorrect,
    }

    if (isCorrect) {
      correctGuesses++
    }
  })

  // Save the guesses with details
  await set(guessRef, {
    userId,
    guesses: guessDetails,
    correctGuesses,
    submittedAt: Date.now(),
  })

  // Check if all players have guessed
  const playerCount = Object.keys(roomData.players || {}).length
  const guessCount = Object.keys(roomData.guesses || {}).length + 1 // +1 for the current guess

  if (guessCount === playerCount) {
    // All players have guessed, calculate scores and move to results phase
    const newScores = { ...roomData.scores }
    const roundScores: Record<string, number> = {}

    // Get all guesses including the current one
    const allGuesses = {
      ...roomData.guesses,
      [userId]: {
        userId,
        guesses: guessDetails,
        correctGuesses,
        submittedAt: Date.now(),
      },
    }

    // Update scores for each player based on their correct guesses
    Object.entries(allGuesses).forEach(([playerId, guessData]: [string, any]) => {
      const playerCorrectGuesses = guessData.correctGuesses || 0
      roundScores[playerId] = playerCorrectGuesses
      newScores[playerId] = (newScores[playerId] || 0) + playerCorrectGuesses
    })

    await update(ref(database, `rooms/${roomCode}`), {
      phase: "results",
      roundScores,
      scores: newScores,
    })
  }
}

// Start a new round
export const startNewRound = async (roomCode: string) => {
  const roomRef = ref(database, `rooms/${roomCode}`)

  // Get room data
  const snapshot = await get(roomRef)
  if (!snapshot.exists()) return

  const roomData = snapshot.val()
  const nextRound = (roomData.currentRound || 1) + 1
  const totalRounds = roomData.totalRounds || 5

  // Check if we've reached the maximum number of rounds
  if (nextRound > totalRounds) {
    // Game is over, update status to finished
    await update(roomRef, {
      status: "finished",
      phase: "gameOver",
      endedAt: Date.now(),
      gameEnded: true, //Added this line
    })
    return
  }

  // Generate a new random question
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

  // Avoid repeating the last question
  let availableQuestions = questions.filter((q) => q !== roomData.currentQuestion)
  if (availableQuestions.length === 0) availableQuestions = questions

  const randomQuestion = availableQuestions[Math.floor(Math.random() * availableQuestions.length)]

  // Update room for new round
  await update(roomRef, {
    currentQuestion: randomQuestion,
    currentRound: nextRound,
    phase: "answering",
    answers: null, // Clear previous answers
    guesses: null, // Clear previous guesses
    roundScores: null, // Clear previous round scores
  })
}

// End the game
export const endGame = async (roomCode: string) => {
  const roomRef = ref(database, `rooms/${roomCode}`)

  await update(roomRef, {
    status: "finished",
    phase: "gameOver",
    gameEnded: true,
    endedAt: Date.now(),
  })
}

// Leave a game room
//export const leaveGameRoom = async (roomCode: string, userId: string) => {
//  const roomRef = ref(database, `rooms/${roomCode}`)
//  const snapshot = await get(roomRef)
//
//  if (!snapshot.exists()) {
//    return false
//  }
//
//  const roomData = snapshot.val()
//  const isHost = roomData.players[userId]?.isHost
//
//  // If the player leaving is the host, delete the entire room
//  if (isHost) {
//    await set(roomRef, null)
//    return true
//  }
//
//  // Otherwise, just remove the player from the room
//  const playerRef = ref(database, `rooms/${roomCode}/players/${userId}`)
//  await set(playerRef, null)
//  return true
//}

// Update total rounds
export const updateTotalRounds = async (roomCode: string, totalRounds: number) => {
  const roomRef = ref(database, `rooms/${roomCode}`)
  await update(roomRef, {
    totalRounds,
  })
}

