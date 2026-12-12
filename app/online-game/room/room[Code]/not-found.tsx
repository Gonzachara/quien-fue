    import Link from "next/link"
    import { Button } from "@/components/ui/button"

    export default function RoomNotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 mb-4">Sala no encontrada</h1>
            <p className="text-gray-600 dark:text-gray-400 mb-8">La sala que estás buscando no existe o ha sido cerrada.</p>
            <Button asChild>
            <Link href="/online-game">Volver al lobby</Link>
            </Button>
        </div>
        </div>
    )
    }

