    import { db, storage } from "@/lib/firebase"
    import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore"
    import { getDownloadURL, ref, uploadBytes } from "firebase/storage"
    import type { UserProfile, UserStats } from "@/types/user"

    export async function getUserProfile(userId: string): Promise<UserProfile | null> {
    try {
        const userDoc = await getDoc(doc(db, "users", userId))

        if (userDoc.exists()) {
        return userDoc.data() as UserProfile
        }

        return null
    } catch (error) {
        console.error("Error fetching user profile:", error)
        return null
    }
    }

    export async function createUserProfile(userId: string, displayName: string, photoURL: string): Promise<void> {
    try {
        const newProfile: UserProfile = {
        uid: userId,
        displayName,
        photoURL,
        description: "",
        stats: {
            gamesPlayed: 0,
            gamesWon: 0,
            totalPoints: 0,
            winRate: 0,
        },
        }

        await setDoc(doc(db, "users", userId), newProfile)
    } catch (error) {
        console.error("Error creating user profile:", error)
        throw error
    }
    }

    export async function updateUserProfile(
    userId: string,
    data: Partial<Omit<UserProfile, "uid" | "stats">>,
    ): Promise<void> {
    try {
        await updateDoc(doc(db, "users", userId), data)
    } catch (error) {
        console.error("Error updating user profile:", error)
        throw error
    }
    }

    export async function updateUserStats(userId: string, stats: Partial<UserStats>): Promise<void> {
    try {
        const userDoc = await getDoc(doc(db, "users", userId))

        if (userDoc.exists()) {
        const userData = userDoc.data() as UserProfile
        const currentStats = userData.stats

        const updatedStats = {
            ...currentStats,
            ...stats,
            // Recalcular winRate si es necesario
            winRate:
            stats.gamesWon !== undefined && stats.gamesPlayed !== undefined
                ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
                : currentStats.gamesWon && currentStats.gamesPlayed
                ? Math.round((currentStats.gamesWon / currentStats.gamesPlayed) * 100)
                : 0,
        }

        await updateDoc(doc(db, "users", userId), { stats: updatedStats })
        }
    } catch (error) {
        console.error("Error updating user stats:", error)
        throw error
    }
    }

    export async function uploadProfileImage(userId: string, file: File): Promise<string> {
    try {
        const storageRef = ref(storage, `profile_images/${userId}`)
        await uploadBytes(storageRef, file)
        const downloadURL = await getDownloadURL(storageRef)

        // Actualizar el photoURL en el perfil
        await updateUserProfile(userId, { photoURL: downloadURL })

        return downloadURL
    } catch (error) {
        console.error("Error uploading profile image:", error)
        throw error
    }
    }

