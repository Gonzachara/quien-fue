    export interface UserProfile {
        uid: string
        displayName: string
        photoURL: string
        description: string
        stats: UserStats
    }
    
    export interface UserStats {
        gamesPlayed: number
        gamesWon: number
        totalPoints: number
        winRate: number
    }
    
    