    "use client"

    import { useEffect } from "react"
    import { Button } from "@/components/ui/button"
    import { useRouter } from "next/navigation"
    import { ChevronLeft } from "lucide-react"

    export default function Error({
    error,
    reset,
    }: {
    error: Error & { digest?: string }
    reset: () => void
    }) {
    const router = useRouter()

    useEffect(() => {
        console.error("Room error:", error)
    }, [error])

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <header className="flex items-center mb-8">
            <Button variant="ghost" size="icon" onClick={() => router.push("/online-game")} className="mr-2">
            <ChevronLeft size={24} />
            </Button>
            <h1 className="text-xl font-bold">Error en la sala</h1>
        </header>
        <div className="flex flex-col items-center justify-center flex-1">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
            Ha ocurrido un error al cargar la sala. Por favor, inténtalo de nuevo.
            </p>
            <div className="flex gap-4">
            <Button onClick={() => reset()}>Intentar de nuevo</Button>
            <Button variant="outline" onClick={() => router.push("/online-game")}>
                Volver al lobby
            </Button>
            </div>
        </div>
        </div>
    )
    }

