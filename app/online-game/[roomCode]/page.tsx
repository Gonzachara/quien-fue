"use client" // Marcar este archivo como un Componente de Cliente

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getSession } from "@/lib/auth"
import { listenToRoom } from "@/lib/game"
import OnlineGameRoom from "@/components/online-game-room"
import LoadingSpinner from "@/components/loading-spinner"
import { User as FirebaseUser } from "firebase/auth"

export default function RoomPage({ params }: { params: { roomCode: string } }) {
  const [user, setUser] = useState<FirebaseUser | null>(null)
  const [roomData, setRoomData] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { roomCode } = params

  useEffect(() => {
    const checkSessionAndLoadRoom = async () => {
      try {
        const session = await getSession()
        if (!session?.user) {
          router.push("/") // Redirigir si no hay sesión
          return
        }

        const firebaseUser = session.user as FirebaseUser

        if (!firebaseUser.uid || !firebaseUser.displayName || !firebaseUser.email) {
          console.error("Usuario inválido:", firebaseUser)
          router.push("/") // Redirigir si el usuario no tiene datos válidos
          return
        }

        setUser(firebaseUser) // Establecer el usuario correctamente
        setIsLoading(false) // Ya no está cargando

        // Establecemos el listener de la sala
        const unsubscribe = listenToRoom(roomCode, (data) => {
          if (data) {
            setRoomData(data)
          } else {
            router.push("/online-game") // Redirigir si la sala no existe
          }
          setIsLoading(false) // Ya no está cargando
        })

        return () => unsubscribe() // Limpiar el listener cuando el componente se desmonte
      } catch (error) {
        console.error("Error cargando la sala:", error)
        setIsLoading(false) // En caso de error, dejar de cargar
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

  if (!user) {
    return <div>Esperando que se cargue el usuario...</div>
  }

  return <OnlineGameRoom user={user} roomData={roomData} roomCode={roomCode} />
}
