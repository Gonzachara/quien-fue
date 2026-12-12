    import { cookies } from "next/headers"
    import type { User } from "firebase/auth"

    export const getServerSession = async (): Promise<{ user: User } | null> => {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get("session")

    if (!sessionCookie) {
        return null
    }

    try {
        // Verify the session cookie and get the user
        // This is a simplified version - in a real app, you'd verify the token with Firebase Admin SDK
        return JSON.parse(sessionCookie.value) as { user: User }
    } catch (error) {
        console.error("Error getting session", error)
        return null
    }
    }

