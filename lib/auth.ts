import { auth } from './firebase'  // Importa la autenticación desde firebase.ts
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged, signOut as firebaseSignOut, type User } from "firebase/auth"

// Usamos el provider de Google para el login
const provider = new GoogleAuthProvider()

// Sign in with Google
export const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider)
    return result.user
  } catch (error) {
    console.error("Error signing in with Google", error)
    throw error
  }
}

// Sign out
export const signOut = async () => {
  try {
    await firebaseSignOut(auth)
  } catch (error) {
    console.error("Error signing out", error)
    throw error
  }
}

// Set up auth state listener for client components
export const setupAuthListener = (callback: (user: User | null) => void) => {
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (user) {
      // Save the user in localStorage for client-side access
      localStorage.setItem(
        "user",
        JSON.stringify({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          photoURL: user.photoURL,
        }),
      )
    } else {
      // Clear the user from localStorage
      localStorage.removeItem("user")
    }

    callback(user)
  })
  return unsubscribe
}

// Get current user from localStorage (client-side only)
export const getCurrentUser = (): User | null => {
  if (typeof window !== "undefined") {
    const userStr = localStorage.getItem("user")
    return userStr ? JSON.parse(userStr) : null
  }
  return null
}

export const getSession = async () => {
  const user = getCurrentUser()
  if (!user) {
    return null
  }
  return { user }
}
