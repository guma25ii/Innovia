import './CSS/Sidebar.css';
import logo from '../assets/logo.svg'
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../ts/types/AuthContext';


interface SideBarProps {
    userName: string;
}



export default function SideBar({userName}: SideBarProps) {
    const {userRole} = useAuth();
    const location = useLocation();

  return (
        <div className="sidebar">
            <img src={logo} alt="Innovia Hub" className='sidebarLogo' />
            <nav >

                <ul>
                    <li>
                        <Link to="/" className={location.pathname === "/" ? "sidebarLink sidebarLinkActive" : "sidebarLink"}>Dashboard</Link>
                    </li>
                    <li>
                        <Link to="/calendar" className={location.pathname === "/calendar" ? "sidebarLink sidebarLinkActive" : "sidebarLink"}>Calendar</Link>
                    </li>

                    {userRole === "Admin" && (
                                            <li>
                        <Link to="/admin" className={location.pathname === "/admin" ? "sidebarLink sidebarLinkActive" : "sidebarLink"}>Bookings</Link>
                    </li>
                    )}

                </ul>
            </nav>
            <div className='sidebarUser'>
                <h3>{userName}</h3>
            </div>
        </div>
  )
}
