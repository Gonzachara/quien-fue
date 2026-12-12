    "use client"

    import type React from "react"

    import { useState, useEffect, useRef } from "react"
    import { useRouter } from "next/navigation"
    import { Button } from "@/components/ui/button"
    import { Input } from "@/components/ui/input"
    import { Textarea } from "@/components/ui/textarea"
    import { ChevronLeft, Camera, Trophy, User, Edit, Save, Loader2 } from "lucide-react"
    import { motion, AnimatePresence } from "framer-motion"
    import { ThemeToggle } from "@/components/theme-toggle"
    import Image from "next/image"
    import { auth, storage } from "@/lib/firebase"
    import { updateProfile } from "firebase/auth"
    import { ref, uploadBytes, getDownloadURL } from "firebase/storage"

    export default function ProfilePage() {
    const router = useRouter()
    const [user, setUser] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [editedName, setEditedName] = useState("")
    const [editedDescription, setEditedDescription] = useState("")
    const [isEditing, setIsEditing] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)
    const [previewImage, setPreviewImage] = useState<string | null>(null)
    const [imageFile, setImageFile] = useState<File | null>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [description, setDescription] = useState("")

    useEffect(() => {
        const checkAuth = async () => {
        try {
            // Esperar a que la autenticación esté lista
            await new Promise<void>((resolve) => {
            const unsubscribe = auth.onAuthStateChanged((user) => {
                unsubscribe()
                resolve()
            })
            })

            const currentUser = auth.currentUser

            if (!currentUser) {
            router.push("/")
            return
            }

            setUser(currentUser)
            setEditedName(currentUser.displayName || "")

            // Cargar descripción desde localStorage
            const savedDescription = localStorage.getItem(`user_description_${currentUser.uid}`)
            if (savedDescription) {
            setDescription(savedDescription)
            setEditedDescription(savedDescription)
            }

            setIsLoading(false)
        } catch (err) {
            console.error("Error en la autenticación:", err)
            setError("Error al cargar el perfil. Por favor, intenta de nuevo.")
            setIsLoading(false)
        }
        }

        checkAuth()
    }, [router])

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0]
        setImageFile(file)

        // Crear preview
        const reader = new FileReader()
        reader.onload = (event) => {
            setPreviewImage(event.target?.result as string)
        }
        reader.readAsDataURL(file)
        }
    }

    const handleSaveProfile = async () => {
        if (!user) return

        setIsSaving(true)
        setError(null)

        try {
        // Actualizar nombre
        if (editedName !== user.displayName) {
            await updateProfile(user, {
            displayName: editedName,
            })
        }

        // Actualizar foto si se seleccionó una nueva
        if (imageFile) {
            // Subir a Firebase Storage en lugar de usar DataURL
            const storageRef = ref(storage, `profile_images/${user.uid}`)
            await uploadBytes(storageRef, imageFile)
            const photoURL = await getDownloadURL(storageRef)

            // Actualizar el perfil con la URL de la imagen
            await updateProfile(user, {
            photoURL: photoURL,
            })
        }

        // Guardar descripción en localStorage
        localStorage.setItem(`user_description_${user.uid}`, editedDescription)
        setDescription(editedDescription)

        // Actualizar el usuario local
        setUser({ ...auth.currentUser })
        setIsEditing(false)
        setPreviewImage(null)
        setImageFile(null)
        } catch (err) {
        console.error("Error saving profile:", err)
        setError("Error al guardar el perfil. Por favor, intenta de nuevo.")
        } finally {
        setIsSaving(false)
        }
    }

    const handleBack = () => {
        router.push("/menu")
    }

    if (isLoading) {
        return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
        )
    }

    return (
        <div className="flex flex-col min-h-screen bg-gradient-to-b from-white to-gray-100 dark:from-gray-900 dark:to-gray-800 text-gray-800 dark:text-gray-200 transition-colors duration-200">
        <header className="p-4 flex items-center justify-between">
            <Button variant="ghost" size="icon" onClick={handleBack} className="mr-2">
            <ChevronLeft size={24} />
            </Button>
            <h1 className="text-xl font-bold">Mi Perfil</h1>
            <ThemeToggle />
        </header>

        <main className="flex-1 flex flex-col p-4 max-w-md mx-auto w-full">
            {error && (
            <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-lg">
                {error}
            </div>
            )}

            <div className="mb-8 flex flex-col items-center">
            <div className="relative mb-4">
                <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white dark:border-gray-700 shadow-lg">
                {previewImage ? (
                    <div className="w-full h-full">
                    <img src={previewImage || "@/public/usuario.png"} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                ) : user?.photoURL ? (
                    <Image
                    src={user.photoURL || "/placeholder.svg"}
                    alt="Profile"
                    width={112}
                    height={112}
                    className="w-full h-full object-cover"
                    unoptimized
                    />
                ) : (
                    <div className="w-full h-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                    <User size={48} className="text-gray-400 dark:text-gray-500" />
                    </div>
                )}
                </div>

                {isEditing && (
                <label className="absolute bottom-0 right-0 bg-blue-500 text-white p-2 rounded-full cursor-pointer shadow-md">
                    <Camera size={18} />
                    <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                    ref={fileInputRef}
                    />
                </label>
                )}
            </div>

            <AnimatePresence mode="wait">
                {isEditing ? (
                <motion.div
                    key="editing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="w-full"
                >
                    <div className="mb-4">
                    <label className="block text-sm font-medium mb-1">Nombre</label>
                    <Input
                        value={editedName}
                        onChange={(e) => setEditedName(e.target.value)}
                        className="bg-white dark:bg-gray-800"
                    />
                    </div>

                    <div className="mb-6">
                    <label className="block text-sm font-medium mb-1">Descripción</label>
                    <Textarea
                        value={editedDescription}
                        onChange={(e) => setEditedDescription(e.target.value)}
                        rows={4}
                        className="bg-white dark:bg-gray-800"
                        placeholder="Escribe algo sobre ti..."
                    />
                    </div>

                    <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => {
                        setIsEditing(false)
                        setEditedName(user?.displayName || "")
                        setEditedDescription(description)
                        setPreviewImage(null)
                        setImageFile(null)
                        }}
                        className="flex-1"
                        disabled={isSaving}
                    >
                        Cancelar
                    </Button>
                    <Button onClick={handleSaveProfile} className="flex-1" disabled={isSaving}>
                        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                        Guardar
                    </Button>
                    </div>
                </motion.div>
                ) : (
                <motion.div
                    key="viewing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center"
                >
                    <h2 className="text-2xl font-bold mb-2">{user?.displayName || "Usuario"}</h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-2">{user?.email}</p>
                    {description ? (
                    <p className="text-gray-600 dark:text-gray-400 mb-4">{description}</p>
                    ) : (
                    <p className="text-gray-500 dark:text-gray-500 italic mb-4">Sin descripción</p>
                    )}

                    <Button variant="outline" onClick={() => setIsEditing(true)} className="px-4 dark:bg-white text-gray-800 hover:text-gray-800">
                    <Edit className="mr-2 h-4 w-4" />
                    Editar perfil
                    </Button>
                </motion.div>
                )}
            </AnimatePresence>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-6">
            <h3 className="text-xl font-bold mb-4 flex items-center">
                <Trophy size={20} className="mr-2 text-yellow-500" />
                Estadísticas
            </h3>

            <div className="space-y-4">
                <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Partidas jugadas</span>
                <span className="font-bold">0</span>
                </div>

                <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Partidas ganadas</span>
                <span className="font-bold">0</span>
                </div>

                <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Puntos totales</span>
                <span className="font-bold">0</span>
                </div>

                <div className="flex justify-between items-center">
                <span className="text-gray-600 dark:text-gray-400">Porcentaje de victorias</span>
                <span className="font-bold">0%</span>
                </div>
            </div>
            </div>
        </main>
        </div>
    )
    }

