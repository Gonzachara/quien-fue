    "use client"

    import type React from "react"

    import { createContext, useContext, useEffect, useState } from "react"

    type Theme = "light" | "dark"

    interface ThemeContextType {
    theme: Theme
    toggleTheme: () => void
    }

    const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

    export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [theme, setTheme] = useState<Theme>("light")
    const [mounted, setMounted] = useState(false)

    // Efecto para manejar la hidratación
    useEffect(() => {
        setMounted(true)

        // Cargar tema guardado
        const savedTheme = localStorage.getItem("theme") as Theme
        if (savedTheme) {
        setTheme(savedTheme)
        document.documentElement.classList.toggle("dark", savedTheme === "dark")
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark")
        document.documentElement.classList.add("dark")
        }
    }, [])

    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light"
        setTheme(newTheme)
        document.documentElement.classList.toggle("dark", newTheme === "dark")
        localStorage.setItem("theme", newTheme)
    }

    // Evitar problemas de hidratación
    if (!mounted) {
        return <>{children}</>
    }

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>
    }

    export function useTheme() {
    const context = useContext(ThemeContext)
    if (context === undefined) {
        throw new Error("useTheme must be used within a ThemeProvider")
    }
    return context
    }

