    "use client"

    import { useEffect } from "react"
    import { Button } from "@/components/ui/button"
    import { AlertCircle, RefreshCw } from "lucide-react"

    export default function Error({
    error,
    reset,
    }: {
    error: Error & { digest?: string }
    reset: () => void
    }) {
    useEffect(() => {
        // Registrar el error en un servicio de análisis o en la consola
        console.error("Error en la aplicación:", error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50 dark:bg-gray-900 text-center">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg max-w-md w-full">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">Ocurrió un error</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
            Lo sentimos, ha ocurrido un problema. Puedes intentar reiniciar la aplicación.
            </p>
            <div className="space-y-2">
            <Button onClick={reset} className="w-full">
                <RefreshCw className="mr-2 h-4 w-4" />
                Intentar de nuevo
            </Button>
            <Button variant="outline" onClick={() => (window.location.href = "/")} className="w-full">
                Volver al inicio
            </Button>
            </div>
        </div>
        </div>
    )
    }

