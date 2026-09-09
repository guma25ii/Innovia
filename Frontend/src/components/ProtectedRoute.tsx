import { useAuth } from "../ts/types/AuthContext";
import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import type { UserRole } from "../ts/types/AuthContext"; 




interface ProtectedRouteProps {
    children: ReactNode,
    requiredRole: UserRole
}
export default function ProtectedRoute({children, requiredRole}: ProtectedRouteProps) {
    const {userRole} = useAuth();
    return userRole === requiredRole ? children : <Navigate to="/"/>
}
