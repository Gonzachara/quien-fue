    import type React from "react"
    import type { Metadata, Viewport } from "next"

    export const metadata: Metadata = {
    title: "¿Quién fue? - Modo Online",
    description: "Juega con amigos en línea y adivina quién dijo qué",
    }

    export const viewport: Viewport = {
    themeColor: "#e23e4f",
    width: "device-width",
    initialScale: 1,
    maximumScale: 1,
    userScalable: false,
    }

    export default function OnlineGameLayout({
    children,
    }: {
    children: React.ReactNode
    }) {
    return children
    }

