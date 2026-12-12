    export function AppIcon({ className = "w-24 h-24" }: { className?: string }) {
        return (
        <div className={`relative ${className}`}>
            <div className="absolute inset-0 bg-gradient-to-br from-[#e23e4f] to-[#ff6b6b] rounded-xl shadow-lg"></div>
            <div className="absolute inset-0 flex items-center justify-center text-white font-bold text-center">
            <span className="text-2xl">¿Quién fue?</span>
            </div>
        </div>
        )
    }
    
    