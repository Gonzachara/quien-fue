    "use client"

    import type React from "react"

    import { useEffect, useState } from "react"
    import { Button } from "@/components/ui/button"
    import { AlertCircle, RefreshCw } from "lucide-react"

    interface ErrorBoundaryProps {
    children: React.ReactNode
    }

    export default function ErrorBoundary({ children }: ErrorBoundaryProps) {
    const [hasError, setHasError] = useState(false)
    const [error, setError] = useState<Error | null>(null)

    useEffect(() => {
        const handleError = (error: ErrorEvent) => {
        console.error("Error capturado por el boundary:", error)
        setError(error.error || new Error("Error desconocido"))
        setHasError(true)
        }

        window.addEventListener("error", handleError)

        return () => {
        window.removeEventListener("error", handleError)
        }
    }, [])

    const handleReset = () => {
        setHasError(false)
        setError(null)
        // Intentar recargar la aplicación
        window.location.href = "/"
    }

    if (hasError) {
        return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4 bg-gray-50 dark:bg-gray-900 text-center">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-lg max-w-md w-full">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold mb-2 text-gray-800 dark:text-gray-200">Ocurrió un error</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
                Lo sentimos, ha ocurrido un problema. Intenta recargar la aplicación.
            </p>
            <div className="space-y-2">
                <Button onClick={handleReset} className="w-full">
                <RefreshCw className="mr-2 h-4 w-4" />
                Reiniciar aplicación
                </Button>
            </div>
            </div>
        </div>
        )
    }

    return <>{children}</>
    }

