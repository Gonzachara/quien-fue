    import Link from "next/link"
    import { Button } from "@/components/ui/button"

    export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-800 dark:text-gray-200 mb-4">404</h1>
            <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-300 mb-6">Página no encontrada</h2>
            <p className="text-gray-600 dark:text-gray-400 mb-8">
            Lo sentimos, la página que estás buscando no existe o ha sido movida.
            </p>
            <Button asChild>
            <Link href="/menu">Volver al menú principal</Link>
            </Button>
        </div>
        </div>
    )
    }

