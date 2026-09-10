import { createContext, useContext, useState, type ReactNode } from "react"



export type UserRole = "Admin" | "User" | null;

interface AuthContextType {
    userRole: UserRole,
    setUserRole:(role: UserRole) => void
}

interface AuthProviderProps{
    children: ReactNode
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)



export function AuthProvider({children}: AuthProviderProps) {

    const [userRole, setUserRole] = useState<UserRole>(null)

    return(
        <AuthContext value={{userRole, setUserRole}} >{children}
        </AuthContext>
    )
}


export function useAuth(){
    const context = useContext(AuthContext);
    if(!context){
        throw new Error("no AuthContext")
    }
    return context;
}
