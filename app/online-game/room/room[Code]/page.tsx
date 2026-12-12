"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/auth"
import { listenToRoom } from "@/lib/game"
import OnlineGameRoom from "@/components/online-game-room"
import LoadingSpinner from "@/components/loading-spinner"
import { User } from "firebase/auth" // Importamos el tipo User de Firebase

export default function RoomPage({ params }: { params: { roomCode: string } }) {
const [user, setUser] = useState<User | null>(null) // Tipamos user como User | null
const [roomData, setRoomData] = useState<any>(null) // roomData puede ser cualquier dato por ahora
const [isLoading, setIsLoading] = useState(true)
const router = useRouter()
const { roomCode } = params

useEffect(() => {
    const checkSessionAndLoadRoom = async () => {
    try {
        const session = await getSession()
        if (!session) {
        router.push("/")
        return
        }
        setUser(session.user) // session.user es de tipo User

        const unsubscribe = listenToRoom(roomCode, (data) => {
        if (data) {
            setRoomData(data)
        } else {
            router.push("/online-game")
        }
        setIsLoading(false)
        })

        return () => unsubscribe()
    } catch (error) {
        console.error("Error loading room:", error)
        setIsLoading(false)
    }
    }

    checkSessionAndLoadRoom()
}, [router, roomCode])

if (isLoading) {
    return <LoadingSpinner />
}

if (!roomData) {
    return <div>La sala no existe o ha sido cerrada.</div>
}

// Aseguramos que user no sea null antes de pasar a OnlineGameRoom
if (!user) {
    return null // O podrías redirigir aquí si lo prefieres
}

return <OnlineGameRoom user={user} roomData={roomData} roomCode={roomCode} />
}

