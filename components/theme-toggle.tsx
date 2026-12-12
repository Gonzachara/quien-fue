    "use client"

    import { Moon, Sun } from "lucide-react"
    import { useTheme } from "@/context/theme-context"
    import { motion } from "framer-motion"

    export function ThemeToggle() {
    const { theme, toggleTheme } = useTheme()

    return (
        <motion.button
        onClick={toggleTheme}
        className="w-10 h-10 rounded-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label="Toggle theme"
        >
        {theme === "light" ? <Moon size={18} className="text-gray-700" /> : <Sun size={18} className="text-yellow-300" />}
        </motion.button>
    )
    }

