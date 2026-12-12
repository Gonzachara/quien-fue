    import { database, auth } from "./firebase"
    import { ref, get, update, onValue, off } from "firebase/database"
    import { signOut as firebaseSignOut } from "firebase/auth"

    // Función segura para obtener datos de Firebase
    export const safeGetData = async (path: string) => {
    try {
        const dataRef = ref(database, path)
        const snapshot = await get(dataRef)
        return snapshot.exists() ? snapshot.val() : null
    } catch (error) {
        console.error(`Error al obtener datos de ${path}:`, error)
        return null
    }
    }

    // Función segura para actualizar datos en Firebase
    export const safeUpdateData = async (path: string, data: any) => {
    try {
        const dataRef = ref(database, path)
        await update(dataRef, data)
        return true
    } catch (error) {
        console.error(`Error al actualizar datos en ${path}:`, error)
        return false
    }
    }

    // Función segura para escuchar cambios en Firebase
    export const safeListenToData = (path: string, callback: (data: any) => void) => {
    try {
        const dataRef = ref(database, path)
        onValue(dataRef, (snapshot) => {
        if (snapshot.exists()) {
            callback(snapshot.val())
        } else {
            callback(null)
        }
        })

        return () => off(dataRef)
    } catch (error) {
        console.error(`Error al escuchar datos de ${path}:`, error)
        callback(null)
        return () => {}
    }
    }

    // Función segura para cerrar sesión
    export const safeSignOut = async () => {
    try {
        await firebaseSignOut(auth)
        return true
    } catch (error) {
        console.error("Error al cerrar sesión:", error)
        return false
    }
    }

