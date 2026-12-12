    import type React from "react"

    // Utilidad para manejar imágenes de forma segura
    export const getSafeImageUrl = (src: string | null | undefined): string => {
    if (!src) {
        return "/placeholder.svg?height=100&width=100"
    }

    // Si es una URL completa, devolverla tal cual
    if (src.startsWith("http")) {
        return src
    }

    // Si es una ruta relativa, asegurarse de que comience con /
    if (!src.startsWith("/")) {
        return `/${src}`
    }

    return src
    }

    // Componente de imagen segura que maneja errores
    export const SafeImage: React.FC<{
    src: string | null | undefined
    alt: string
    width: number
    height: number
    className?: string
    }> = ({ src, alt, width, height, className }) => {
    const safeSrc = getSafeImageUrl(src)

    return (
        <img
        src={safeSrc || "/placeholder.svg"}
        alt={alt}
        width={width}
        height={height}
        className={className}
        onError={(e) => {
            // Si la imagen falla, usar un placeholder
            e.currentTarget.src = "/placeholder.svg?height=100&width=100"
        }}
        />
    )
    }

