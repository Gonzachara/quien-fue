    "use client"

    import { useRef } from "react"
    import { AppIcon } from "@/components/icons/app-icon"

    // Esta página es solo para generar los iconos de la aplicación
    // Puedes acceder a ella en /icon-generator y usar capturas de pantalla
    // para crear los iconos necesarios

    export default function IconGenerator() {
    const icon192Ref = useRef<HTMLDivElement>(null)
    const icon512Ref = useRef<HTMLDivElement>(null)
    const appleIconRef = useRef<HTMLDivElement>(null)

    return (
        <div className="p-8 space-y-8">
        <h1 className="text-2xl font-bold">Generador de iconos</h1>
        <p className="text-gray-600">
            Usa capturas de pantalla de estos elementos para crear los iconos de la aplicación. Luego guárdalos en la
            carpeta public con los nombres correspondientes.
        </p>

        <div className="space-y-12">
            <div>
            <h2 className="text-xl font-bold mb-4">Icon 192x192 (Android)</h2>
            <div ref={icon192Ref} className="w-[192px] h-[192px] bg-white p-4">
                <AppIcon className="w-full h-full" />
            </div>
            </div>

            <div>
            <h2 className="text-xl font-bold mb-4">Icon 512x512 (Android/PWA)</h2>
            <div ref={icon512Ref} className="w-[512px] h-[512px] bg-white p-4">
                <AppIcon className="w-full h-full" />
            </div>
            </div>

            <div>
            <h2 className="text-xl font-bold mb-4">Apple Icon 180x180</h2>
            <div ref={appleIconRef} className="w-[180px] h-[180px] bg-white p-4">
                <AppIcon className="w-full h-full" />
            </div>
            </div>
        </div>
        </div>
    )
    }

